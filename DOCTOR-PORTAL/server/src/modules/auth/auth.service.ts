import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import * as mysql from 'mysql2/promise';
import { LoginDto } from './dto/login.dto';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { EmailService } from '../../common/services/email.service';

interface JwtPayload {
  sub: string;
  email: string;
  roleId: string;
  roleName: string;
  permissions: string[];
  doctorId?: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly emailService: EmailService,
  ) {}

  // Login with email and password - checks Super Admin DB for doctor users
  async login(loginDto: LoginDto): Promise<any> {
    const { email, password } = loginDto;
    return this.loginDoctor(email, password);
  }

  // Login doctor from Super Admin database
  private async loginDoctor(email: string, password: string): Promise<any> {
    console.log(`[Doctor Login] Attempting login for email: ${email}`);

    let connection;
    try {
      connection = await this.getSuperAdminConnection();
      console.log('[Doctor Login] Connected to Super Admin database');
    } catch (dbError) {
      console.error('[Doctor Login] Database connection failed:', dbError);
      throw new UnauthorizedException('Unable to connect to authentication service');
    }

    try {
      // Query Super Admin database for doctor user
      console.log('[Doctor Login] Querying for doctor user...');
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE email = ? AND type = ?',
        [email, 'doctor'],
      );

      const users = rows as any[];
      console.log(`[Doctor Login] Found ${users?.length || 0} matching users`);

      if (!users || users.length === 0) {
        console.log('[Doctor Login] No doctor found with this email');
        throw new UnauthorizedException('Invalid credentials - doctor not found');
      }

      const user = users[0];

      // Check if account is locked
      if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
        const remainingTime = Math.ceil(
          (new Date(user.lockedUntil).getTime() - Date.now()) / 60000,
        );
        throw new UnauthorizedException(
          `Account is temporarily locked. Try again in ${remainingTime} minute(s)`,
        );
      }

      // Check if user is active
      if (user.status !== 'active') {
        throw new UnauthorizedException('Account is not active. Please contact support.');
      }

      // Verify password
      console.log('[Doctor Login] Verifying password...');
      const isPasswordValid = await bcrypt.compare(password, user.password);
      console.log(`[Doctor Login] Password valid: ${isPasswordValid}`);

      if (!isPasswordValid) {
        // Increment login attempts
        const newAttempts = (user.loginAttempts || 0) + 1;
        const maxAttempts = parseInt(
          this.configService.get('MAX_LOGIN_ATTEMPTS') || '5',
        );

        let lockedUntil: Date | null = null;
        if (newAttempts >= maxAttempts) {
          const lockoutDuration = parseInt(
            this.configService.get('LOCKOUT_DURATION') || '900',
          );
          lockedUntil = new Date(Date.now() + lockoutDuration * 1000);
        }

        await connection.execute(
          'UPDATE master_user SET loginAttempts = ?, lockedUntil = ? WHERE id = ?',
          [newAttempts, lockedUntil, user.id],
        );

        throw new UnauthorizedException('Invalid credentials');
      }

      // Password valid - reset login attempts and update last login
      await connection.execute(
        'UPDATE master_user SET loginAttempts = 0, lockedUntil = NULL, lastLoginAt = ? WHERE id = ?',
        [new Date(), user.id],
      );

      // Generate JWT tokens
      const payload: JwtPayload = {
        sub: user.id,
        email: user.email,
        roleId: user.role || 'doctor',
        roleName: 'Doctor',
        permissions: ['all'],
        doctorId: user.id,
      };

      const accessToken = this.jwtService.sign(payload);
      const refreshToken = this.jwtService.sign(payload, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
        expiresIn: this.configService.get('JWT_REFRESH_EXPIRATION') || '7d',
      });

      // Save refresh token
      await connection.execute(
        'UPDATE master_user SET refreshToken = ? WHERE id = ?',
        [refreshToken, user.id],
      );

      console.log(`[Doctor Login] Login successful for: ${user.email}`);

      return {
        accessToken,
        refreshToken,
        expiresIn: this.configService.get('JWT_EXPIRATION') || '24h',
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone,
          avatar: user.avatar,
          type: user.type,
          status: user.status,
          // Doctor-specific fields
          primarySpecialization: user.primarySpecialization,
          subSpecialization: user.subSpecialization,
          medicalLicenseNumber: user.medicalLicenseNumber,
          licenseExpiryDate: user.licenseExpiryDate,
          yearsOfExperience: user.yearsOfExperience,
          highestDegree: user.highestDegree,
          university: user.university,
          currentHospital: user.currentHospital,
          consultationFee: user.consultationFee,
          availableForTeleconsultation: user.availableForTeleconsultation,
          professionalBio: user.professionalBio,
          doctorId: user.id,
          roleId: 'doctor',
          roleName: 'Doctor',
          permissions: ['all'],
          isDoctor: true,
        },
      };
    } finally {
      if (connection) {
        await connection.end();
      }
    }
  }

  // Send OTP for login
  async sendLoginOtp(sendOtpDto: SendOtpDto): Promise<any> {
    const { email } = sendOtpDto;
    const connection = await this.getSuperAdminConnection();

    try {
      // Find doctor in Super Admin database
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE email = ? AND type = ?',
        [email, 'doctor'],
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        // Don't reveal if user exists
        return { message: 'If an account exists, OTP has been sent to your email' };
      }

      const user = users[0];

      // Check if account is locked
      if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
        throw new UnauthorizedException('Account is temporarily locked');
      }

      // Check if user is active
      if (user.status !== 'active') {
        throw new UnauthorizedException('Account is not active');
      }

      // Generate 6-digit OTP
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const otpExpiration = parseInt(
        this.configService.get('OTP_EXPIRATION') || '600',
      );
      const otpExpiry = new Date(Date.now() + otpExpiration * 1000);

      // Save OTP to database
      await connection.execute(
        'UPDATE master_user SET loginOtp = ?, loginOtpExpiresAt = ? WHERE id = ?',
        [otp, otpExpiry, user.id],
      );

      // Send OTP via email
      const userName = `${user.firstName} ${user.lastName}`;
      await this.emailService.sendOtpEmail(email, otp, userName);

      // In development, return OTP for testing
      if (this.configService.get('NODE_ENV') === 'development') {
        return {
          message: 'OTP sent to your email',
          otp, // Only in development
        };
      }

      return { message: 'OTP sent to your email' };
    } finally {
      await connection.end();
    }
  }

  // Verify OTP and login
  async verifyLoginOtp(verifyOtpDto: VerifyOtpDto): Promise<any> {
    const { email, otp } = verifyOtpDto;
    const connection = await this.getSuperAdminConnection();

    try {
      // Find doctor in Super Admin database
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE email = ? AND type = ?',
        [email, 'doctor'],
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new UnauthorizedException('Invalid credentials');
      }

      const user = users[0];

      // Check if account is locked
      if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
        throw new UnauthorizedException('Account is temporarily locked');
      }

      // Check if OTP exists
      if (!user.loginOtp || !user.loginOtpExpiresAt) {
        throw new BadRequestException('No OTP requested. Please request a new OTP.');
      }

      // Check if OTP is expired
      if (new Date(user.loginOtpExpiresAt) < new Date()) {
        await connection.execute(
          'UPDATE master_user SET loginOtp = NULL, loginOtpExpiresAt = NULL WHERE id = ?',
          [user.id],
        );
        throw new BadRequestException('OTP has expired. Please request a new one.');
      }

      // Verify OTP
      if (user.loginOtp !== otp) {
        // Increment login attempts
        const newAttempts = (user.loginAttempts || 0) + 1;
        const maxAttempts = parseInt(
          this.configService.get('MAX_LOGIN_ATTEMPTS') || '5',
        );

        let lockedUntil: Date | null = null;
        if (newAttempts >= maxAttempts) {
          const lockoutDuration = parseInt(
            this.configService.get('LOCKOUT_DURATION') || '900',
          );
          lockedUntil = new Date(Date.now() + lockoutDuration * 1000);
        }

        await connection.execute(
          'UPDATE master_user SET loginAttempts = ?, lockedUntil = ? WHERE id = ?',
          [newAttempts, lockedUntil, user.id],
        );

        throw new UnauthorizedException('Invalid OTP');
      }

      // OTP valid - clear OTP and reset attempts
      await connection.execute(
        'UPDATE master_user SET loginOtp = NULL, loginOtpExpiresAt = NULL, loginAttempts = 0, lockedUntil = NULL, lastLoginAt = ? WHERE id = ?',
        [new Date(), user.id],
      );

      // Generate JWT tokens
      const payload: JwtPayload = {
        sub: user.id,
        email: user.email,
        roleId: user.role || 'doctor',
        roleName: 'Doctor',
        permissions: ['all'],
        doctorId: user.id,
      };

      const accessToken = this.jwtService.sign(payload);
      const refreshToken = this.jwtService.sign(payload, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
        expiresIn: this.configService.get('JWT_REFRESH_EXPIRATION') || '7d',
      });

      // Save refresh token
      await connection.execute(
        'UPDATE master_user SET refreshToken = ? WHERE id = ?',
        [refreshToken, user.id],
      );

      return {
        accessToken,
        refreshToken,
        expiresIn: this.configService.get('JWT_EXPIRATION') || '24h',
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone,
          avatar: user.avatar,
          type: user.type,
          status: user.status,
          primarySpecialization: user.primarySpecialization,
          subSpecialization: user.subSpecialization,
          medicalLicenseNumber: user.medicalLicenseNumber,
          licenseExpiryDate: user.licenseExpiryDate,
          yearsOfExperience: user.yearsOfExperience,
          highestDegree: user.highestDegree,
          university: user.university,
          currentHospital: user.currentHospital,
          consultationFee: user.consultationFee,
          availableForTeleconsultation: user.availableForTeleconsultation,
          professionalBio: user.professionalBio,
          doctorId: user.id,
          roleId: 'doctor',
          roleName: 'Doctor',
          permissions: ['all'],
          isDoctor: true,
        },
      };
    } finally {
      await connection.end();
    }
  }

  // Refresh token
  async refreshToken(refreshToken: string): Promise<any> {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
      });

      const connection = await this.getSuperAdminConnection();

      try {
        const [rows] = await connection.execute(
          'SELECT * FROM master_user WHERE id = ? AND refreshToken = ? AND type = ?',
          [payload.sub, refreshToken, 'doctor'],
        );

        const users = rows as any[];
        if (!users || users.length === 0) {
          throw new UnauthorizedException('Invalid refresh token');
        }

        const user = users[0];

        if (user.status !== 'active') {
          throw new UnauthorizedException('Account is not active');
        }

        // Generate new tokens
        const newPayload: JwtPayload = {
          sub: user.id,
          email: user.email,
          roleId: user.role || 'doctor',
          roleName: 'Doctor',
          permissions: ['all'],
          doctorId: user.id,
        };

        const accessToken = this.jwtService.sign(newPayload);
        const newRefreshToken = this.jwtService.sign(newPayload, {
          secret: this.configService.get('JWT_REFRESH_SECRET'),
          expiresIn: this.configService.get('JWT_REFRESH_EXPIRATION') || '7d',
        });

        // Update refresh token in database
        await connection.execute(
          'UPDATE master_user SET refreshToken = ? WHERE id = ?',
          [newRefreshToken, user.id],
        );

        return {
          accessToken,
          refreshToken: newRefreshToken,
          expiresIn: this.configService.get('JWT_EXPIRATION') || '24h',
        };
      } finally {
        await connection.end();
      }
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  // Logout
  async logout(doctorId: string): Promise<void> {
    const connection = await this.getSuperAdminConnection();

    try {
      await connection.execute(
        'UPDATE master_user SET refreshToken = NULL WHERE id = ? AND type = ?',
        [doctorId, 'doctor'],
      );
    } finally {
      await connection.end();
    }
  }

  // Get current user profile
  async getMe(doctorId: string): Promise<any> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE id = ? AND type = ?',
        [doctorId, 'doctor'],
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new UnauthorizedException('User not found');
      }

      const user = users[0];

      return {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        avatar: user.avatar,
        type: user.type,
        status: user.status,
        primarySpecialization: user.primarySpecialization,
        subSpecialization: user.subSpecialization,
        medicalLicenseNumber: user.medicalLicenseNumber,
        licenseExpiryDate: user.licenseExpiryDate,
        medicalCouncilRegistration: user.medicalCouncilRegistration,
        npiNumber: user.npiNumber,
        deaNumber: user.deaNumber,
        yearsOfExperience: user.yearsOfExperience,
        highestDegree: user.highestDegree,
        university: user.university,
        graduationYear: user.graduationYear,
        additionalCertifications: user.additionalCertifications,
        currentHospital: user.currentHospital,
        consultationFee: user.consultationFee,
        availableForTeleconsultation: user.availableForTeleconsultation,
        languagesSpoken: user.languagesSpoken,
        consultationHours: user.consultationHours,
        professionalBio: user.professionalBio,
        dateOfBirth: user.dateOfBirth,
        gender: user.gender,
        address: user.address,
        city: user.city,
        state: user.state,
        country: user.country,
        pincode: user.pincode,
        emailVerified: user.emailVerified,
        phoneVerified: user.phoneVerified,
        twoFactorEnabled: user.twoFactorEnabled,
        lastLoginAt: user.lastLoginAt,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        doctorId: user.id,
        roleId: 'doctor',
        roleName: 'Doctor',
        permissions: ['all'],
        isDoctor: true,
      };
    } finally {
      await connection.end();
    }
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
}
