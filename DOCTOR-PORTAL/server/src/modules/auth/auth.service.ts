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
import * as speakeasy from 'speakeasy';
import * as qrcode from 'qrcode';
import { Doctor, DoctorStatus } from '../doctors/entities/doctor.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { EmailService } from '../../common/services/email.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Doctor)
    private readonly doctorRepository: Repository<Doctor>,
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
      specialization,
      licenseNumber,
      phone,
    } = registerDto;

    // Check if doctor exists by email
    const existingEmail = await this.doctorRepository.findOne({
      where: { email },
    });

    if (existingEmail) {
      throw new ConflictException('Email already registered');
    }

    // Check if license number exists
    const existingLicense = await this.doctorRepository.findOne({
      where: { licenseNumber },
    });

    if (existingLicense) {
      throw new ConflictException('License number already registered');
    }

    // Check if phone exists (only if phone is provided)
    if (phone) {
      const existingPhone = await this.doctorRepository.findOne({
        where: { phone },
      });
      if (existingPhone) {
        throw new ConflictException('Phone number already registered');
      }
    }

    // Hash password
    const hashedPassword = await this.hashPassword(password);

    // Create doctor with basic registration fields
    const doctor = this.doctorRepository.create({
      email,
      password: hashedPassword,
      firstName,
      lastName,
      specialization,
      licenseNumber,
      phone: phone || null,
      status: DoctorStatus.PENDING_VERIFICATION,
    });

    await this.doctorRepository.save(doctor);

    // Send welcome email
    try {
      await this.emailService.sendWelcomeEmail(
        email,
        `${firstName} ${lastName}`,
        specialization,
      );
    } catch (error) {
      // Don't fail registration if email fails
      console.error('Failed to send welcome email:', error);
    }

    // Generate tokens for immediate login after registration
    const tokens = await this.generateTokens(doctor);

    return {
      message: 'Registration successful! Your account is pending verification.',
      doctorId: doctor.id,
      ...tokens,
      doctor: {
        id: doctor.id,
        email: doctor.email,
        firstName: doctor.firstName,
        lastName: doctor.lastName,
        specialization: doctor.specialization,
        licenseNumber: doctor.licenseNumber,
        status: doctor.status,
        avatar: doctor.avatar,
      },
    };
  }

  async login(loginDto: LoginDto): Promise<any> {
    const { email, password } = loginDto;

    const doctor = await this.doctorRepository.findOne({ where: { email } });

    if (!doctor) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if account is locked
    if (doctor.lockedUntil && doctor.lockedUntil > new Date()) {
      const remainingTime = Math.ceil(
        (doctor.lockedUntil.getTime() - Date.now()) / 1000 / 60,
      );
      throw new UnauthorizedException(
        `Account is temporarily locked. Please try again in ${remainingTime} minutes.`,
      );
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, doctor.password);

    if (!isPasswordValid) {
      // Increment login attempts
      doctor.loginAttempts += 1;

      // Lock account after max attempts
      const maxAttempts =
        parseInt(this.configService.get('MAX_LOGIN_ATTEMPTS')) || 5;
      if (doctor.loginAttempts >= maxAttempts) {
        const lockoutDuration =
          parseInt(this.configService.get('LOCKOUT_DURATION')) || 900; // 15 minutes in seconds
        doctor.lockedUntil = new Date(Date.now() + lockoutDuration * 1000);
        await this.doctorRepository.save(doctor);
        throw new UnauthorizedException(
          'Account locked due to too many failed login attempts. Please try again in 15 minutes.',
        );
      }

      await this.doctorRepository.save(doctor);
      const attemptsLeft = maxAttempts - doctor.loginAttempts;
      throw new UnauthorizedException(
        `Invalid credentials. ${attemptsLeft} attempt(s) remaining.`,
      );
    }

    // Reset login attempts on successful login
    doctor.loginAttempts = 0;
    doctor.lockedUntil = null;
    doctor.lastLoginAt = new Date();
    await this.doctorRepository.save(doctor);

    // Check if 2FA is enabled
    if (doctor.twoFactorEnabled) {
      return {
        requiresTwoFactor: true,
        doctorId: doctor.id,
        message: 'Please enter your 2FA code to complete login',
      };
    }

    // Generate tokens
    const tokens = await this.generateTokens(doctor);

    return {
      ...tokens,
      doctor: {
        id: doctor.id,
        email: doctor.email,
        firstName: doctor.firstName,
        lastName: doctor.lastName,
        specialization: doctor.specialization,
        licenseNumber: doctor.licenseNumber,
        status: doctor.status,
        avatar: doctor.avatar,
        verificationStatus: doctor.verificationStatus,
      },
    };
  }

  async validateUser(email: string, password: string): Promise<any> {
    const doctor = await this.doctorRepository.findOne({ where: { email } });

    if (!doctor) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, doctor.password);

    if (!isPasswordValid) {
      return null;
    }

    const { password: _, ...result } = doctor;
    return result;
  }

  async enable2FA(doctorId: string): Promise<any> {
    const doctor = await this.doctorRepository.findOne({
      where: { id: doctorId },
    });

    if (!doctor) {
      throw new BadRequestException('Doctor not found');
    }

    if (doctor.twoFactorEnabled) {
      throw new BadRequestException('2FA is already enabled');
    }

    // Generate secret using speakeasy
    const secret = speakeasy.generateSecret({
      name: `CareBrew+ Doctor Portal (${doctor.email})`,
      issuer: 'CareBrew+',
      length: 32,
    });

    // Generate QR code
    const qrCodeDataUrl = await qrcode.toDataURL(secret.otpauth_url);

    // Save secret (not enabled yet until verified)
    doctor.twoFactorSecret = secret.base32;
    await this.doctorRepository.save(doctor);

    return {
      secret: secret.base32,
      qrCode: qrCodeDataUrl,
      message:
        'Scan the QR code with your authenticator app and verify to enable 2FA',
    };
  }

  async verify2FA(doctorId: string, token: string): Promise<boolean> {
    const doctor = await this.doctorRepository.findOne({
      where: { id: doctorId },
    });

    if (!doctor || !doctor.twoFactorSecret) {
      throw new BadRequestException('2FA not set up');
    }

    // Verify token using speakeasy
    const isValid = speakeasy.totp.verify({
      secret: doctor.twoFactorSecret,
      encoding: 'base32',
      token: token,
      window: 2, // Allow 2 time steps before/after for time drift
    });

    if (!isValid) {
      throw new BadRequestException('Invalid 2FA code');
    }

    // Enable 2FA
    doctor.twoFactorEnabled = true;
    await this.doctorRepository.save(doctor);

    return true;
  }

  async refreshToken(refreshToken: string): Promise<any> {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
      });

      const doctor = await this.doctorRepository.findOne({
        where: { id: payload.sub },
      });

      if (!doctor || doctor.refreshToken !== refreshToken) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      return this.generateTokens(doctor);
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(doctorId: string): Promise<void> {
    await this.doctorRepository.update(doctorId, { refreshToken: null });
  }

  private async generateTokens(doctor: Doctor): Promise<any> {
    const payload = {
      sub: doctor.id,
      email: doctor.email,
      role: 'doctor',
    };

    const accessToken = this.jwtService.sign(payload);

    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_REFRESH_SECRET'),
      expiresIn:
        this.configService.get('JWT_REFRESH_EXPIRATION') || '7d',
    });

    // Save refresh token
    doctor.refreshToken = refreshToken;
    await this.doctorRepository.save(doctor);

    return {
      accessToken,
      refreshToken,
      expiresIn: this.configService.get('JWT_EXPIRATION') || '24h',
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

    const doctor = await this.doctorRepository.findOne({ where: { email } });

    if (!doctor) {
      // Don't reveal that doctor doesn't exist for security
      return {
        message: 'If an account exists, OTP has been sent to your email',
      };
    }

    // Check if account is locked
    if (doctor.lockedUntil && doctor.lockedUntil > new Date()) {
      throw new UnauthorizedException('Account is temporarily locked');
    }

    // Generate OTP
    const otp = this.generateOtp();
    const otpExpirationMinutes =
      parseInt(this.configService.get('OTP_EXPIRATION')) || 10;
    const otpExpiry = new Date(Date.now() + otpExpirationMinutes * 60 * 1000);

    // Save OTP to doctor
    doctor.loginOtp = otp;
    doctor.loginOtpExpiresAt = otpExpiry;
    await this.doctorRepository.save(doctor);

    // Send OTP via email
    const doctorName = `${doctor.firstName} ${doctor.lastName}` || undefined;
    await this.emailService.sendOtpEmail(email, otp, doctorName);

    // In development, also return the OTP for testing (when SMTP is not configured)
    const smtpConfigured =
      this.configService.get('SMTP_USER') &&
      this.configService.get('SMTP_PASS');
    if (
      !smtpConfigured &&
      this.configService.get('NODE_ENV') !== 'production'
    ) {
      return {
        message:
          'OTP sent to your email (Dev mode: check console or use the OTP shown)',
        otp: otp, // Remove in production!
      } as any;
    }

    return { message: 'OTP sent to your email' };
  }

  async verifyLoginOtp(verifyOtpDto: VerifyOtpDto): Promise<any> {
    const { email, otp } = verifyOtpDto;

    const doctor = await this.doctorRepository.findOne({ where: { email } });

    if (!doctor) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if account is locked
    if (doctor.lockedUntil && doctor.lockedUntil > new Date()) {
      throw new UnauthorizedException('Account is temporarily locked');
    }

    // Check if OTP exists and is not expired
    if (!doctor.loginOtp || !doctor.loginOtpExpiresAt) {
      throw new BadRequestException(
        'No OTP requested. Please request a new OTP.',
      );
    }

    if (doctor.loginOtpExpiresAt < new Date()) {
      // Clear expired OTP
      doctor.loginOtp = null;
      doctor.loginOtpExpiresAt = null;
      await this.doctorRepository.save(doctor);
      throw new BadRequestException('OTP has expired. Please request a new one.');
    }

    // Verify OTP
    if (doctor.loginOtp !== otp) {
      // Increment login attempts
      doctor.loginAttempts += 1;

      // Lock account after max attempts
      const maxAttempts =
        parseInt(this.configService.get('MAX_LOGIN_ATTEMPTS')) || 5;
      if (doctor.loginAttempts >= maxAttempts) {
        const lockoutDuration =
          parseInt(this.configService.get('LOCKOUT_DURATION')) || 900;
        doctor.lockedUntil = new Date(Date.now() + lockoutDuration * 1000);
      }

      await this.doctorRepository.save(doctor);
      throw new UnauthorizedException('Invalid OTP');
    }

    // OTP is valid - clear it and login
    doctor.loginOtp = null;
    doctor.loginOtpExpiresAt = null;
    doctor.loginAttempts = 0;
    doctor.lockedUntil = null;
    doctor.lastLoginAt = new Date();
    await this.doctorRepository.save(doctor);

    // Generate tokens
    const tokens = await this.generateTokens(doctor);

    return {
      ...tokens,
      doctor: {
        id: doctor.id,
        email: doctor.email,
        firstName: doctor.firstName,
        lastName: doctor.lastName,
        specialization: doctor.specialization,
        licenseNumber: doctor.licenseNumber,
        status: doctor.status,
        avatar: doctor.avatar,
        verificationStatus: doctor.verificationStatus,
      },
    };
  }
}
