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
import { authenticator } from 'otplib';
import * as qrcode from 'qrcode';
import { User, UserStatus } from '../users/entities/user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { EmailService } from '../../common/services/email.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly emailService: EmailService,
  ) {}

  async register(registerDto: RegisterDto): Promise<any> {
    const {
      email,
      password,
      firstName,
      lastName,
      phone,
      dateOfBirth,
      gender,
      nationality,
      passportNumber,
      emergencyContactName,
      emergencyContactPhone,
      emergencyContactRelation,
      bloodType,
      allergies,
      chronicConditions,
      currentMedications,
      pastSurgeries,
    } = registerDto;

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

    // Parse array fields from comma-separated strings if needed
    const parseArrayField = (field: string[] | string | undefined): string[] | null => {
      if (!field) return null;
      if (Array.isArray(field)) {
        const filtered = field.filter(item => item && item.trim() !== '');
        return filtered.length > 0 ? filtered : null;
      }
      if (typeof field === 'string' && field.trim()) {
        const arr = field.split(',').map(item => item.trim()).filter(item => item !== '');
        return arr.length > 0 ? arr : null;
      }
      return null;
    };

    // Create user with all fields
    const user = this.userRepository.create({
      email,
      password: hashedPassword,
      firstName,
      lastName,
      phone: phone || null,
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
      gender: gender || null,
      nationality: nationality || null,
      passportNumber: passportNumber || null,
      emergencyContactName: emergencyContactName || null,
      emergencyContactPhone: emergencyContactPhone || null,
      emergencyContactRelation: emergencyContactRelation || null,
      bloodType: bloodType || null,
      allergies: parseArrayField(allergies),
      chronicConditions: parseArrayField(chronicConditions),
      currentMedications: parseArrayField(currentMedications),
      pastSurgeries: parseArrayField(pastSurgeries),
      status: UserStatus.ACTIVE, // Set as active for development
    });

    await this.userRepository.save(user);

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
      throw new UnauthorizedException('Account is temporarily locked');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      // Increment login attempts
      user.loginAttempts += 1;

      // Lock account after max attempts
      const maxAttempts = this.configService.get('MAX_LOGIN_ATTEMPTS') || 5;
      if (user.loginAttempts >= maxAttempts) {
        const lockoutDuration =
          this.configService.get('LOCKOUT_DURATION') || 900; // 15 minutes
        user.lockedUntil = new Date(Date.now() + lockoutDuration * 1000);
      }

      await this.userRepository.save(user);
      throw new UnauthorizedException('Invalid credentials');
    }

    // Reset login attempts on successful login
    user.loginAttempts = 0;
    user.lockedUntil = null;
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
        avatar: user.avatar,
        nationality: user.nationality,
        phone: user.phone,
      },
    };
  }

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.userRepository.findOne({ where: { email } });

    if (!user) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return null;
    }

    const { password: _, ...result } = user;
    return result;
  }

  async enable2FA(userId: string): Promise<any> {
    const user = await this.userRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    if (user.twoFactorEnabled) {
      throw new BadRequestException('2FA is already enabled');
    }

    // Generate secret
    const secret = authenticator.generateSecret();

    // Generate QR code
    const otpauthUrl = authenticator.keyuri(
      user.email,
      'Patient Portal',
      secret,
    );
    const qrCodeDataUrl = await qrcode.toDataURL(otpauthUrl);

    // Save secret (not enabled yet until verified)
    user.twoFactorSecret = secret;
    await this.userRepository.save(user);

    return {
      secret,
      qrCode: qrCodeDataUrl,
    };
  }

  async verify2FA(userId: string, token: string): Promise<boolean> {
    const user = await this.userRepository.findOne({ where: { id: userId } });

    if (!user || !user.twoFactorSecret) {
      throw new BadRequestException('2FA not set up');
    }

    const isValid = authenticator.verify({
      token,
      secret: user.twoFactorSecret,
    });

    if (!isValid) {
      throw new BadRequestException('Invalid 2FA code');
    }

    // Enable 2FA
    user.twoFactorEnabled = true;
    await this.userRepository.save(user);

    return true;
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

  async logout(userId: string): Promise<void> {
    await this.userRepository.update(userId, { refreshToken: null });
  }

  private async generateTokens(user: User): Promise<any> {
    const payload = { sub: user.id, email: user.email };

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

  private async hashPassword(password: string): Promise<string> {
    const configRounds = this.configService.get('BCRYPT_ROUNDS');
    const rounds = configRounds ? parseInt(configRounds, 10) : 10;
    return bcrypt.hash(password, rounds);
  }

  // Generate a 6-digit OTP
  private generateOtp(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  async sendLoginOtp(sendOtpDto: SendOtpDto): Promise<{ message: string }> {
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
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Save OTP to user
    user.loginOtp = otp;
    user.loginOtpExpiresAt = otpExpiry;
    await this.userRepository.save(user);

    // Send OTP via email
    const userName = user.firstName || undefined;
    await this.emailService.sendOtpEmail(email, otp, userName);

    // In development, also return the OTP for testing (when SMTP is not configured)
    const smtpConfigured = this.configService.get('SMTP_USER') && this.configService.get('SMTP_PASS');
    if (!smtpConfigured && this.configService.get('NODE_ENV') !== 'production') {
      return {
        message: 'OTP sent to your email (Dev mode: check console or use the OTP shown)',
        otp: otp, // Remove in production!
      } as any;
    }

    return { message: 'OTP sent to your email' };
  }

  async verifyLoginOtp(verifyOtpDto: VerifyOtpDto): Promise<any> {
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
      user.loginOtp = null;
      user.loginOtpExpiresAt = null;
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
    user.loginOtp = null;
    user.loginOtpExpiresAt = null;
    user.loginAttempts = 0;
    user.lockedUntil = null;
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
        avatar: user.avatar,
        nationality: user.nationality,
        phone: user.phone,
      },
    };
  }
}
