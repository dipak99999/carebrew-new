import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as mysql from 'mysql2/promise';
import { User } from '../users/entities/user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(registerDto: RegisterDto): Promise<any> {
    const { email, password, firstName, lastName, phone, role, inviteToken } = registerDto;

    // Validate invitation token if provided
    if (inviteToken) {
      await this.validateInviteToken(inviteToken);
    }

    // Check if user exists by email
    const existingEmail = await this.userRepository.findOne({
      where: { email },
    });

    if (existingEmail) {
      throw new ConflictException('Email already registered');
    }

    // Check if phone exists (only if phone is provided)
    if (phone) {
      const existingPhone = await this.userRepository.findOne({
        where: { phone },
      });
      if (existingPhone) {
        throw new ConflictException('Phone number already registered');
      }
    }

    // Hash password
    const hashedPassword = await this.hashPassword(password);

    // Create user
    const user = this.userRepository.create({
      email,
      password: hashedPassword,
      firstName,
      lastName,
      phone: phone || undefined,
      role: role || undefined, // Will use default from entity
    });

    await this.userRepository.save(user);

    // Mark invitation as accepted if token was provided
    if (inviteToken) {
      await this.markInvitationAccepted(inviteToken);
    }

    // Generate tokens for immediate login after registration
    const tokens = await this.generateTokens(user);

    return {
      message: 'Registration successful!',
      userId: user.id,
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        avatar: user.avatar,
      },
    };
  }

  async login(loginDto: LoginDto): Promise<any> {
    const { email, password } = loginDto;

    const user = await this.userRepository.findOne({ where: { email } });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if account is locked
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      const remainingTime = Math.ceil(
        (user.lockedUntil.getTime() - Date.now()) / 60000,
      );
      throw new UnauthorizedException(
        `Account is temporarily locked. Please try again in ${remainingTime} minute(s)`,
      );
    }

    // Verify password
    const isPasswordValid = await this.comparePasswords(password, user.password);

    if (!isPasswordValid) {
      // Increment login attempts
      user.loginAttempts += 1;

      // Lock account after max attempts
      const maxAttempts = this.configService.get('MAX_LOGIN_ATTEMPTS') || 5;
      if (user.loginAttempts >= maxAttempts) {
        const lockoutDuration =
          this.configService.get('LOCKOUT_DURATION') || 900; // 15 minutes in seconds
        user.lockedUntil = new Date(Date.now() + lockoutDuration * 1000);
      }

      await this.userRepository.save(user);
      throw new UnauthorizedException('Invalid credentials');
    }

    // Reset login attempts on successful login
    user.loginAttempts = 0;
    user.lockedUntil = undefined;
    user.lastLoginAt = new Date();
    await this.userRepository.save(user);

    // Check if 2FA is enabled
    if (user.twoFactorEnabled) {
      return {
        requiresTwoFactor: true,
        userId: user.id,
      };
    }

    // Generate tokens
    const tokens = await this.generateTokens(user);

    return {
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        avatar: user.avatar,
        phone: user.phone,
      },
    };
  }

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.userRepository.findOne({ where: { email } });

    if (!user) {
      return null;
    }

    const isPasswordValid = await this.comparePasswords(password, user.password);

    if (!isPasswordValid) {
      return null;
    }

    const { password: _, ...result } = user;
    return result;
  }

  async logout(userId: string): Promise<void> {
    await this.userRepository.update(userId, { refreshToken: undefined });
  }

  async sendOTP(sendOtpDto: SendOtpDto): Promise<{ message: string; otp?: string }> {
    const { email } = sendOtpDto;

    const user = await this.userRepository.findOne({ where: { email } });

    if (!user) {
      // Don't reveal that user doesn't exist for security
      return { message: 'If an account exists, OTP has been sent to your email' };
    }

    // Check if account is locked
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      throw new UnauthorizedException('Account is temporarily locked');
    }

    // Generate OTP
    const otp = this.generateOtp();
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    // Save OTP to user
    user.loginOtp = otp;
    user.loginOtpExpiresAt = otpExpiry;
    await this.userRepository.save(user);

    // Log OTP to console (no email service yet)
    console.log('='.repeat(50));
    console.log('OTP LOGIN REQUEST');
    console.log('='.repeat(50));
    console.log(`Email: ${email}`);
    console.log(`OTP: ${otp}`);
    console.log(`Expires at: ${otpExpiry.toISOString()}`);
    console.log('='.repeat(50));

    // In development, also return the OTP
    if (this.configService.get('NODE_ENV') !== 'production') {
      return {
        message: 'OTP sent successfully (Dev mode: check console)',
        otp: otp, // Remove in production!
      };
    }

    return { message: 'OTP sent to your email' };
  }

  async verifyOTP(verifyOtpDto: VerifyOtpDto): Promise<any> {
    const { email, otp } = verifyOtpDto;

    const user = await this.userRepository.findOne({ where: { email } });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if account is locked
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      throw new UnauthorizedException('Account is temporarily locked');
    }

    // Check if OTP exists and is not expired
    if (!user.loginOtp || !user.loginOtpExpiresAt) {
      throw new BadRequestException('No OTP requested. Please request a new OTP.');
    }

    if (user.loginOtpExpiresAt < new Date()) {
      // Clear expired OTP
      user.loginOtp = undefined;
      user.loginOtpExpiresAt = undefined;
      await this.userRepository.save(user);
      throw new BadRequestException('OTP has expired. Please request a new one.');
    }

    // Verify OTP
    if (user.loginOtp !== otp) {
      // Increment login attempts
      user.loginAttempts += 1;

      // Lock account after max attempts
      const maxAttempts = this.configService.get('MAX_LOGIN_ATTEMPTS') || 5;
      if (user.loginAttempts >= maxAttempts) {
        const lockoutDuration = this.configService.get('LOCKOUT_DURATION') || 900;
        user.lockedUntil = new Date(Date.now() + lockoutDuration * 1000);
      }

      await this.userRepository.save(user);
      throw new UnauthorizedException('Invalid OTP');
    }

    // OTP is valid - clear it and login
    user.loginOtp = undefined;
    user.loginOtpExpiresAt = undefined;
    user.loginAttempts = 0;
    user.lockedUntil = undefined;
    user.lastLoginAt = new Date();
    await this.userRepository.save(user);

    // Generate tokens
    const tokens = await this.generateTokens(user);

    return {
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        avatar: user.avatar,
        phone: user.phone,
      },
    };
  }

  async refreshToken(refreshToken: string): Promise<any> {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
      });

      const user = await this.userRepository.findOne({
        where: { id: payload.sub },
      });

      if (!user || user.refreshToken !== refreshToken) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      return this.generateTokens(user);
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  private async generateTokens(user: User): Promise<any> {
    const payload = { sub: user.id, email: user.email, role: user.role };

    const accessToken = this.jwtService.sign(payload);

    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_REFRESH_SECRET'),
      expiresIn: this.configService.get('JWT_REFRESH_EXPIRATION'),
    });

    // Save refresh token
    user.refreshToken = refreshToken;
    await this.userRepository.save(user);

    return {
      accessToken,
      refreshToken,
      expiresIn: this.configService.get('JWT_EXPIRATION'),
    };
  }

  async hashPassword(password: string): Promise<string> {
    const configRounds = this.configService.get('BCRYPT_ROUNDS');
    const rounds = configRounds ? parseInt(configRounds, 10) : 12;
    return bcrypt.hash(password, rounds);
  }

  async comparePasswords(plainPassword: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(plainPassword, hashedPassword);
  }

  // Generate a 6-digit OTP
  private generateOtp(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Helper method to get Super Admin database connection
  private async getSuperAdminConnection(): Promise<mysql.Connection> {
    return mysql.createConnection({
      host: this.configService.get('DB_HOST') || 'localhost',
      port: parseInt(this.configService.get('DB_PORT') || '3306'),
      user: this.configService.get('DB_USERNAME') || 'root',
      password: this.configService.get('DB_PASSWORD'),
      database: 'carebrew_super_admin',
    });
  }

  /**
   * Validate an invitation token from the Super Admin invitations table
   */
  async validateInviteToken(token: string): Promise<any> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        `SELECT id, email, firstName, lastName, type, status, expiresAt
         FROM invitations WHERE inviteToken = ?`,
        [token],
      );

      const invitations = rows as any[];

      if (!invitations || invitations.length === 0) {
        throw new BadRequestException('Invalid invitation token');
      }

      const invitation = invitations[0];

      if (invitation.status !== 'pending') {
        throw new BadRequestException(`This invitation has already been ${invitation.status}`);
      }

      if (new Date(invitation.expiresAt) < new Date()) {
        await connection.execute(
          `UPDATE invitations SET status = 'expired' WHERE id = ?`,
          [invitation.id],
        );
        throw new BadRequestException('This invitation has expired. Please request a new one.');
      }

      return {
        valid: true,
        firstName: invitation.firstName,
        lastName: invitation.lastName,
        email: invitation.email,
        type: invitation.type,
      };
    } finally {
      await connection.end();
    }
  }

  /**
   * Mark an invitation as accepted
   */
  private async markInvitationAccepted(token: string): Promise<void> {
    const connection = await this.getSuperAdminConnection();

    try {
      await connection.execute(
        `UPDATE invitations SET status = 'accepted', updatedAt = NOW() WHERE inviteToken = ?`,
        [token],
      );
    } finally {
      await connection.end();
    }
  }
}
