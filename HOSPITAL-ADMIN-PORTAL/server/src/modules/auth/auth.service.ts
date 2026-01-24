import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserStatus } from '../users/entities/user.entity';
import { Role } from '../roles/entities/role.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';

/**
 * Authentication Service
 * Handles user registration, login, password management, and token generation
 */
@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Register a new staff member
   * Only admins can register new users
   */
  async register(registerDto: RegisterDto): Promise<any> {
    const {
      email,
      password,
      firstName,
      lastName,
      roleId,
      department,
      designation,
      phone,
      employeeId,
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

    // Check if employeeId exists (only if provided)
    if (employeeId) {
      const existingEmployeeId = await this.userRepository.findOne({
        where: { employeeId },
      });
      if (existingEmployeeId) {
        throw new ConflictException('Employee ID already exists');
      }
    }

    // Validate role exists
    const role = await this.roleRepository.findOne({ where: { id: roleId } });
    if (!role) {
      throw new BadRequestException('Invalid role ID');
    }

    // Hash password
    const hashedPassword = await this.hashPassword(password);

    // Create user
    const user = this.userRepository.create({
      email,
      password: hashedPassword,
      firstName,
      lastName,
      roleId,
      department: department || null,
      designation: designation || null,
      phone: phone || null,
      employeeId: employeeId || null,
      status: UserStatus.ACTIVE,
      emailVerified: true, // Admin-created accounts are pre-verified
    });

    await this.userRepository.save(user);

    return {
      message: 'Staff member registered successfully',
      userId: user.id,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roleId: user.roleId,
        department: user.department,
        designation: user.designation,
        status: user.status,
      },
    };
  }

  /**
   * Login with email and password
   * Implements brute force protection with account lockout
   */
  async login(loginDto: LoginDto): Promise<any> {
    const { email, password } = loginDto;

    const user = await this.userRepository.findOne({
      where: { email },
      relations: ['role', 'role.rolePermissions', 'role.rolePermissions.permission'],
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if account is locked
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      const remainingTime = Math.ceil(
        (user.lockedUntil.getTime() - Date.now()) / 60000,
      );
      throw new UnauthorizedException(
        `Account is temporarily locked. Try again in ${remainingTime} minute(s)`,
      );
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      // Increment login attempts
      user.loginAttempts += 1;

      // Lock account after max attempts
      const maxAttempts = parseInt(
        this.configService.get('MAX_LOGIN_ATTEMPTS') || '5',
      );
      if (user.loginAttempts >= maxAttempts) {
        const lockoutDuration = parseInt(
          this.configService.get('LOCKOUT_DURATION') || '900',
        ); // 15 minutes
        user.lockedUntil = new Date(Date.now() + lockoutDuration * 1000);
      }

      await this.userRepository.save(user);
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if user is active
    if (user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException(
        'Account is not active. Please contact administrator.',
      );
    }

    // Reset login attempts on successful login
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
        roleId: user.roleId,
        roleName: user.role?.name,
        department: user.department,
        designation: user.designation,
        permissions: user.role?.rolePermissions?.map(rp => rp.permission.code) || [],
        status: user.status,
      },
    };
  }

  /**
   * Validate user credentials
   * Used by LocalStrategy
   */
  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.userRepository.findOne({
      where: { email },
      relations: ['role'],
    });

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

  /**
   * Generate JWT access and refresh tokens
   */
  private async generateTokens(user: User): Promise<any> {
    // Get permissions from role
    const permissions =
      user.role?.rolePermissions?.map(rp => rp.permission.code) || [];

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      roleId: user.roleId,
      roleName: user.role?.name || '',
      permissions,
      hospitalId: undefined, // Can be extended for multi-hospital support
    };

    const accessToken = this.jwtService.sign(payload);

    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_REFRESH_SECRET'),
      expiresIn: this.configService.get('JWT_REFRESH_EXPIRATION') || '7d',
    });

    // Save refresh token
    user.refreshToken = refreshToken;
    await this.userRepository.save(user);

    return {
      accessToken,
      refreshToken,
      expiresIn: this.configService.get('JWT_EXPIRATION') || '8h',
    };
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshToken(refreshToken: string): Promise<any> {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
      });

      const user = await this.userRepository.findOne({
        where: { id: payload.sub },
        relations: ['role', 'role.rolePermissions', 'role.rolePermissions.permission'],
      });

      if (!user || user.refreshToken !== refreshToken) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      if (user.status !== UserStatus.ACTIVE) {
        throw new UnauthorizedException('Account is not active');
      }

      return this.generateTokens(user);
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  /**
   * Logout user by clearing refresh token
   */
  async logout(userId: string): Promise<void> {
    await this.userRepository.update(userId, { refreshToken: null });
  }

  /**
   * Change password for authenticated user
   */
  async changePassword(
    userId: string,
    changePasswordDto: ChangePasswordDto,
  ): Promise<any> {
    const { oldPassword, newPassword } = changePasswordDto;

    const user = await this.userRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Verify old password
    const isOldPasswordValid = await bcrypt.compare(oldPassword, user.password);

    if (!isOldPasswordValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    // Check if new password is different
    const isSamePassword = await bcrypt.compare(newPassword, user.password);
    if (isSamePassword) {
      throw new BadRequestException(
        'New password must be different from current password',
      );
    }

    // Hash and update password
    user.password = await this.hashPassword(newPassword);
    user.passwordChangedAt = new Date();
    user.refreshToken = null; // Invalidate refresh token
    await this.userRepository.save(user);

    return {
      message: 'Password changed successfully. Please login again.',
    };
  }

  /**
   * Send password reset OTP to email
   */
  async sendPasswordResetOtp(resetPasswordDto: ResetPasswordDto): Promise<any> {
    const { email } = resetPasswordDto;

    const user = await this.userRepository.findOne({ where: { email } });

    if (!user) {
      // Don't reveal that user doesn't exist for security
      return {
        message: 'If an account exists with this email, an OTP has been sent',
      };
    }

    // Check if account is locked
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      throw new UnauthorizedException('Account is temporarily locked');
    }

    // Generate 6-digit OTP
    const otp = this.generateOtp();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Save OTP to user
    user.loginOtp = otp;
    user.loginOtpExpiresAt = otpExpiry;
    await this.userRepository.save(user);

    // TODO: Send OTP via email service
    // For now, log to console (implement EmailService later)
    console.log(`Password Reset OTP for ${email}: ${otp}`);

    // In development, return OTP for testing
    const isDevelopment = this.configService.get('NODE_ENV') !== 'production';
    if (isDevelopment) {
      return {
        message: 'OTP sent to your email',
        otp: otp, // Remove in production!
      };
    }

    return {
      message: 'If an account exists with this email, an OTP has been sent',
    };
  }

  /**
   * Verify OTP and reset password
   */
  async resetPassword(verifyOtpDto: VerifyOtpDto): Promise<any> {
    const { email, otp, newPassword } = verifyOtpDto;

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
      throw new BadRequestException(
        'No OTP requested. Please request a new OTP.',
      );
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

      const maxAttempts = parseInt(
        this.configService.get('MAX_LOGIN_ATTEMPTS') || '5',
      );
      if (user.loginAttempts >= maxAttempts) {
        const lockoutDuration = parseInt(
          this.configService.get('LOCKOUT_DURATION') || '900',
        );
        user.lockedUntil = new Date(Date.now() + lockoutDuration * 1000);
      }

      await this.userRepository.save(user);
      throw new UnauthorizedException('Invalid OTP');
    }

    // OTP is valid - reset password
    user.password = await this.hashPassword(newPassword);
    user.loginOtp = null;
    user.loginOtpExpiresAt = null;
    user.loginAttempts = 0;
    user.lockedUntil = null;
    user.passwordChangedAt = new Date();
    user.refreshToken = null; // Invalidate all sessions
    await this.userRepository.save(user);

    return {
      message: 'Password reset successfully. Please login with your new password.',
    };
  }

  /**
   * Get current user profile
   */
  async getMe(userId: string): Promise<any> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['role', 'role.rolePermissions', 'role.rolePermissions.permission'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      employeeId: user.employeeId,
      department: user.department,
      designation: user.designation,
      roleId: user.roleId,
      roleName: user.role?.name,
      status: user.status,
      emailVerified: user.emailVerified,
      phoneVerified: user.phoneVerified,
      lastLoginAt: user.lastLoginAt,
      permissions: user.role?.rolePermissions?.map(rp => rp.permission.code) || [],
    };
  }

  /**
   * Hash password with bcrypt
   */
  private async hashPassword(password: string): Promise<string> {
    const configRounds = this.configService.get('BCRYPT_ROUNDS');
    const rounds = configRounds ? parseInt(configRounds, 10) : 10;
    return bcrypt.hash(password, rounds);
  }

  /**
   * Generate a random 6-digit OTP
   */
  private generateOtp(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }
}
