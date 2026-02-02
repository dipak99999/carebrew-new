import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import * as mysql from 'mysql2/promise';
import { v4 as uuidv4 } from 'uuid';
import { authenticator } from 'otplib';
import * as qrcode from 'qrcode';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { EmailService } from '../../common/services/email.service';

interface JwtPayload {
  sub: string;
  email: string;
  type: string;
  hasPatientAccess?: boolean;
  hasDoctorAccess?: boolean;
  hasHospitalAccess?: boolean;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly emailService: EmailService,
  ) {}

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

  // Helper to safely parse JSON fields
  private parseJsonField(value: any): any[] {
    if (!value) return [];
    if (Array.isArray(value)) return value;
    if (typeof value === 'string') {
      try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }
    return [];
  }

  /**
   * Check if email exists and return user info for cross-portal registration
   */
  async checkEmail(email: string): Promise<any> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT id, email, firstName, lastName, phone, addressDetails, hasPatientAccess, hasDoctorAccess, hasHospitalAccess FROM master_user WHERE email = ?',
        [email]
      );

      const users = rows as any[];

      if (!users || users.length === 0) {
        return {
          exists: false,
          message: 'Email not registered',
        };
      }

      const user = users[0];

      // Parse addressDetails JSON if it's a string
      const addressDetails = typeof user.addressDetails === 'string'
        ? JSON.parse(user.addressDetails)
        : user.addressDetails || {};

      return {
        exists: true,
        hasPatientAccess: user.hasPatientAccess || false,
        hasDoctorAccess: user.hasDoctorAccess || false,
        hasHospitalAccess: user.hasHospitalAccess || false,
        user: {
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone,
          address: addressDetails.address,
          city: addressDetails.city,
          state: addressDetails.state,
          country: addressDetails.country,
          pincode: addressDetails.pincode,
        },
      };
    } finally {
      await connection.end();
    }
  }

  /**
   * Send OTP for adding portal access (for existing users)
   */
  async sendAddAccessOtp(email: string): Promise<any> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE email = ?',
        [email]
      );

      const users = rows as any[];

      if (!users || users.length === 0) {
        throw new BadRequestException('User not found');
      }

      const user = users[0];

      if (user.hasPatientAccess) {
        throw new ConflictException('You already have patient access. Please login instead.');
      }

      // Generate OTP
      const otp = this.generateOtp();
      const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      // Save OTP to user
      await connection.execute(
        'UPDATE master_user SET loginOtp = ?, loginOtpExpiresAt = ? WHERE id = ?',
        [otp, otpExpiry, user.id]
      );

      // Send OTP via email
      const userName = user.firstName || undefined;
      await this.emailService.sendOtpEmail(email, otp, userName);

      // In development, also return the OTP for testing
      if (this.configService.get('NODE_ENV') === 'development') {
        return {
          message: 'OTP sent to your email for verification',
          otp: otp,
        };
      }

      return { message: 'OTP sent to your email for verification' };
    } finally {
      await connection.end();
    }
  }

  /**
   * Add patient access to existing user (after OTP verification)
   */
  async addPatientAccess(
    email: string,
    otp: string,
    patientData: {
      passportNumber?: string;
      emergencyContactName?: string;
      emergencyContactPhone?: string;
      emergencyContactRelation?: string;
      bloodType?: string;
      allergies?: string[];
      chronicConditions?: string[];
      currentMedications?: string[];
      pastSurgeries?: string[];
    }
  ): Promise<any> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE email = ?',
        [email]
      );

      const users = rows as any[];

      if (!users || users.length === 0) {
        throw new UnauthorizedException('User not found');
      }

      const user = users[0];

      if (user.hasPatientAccess) {
        throw new ConflictException('You already have patient access');
      }

      // Verify OTP
      if (!user.loginOtp || !user.loginOtpExpiresAt) {
        throw new BadRequestException('No OTP requested. Please request a new OTP.');
      }

      if (new Date(user.loginOtpExpiresAt) < new Date()) {
        await connection.execute(
          'UPDATE master_user SET loginOtp = NULL, loginOtpExpiresAt = NULL WHERE id = ?',
          [user.id]
        );
        throw new BadRequestException('OTP has expired. Please request a new one.');
      }

      if (user.loginOtp !== otp) {
        throw new UnauthorizedException('Invalid OTP');
      }

      // Build patientDetails JSON
      const patientDetails = {
        passportNumber: patientData.passportNumber || null,
        emergencyContact: {
          name: patientData.emergencyContactName || null,
          phone: patientData.emergencyContactPhone || null,
          relation: patientData.emergencyContactRelation || null,
        },
        medicalProfile: {
          bloodType: patientData.bloodType || null,
          allergies: patientData.allergies || [],
          chronicConditions: patientData.chronicConditions || [],
          currentMedications: patientData.currentMedications || [],
          pastSurgeries: patientData.pastSurgeries || [],
        },
        registeredAt: new Date().toISOString(),
      };

      // Parse existing types and add 'patient'
      let currentTypes: string[] = [];
      if (user.types) {
        currentTypes = typeof user.types === 'string'
          ? JSON.parse(user.types)
          : user.types;
      }
      if (!currentTypes.includes('patient')) {
        currentTypes.push('patient');
      }

      // Update user with patient access
      await connection.execute(
        `UPDATE master_user SET
          hasPatientAccess = 1,
          patientDetails = ?,
          types = ?,
          loginOtp = NULL,
          loginOtpExpiresAt = NULL,
          updatedAt = NOW()
        WHERE id = ?`,
        [JSON.stringify(patientDetails), JSON.stringify(currentTypes), user.id]
      );

      console.log(`[Patient] Added patient access to existing user: ${email}, types: ${JSON.stringify(currentTypes)}`);

      // Generate tokens for immediate login
      const tokens = await this.generateTokensForPatient(user.id, user.email, connection);

      return {
        message: 'Patient access added successfully!',
        ...tokens,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          type: 'patient',
          isPatient: true,
        },
      };
    } finally {
      await connection.end();
    }
  }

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
      address,
      city,
      state,
      country,
      pincode,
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

    const connection = await this.getSuperAdminConnection();

    try {
      // Check if user exists by email (any portal)
      const [existingRows] = await connection.execute(
        'SELECT id, hasPatientAccess FROM master_user WHERE email = ?',
        [email]
      );

      if ((existingRows as any[]).length > 0) {
        const existingUser = (existingRows as any[])[0];
        if (existingUser.hasPatientAccess) {
          throw new ConflictException('Email already registered as patient. Please login instead.');
        }
        // User exists but doesn't have patient access - redirect to add access flow
        throw new ConflictException({
          message: 'Email already registered with another portal',
          code: 'EXISTING_USER',
          hint: 'Use the add-access endpoint to add patient access to your existing account',
        });
      }

      // Hash password
      const hashedPassword = await this.hashPassword(password);

      // Parse array fields for patientDetails
      const parseArrayField = (field: string[] | string | undefined): string[] => {
        if (!field) return [];
        if (Array.isArray(field)) {
          return field.filter(item => item && item.trim() !== '');
        }
        if (typeof field === 'string' && field.trim()) {
          return field.split(',').map(item => item.trim()).filter(item => item !== '');
        }
        return [];
      };

      // Build patientDetails JSON
      const patientDetails = {
        passportNumber: passportNumber || null,
        emergencyContact: {
          name: emergencyContactName || null,
          phone: emergencyContactPhone || null,
          relation: emergencyContactRelation || null,
        },
        medicalProfile: {
          bloodType: bloodType || null,
          allergies: parseArrayField(allergies),
          chronicConditions: parseArrayField(chronicConditions),
          currentMedications: parseArrayField(currentMedications),
          pastSurgeries: parseArrayField(pastSurgeries),
        },
        preferences: {
          language: 'en',
          timezone: 'Asia/Kolkata',
          notifications: { email: true, sms: true, push: true },
        },
        registeredAt: new Date().toISOString(),
      };

      // Generate UUID for new user
      const userId = uuidv4();

      // Build addressDetails JSON
      const addressDetails = {
        address: address || '',
        city: city || '',
        state: state || '',
        country: country || '',
        pincode: pincode || '',
      };

      // Types array for new patient
      const types = ['patient'];

      // Insert new patient user with hasPatientAccess flag, patientDetails, addressDetails, and types JSON
      await connection.execute(
        `INSERT INTO master_user (
          id, firstName, lastName, email, password, phone,
          dateOfBirth, gender, nationality,
          addressDetails, types,
          hasPatientAccess, patientDetails,
          status, role, createdAt, updatedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [
          userId,
          firstName,
          lastName,
          email,
          hashedPassword,
          phone || null,
          dateOfBirth || null,
          gender || null,
          nationality || null,
          JSON.stringify(addressDetails),
          JSON.stringify(types),
          true, // hasPatientAccess
          JSON.stringify(patientDetails),
          'active',
          'viewer',
        ]
      );

      // Generate tokens for immediate login after registration
      const tokens = await this.generateTokensForPatient(userId, email, connection);

      return {
        message: 'Registration successful!',
        userId: userId,
        ...tokens,
        user: {
          id: userId,
          email: email,
          firstName: firstName,
          lastName: lastName,
          type: 'patient',
          isPatient: true,
        },
      };
    } finally {
      await connection.end();
    }
  }

  async login(loginDto: LoginDto): Promise<any> {
    const { email, password } = loginDto;
    const connection = await this.getSuperAdminConnection();

    try {
      // Find user by email only (no type filter)
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE email = ?',
        [email]
      );

      const users = rows as any[];

      if (!users || users.length === 0) {
        throw new UnauthorizedException('Invalid credentials');
      }

      const user = users[0];

      // Check if user has patient access
      if (!user.hasPatientAccess) {
        throw new UnauthorizedException(
          'You do not have patient access. Please register as a patient first.'
        );
      }

      // Check if account is locked
      if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
        const remainingTime = Math.ceil(
          (new Date(user.lockedUntil).getTime() - Date.now()) / 60000
        );
        throw new UnauthorizedException(
          `Account is temporarily locked. Try again in ${remainingTime} minute(s)`
        );
      }

      // Check if user is active
      if (user.status !== 'active') {
        throw new UnauthorizedException('Account is not active. Please contact support.');
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, user.password);

      if (!isPasswordValid) {
        // Increment login attempts
        const newAttempts = (user.loginAttempts || 0) + 1;
        const maxAttempts = parseInt(this.configService.get('MAX_LOGIN_ATTEMPTS') || '5');

        let lockedUntil: Date | null = null;
        if (newAttempts >= maxAttempts) {
          const lockoutDuration = parseInt(this.configService.get('LOCKOUT_DURATION') || '900');
          lockedUntil = new Date(Date.now() + lockoutDuration * 1000);
        }

        await connection.execute(
          'UPDATE master_user SET loginAttempts = ?, lockedUntil = ? WHERE id = ?',
          [newAttempts, lockedUntil, user.id]
        );

        throw new UnauthorizedException('Invalid credentials');
      }

      // Check if 2FA is enabled
      if (user.twoFactorEnabled) {
        return {
          requiresTwoFactor: true,
          userId: user.id,
        };
      }

      // Reset login attempts on successful login
      await connection.execute(
        'UPDATE master_user SET loginAttempts = 0, lockedUntil = NULL, lastLoginAt = ? WHERE id = ?',
        [new Date(), user.id]
      );

      // Generate tokens
      const tokens = await this.generateTokensForPatient(user.id, user.email, connection);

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
          type: 'patient',
          isPatient: true,
          hasPatientAccess: true,
          hasDoctorAccess: user.hasDoctorAccess || false,
          hasHospitalAccess: user.hasHospitalAccess || false,
        },
      };
    } finally {
      await connection.end();
    }
  }

  async validateUser(email: string, password: string): Promise<any> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE email = ? AND hasPatientAccess = 1',
        [email]
      );

      const users = rows as any[];

      if (!users || users.length === 0) {
        return null;
      }

      const user = users[0];
      const isPasswordValid = await bcrypt.compare(password, user.password);

      if (!isPasswordValid) {
        return null;
      }

      const { password: _, ...result } = user;
      return result;
    } finally {
      await connection.end();
    }
  }

  async refreshToken(refreshToken: string): Promise<any> {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
      });

      const connection = await this.getSuperAdminConnection();

      try {
        const [rows] = await connection.execute(
          'SELECT * FROM master_user WHERE id = ? AND refreshToken = ? AND hasPatientAccess = 1',
          [payload.sub, refreshToken]
        );

        const users = rows as any[];

        if (!users || users.length === 0) {
          throw new UnauthorizedException('Invalid refresh token');
        }

        const user = users[0];

        if (user.status !== 'active') {
          throw new UnauthorizedException('Account is not active');
        }

        return this.generateTokensForPatient(user.id, user.email, connection);
      } finally {
        await connection.end();
      }
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(userId: string): Promise<void> {
    const connection = await this.getSuperAdminConnection();

    try {
      await connection.execute(
        'UPDATE master_user SET refreshToken = NULL WHERE id = ? AND hasPatientAccess = 1',
        [userId]
      );
    } finally {
      await connection.end();
    }
  }

  async getMe(userId: string): Promise<any> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE id = ? AND hasPatientAccess = 1',
        [userId]
      );

      const users = rows as any[];

      if (!users || users.length === 0) {
        throw new UnauthorizedException('User not found');
      }

      const user = users[0];

      // Parse patientDetails JSON if available
      let patientDetails = null;
      if (user.patientDetails) {
        try {
          patientDetails = typeof user.patientDetails === 'string'
            ? JSON.parse(user.patientDetails)
            : user.patientDetails;
        } catch {
          patientDetails = null;
        }
      }

      // Parse addressDetails JSON if available
      const addressDetails = typeof user.addressDetails === 'string'
        ? JSON.parse(user.addressDetails)
        : user.addressDetails || {};

      return {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        avatar: user.avatar,
        dateOfBirth: user.dateOfBirth,
        gender: user.gender,
        nationality: user.nationality,
        // Address fields from JSON (shared across portals)
        address: addressDetails.address,
        city: addressDetails.city,
        state: addressDetails.state,
        country: addressDetails.country,
        pincode: addressDetails.pincode,
        // Patient-specific details from JSON or legacy columns
        passportNumber: patientDetails?.passportNumber || user.passportNumber,
        emergencyContactName: patientDetails?.emergencyContact?.name || user.emergencyContactName,
        emergencyContactPhone: patientDetails?.emergencyContact?.phone || user.emergencyContactPhone,
        emergencyContactRelation: patientDetails?.emergencyContact?.relation || user.emergencyContactRelation,
        bloodType: patientDetails?.medicalProfile?.bloodType || user.bloodType,
        allergies: patientDetails?.medicalProfile?.allergies || this.parseJsonField(user.allergies),
        chronicConditions: patientDetails?.medicalProfile?.chronicConditions || this.parseJsonField(user.chronicConditions),
        currentMedications: patientDetails?.medicalProfile?.currentMedications || this.parseJsonField(user.currentMedications),
        pastSurgeries: patientDetails?.medicalProfile?.pastSurgeries || this.parseJsonField(user.pastSurgeries),
        familyMedicalHistory: user.familyMedicalHistory,
        height: user.height,
        weight: user.weight,
        preferredLanguage: patientDetails?.preferences?.language || user.preferredLanguage,
        timezone: patientDetails?.preferences?.timezone || user.timezone,
        emailNotifications: patientDetails?.preferences?.notifications?.email ?? user.emailNotifications,
        smsNotifications: patientDetails?.preferences?.notifications?.sms ?? user.smsNotifications,
        pushNotifications: patientDetails?.preferences?.notifications?.push ?? user.pushNotifications,
        emailVerified: user.emailVerified,
        phoneVerified: user.phoneVerified,
        twoFactorEnabled: user.twoFactorEnabled,
        lastLoginAt: user.lastLoginAt,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        type: 'patient',
        isPatient: true,
        hasPatientAccess: true,
        hasDoctorAccess: user.hasDoctorAccess || false,
        hasHospitalAccess: user.hasHospitalAccess || false,
      };
    } finally {
      await connection.end();
    }
  }

  private async generateTokensForPatient(
    userId: string,
    email: string,
    connection: mysql.Connection
  ): Promise<any> {
    const payload: JwtPayload = {
      sub: userId,
      email: email,
      type: 'patient',
    };

    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_REFRESH_SECRET'),
      expiresIn: this.configService.get('JWT_REFRESH_EXPIRATION') || '7d',
    });

    // Save refresh token
    await connection.execute(
      'UPDATE master_user SET refreshToken = ? WHERE id = ?',
      [refreshToken, userId]
    );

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

  async sendLoginOtp(sendOtpDto: SendOtpDto): Promise<{ message: string; otp?: string }> {
    const { email } = sendOtpDto;
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE email = ? AND hasPatientAccess = 1',
        [email]
      );

      const users = rows as any[];

      if (!users || users.length === 0) {
        // Don't reveal that user doesn't exist for security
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

      // Generate OTP
      const otp = this.generateOtp();
      const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      // Save OTP to user
      await connection.execute(
        'UPDATE master_user SET loginOtp = ?, loginOtpExpiresAt = ? WHERE id = ?',
        [otp, otpExpiry, user.id]
      );

      // Send OTP via email
      const userName = user.firstName || undefined;
      await this.emailService.sendOtpEmail(email, otp, userName);

      // In development, also return the OTP for testing
      if (this.configService.get('NODE_ENV') === 'development') {
        return {
          message: 'OTP sent to your email',
          otp: otp,
        };
      }

      return { message: 'OTP sent to your email' };
    } finally {
      await connection.end();
    }
  }

  async verifyLoginOtp(verifyOtpDto: VerifyOtpDto): Promise<any> {
    const { email, otp } = verifyOtpDto;
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE email = ? AND hasPatientAccess = 1',
        [email]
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

      // Check if OTP exists and is not expired
      if (!user.loginOtp || !user.loginOtpExpiresAt) {
        throw new BadRequestException('No OTP requested. Please request a new OTP.');
      }

      if (new Date(user.loginOtpExpiresAt) < new Date()) {
        // Clear expired OTP
        await connection.execute(
          'UPDATE master_user SET loginOtp = NULL, loginOtpExpiresAt = NULL WHERE id = ?',
          [user.id]
        );
        throw new BadRequestException('OTP has expired. Please request a new one.');
      }

      // Verify OTP
      if (user.loginOtp !== otp) {
        // Increment login attempts
        const newAttempts = (user.loginAttempts || 0) + 1;
        const maxAttempts = parseInt(this.configService.get('MAX_LOGIN_ATTEMPTS') || '5');

        let lockedUntil: Date | null = null;
        if (newAttempts >= maxAttempts) {
          const lockoutDuration = parseInt(this.configService.get('LOCKOUT_DURATION') || '900');
          lockedUntil = new Date(Date.now() + lockoutDuration * 1000);
        }

        await connection.execute(
          'UPDATE master_user SET loginAttempts = ?, lockedUntil = ? WHERE id = ?',
          [newAttempts, lockedUntil, user.id]
        );

        throw new UnauthorizedException('Invalid OTP');
      }

      // OTP is valid - clear it and login
      await connection.execute(
        'UPDATE master_user SET loginOtp = NULL, loginOtpExpiresAt = NULL, loginAttempts = 0, lockedUntil = NULL, lastLoginAt = ? WHERE id = ?',
        [new Date(), user.id]
      );

      // Generate tokens
      const tokens = await this.generateTokensForPatient(user.id, user.email, connection);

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
          type: 'patient',
          isPatient: true,
          hasPatientAccess: true,
          hasDoctorAccess: user.hasDoctorAccess || false,
          hasHospitalAccess: user.hasHospitalAccess || false,
        },
      };
    } finally {
      await connection.end();
    }
  }

  async enable2FA(userId: string): Promise<any> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE id = ? AND hasPatientAccess = 1',
        [userId]
      );

      const users = rows as any[];

      if (!users || users.length === 0) {
        throw new BadRequestException('User not found');
      }

      const user = users[0];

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
      await connection.execute(
        'UPDATE master_user SET twoFactorSecret = ? WHERE id = ?',
        [secret, userId]
      );

      return {
        secret,
        qrCode: qrCodeDataUrl,
      };
    } finally {
      await connection.end();
    }
  }

  async verify2FA(userId: string, token: string): Promise<boolean> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE id = ? AND hasPatientAccess = 1',
        [userId]
      );

      const users = rows as any[];

      if (!users || users.length === 0 || !users[0].twoFactorSecret) {
        throw new BadRequestException('2FA not set up');
      }

      const user = users[0];

      const isValid = authenticator.verify({
        token,
        secret: user.twoFactorSecret,
      });

      if (!isValid) {
        throw new BadRequestException('Invalid 2FA code');
      }

      // Enable 2FA
      await connection.execute(
        'UPDATE master_user SET twoFactorEnabled = 1 WHERE id = ?',
        [userId]
      );

      return true;
    } finally {
      await connection.end();
    }
  }

  /**
   * Send password reset OTP to email
   */
  async sendPasswordResetOtp(email: string): Promise<any> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE email = ? AND hasPatientAccess = 1',
        [email]
      );

      const users = rows as any[];

      if (!users || users.length === 0) {
        // Don't reveal that user doesn't exist for security
        return {
          message: 'If an account exists with this email, an OTP has been sent',
        };
      }

      const user = users[0];

      // Check if account is locked
      if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
        throw new UnauthorizedException('Account is temporarily locked. Please try again later.');
      }

      // Generate 6-digit OTP
      const otp = this.generateOtp();
      const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      // Save OTP to user
      await connection.execute(
        'UPDATE master_user SET loginOtp = ?, loginOtpExpiresAt = ? WHERE id = ?',
        [otp, otpExpiry, user.id]
      );

      // Send OTP via email
      const userName = user.firstName || undefined;
      try {
        await this.emailService.sendOtpEmail(email, otp, userName);
      } catch (emailError) {
        console.error('Failed to send reset OTP email:', emailError);
      }

      console.log(`Password Reset OTP for ${email}: ${otp}`);

      // In development, return OTP for testing
      if (this.configService.get('NODE_ENV') === 'development') {
        return {
          message: 'OTP sent to your email',
          otp: otp,
        };
      }

      return {
        message: 'If an account exists with this email, an OTP has been sent',
      };
    } finally {
      await connection.end();
    }
  }

  /**
   * Verify OTP and reset password
   */
  async resetPassword(email: string, otp: string, newPassword: string): Promise<any> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE email = ? AND hasPatientAccess = 1',
        [email]
      );

      const users = rows as any[];

      if (!users || users.length === 0) {
        throw new UnauthorizedException('Invalid credentials');
      }

      const user = users[0];

      // Check if account is locked
      if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
        throw new UnauthorizedException('Account is temporarily locked. Please try again later.');
      }

      // Check if OTP exists and is not expired
      if (!user.loginOtp || !user.loginOtpExpiresAt) {
        throw new BadRequestException('No OTP requested. Please request a new OTP.');
      }

      if (new Date(user.loginOtpExpiresAt) < new Date()) {
        // Clear expired OTP
        await connection.execute(
          'UPDATE master_user SET loginOtp = NULL, loginOtpExpiresAt = NULL WHERE id = ?',
          [user.id]
        );
        throw new BadRequestException('OTP has expired. Please request a new one.');
      }

      // Verify OTP
      if (user.loginOtp !== otp) {
        // Increment login attempts
        const newAttempts = (user.loginAttempts || 0) + 1;
        const maxAttempts = parseInt(this.configService.get('MAX_LOGIN_ATTEMPTS') || '5');

        if (newAttempts >= maxAttempts) {
          const lockoutDuration = parseInt(this.configService.get('LOCKOUT_DURATION') || '900');
          const lockedUntil = new Date(Date.now() + lockoutDuration * 1000);
          await connection.execute(
            'UPDATE master_user SET loginAttempts = ?, lockedUntil = ? WHERE id = ?',
            [newAttempts, lockedUntil, user.id]
          );
        } else {
          await connection.execute(
            'UPDATE master_user SET loginAttempts = ? WHERE id = ?',
            [newAttempts, user.id]
          );
        }

        throw new UnauthorizedException('Invalid OTP');
      }

      // OTP is valid - reset password
      const hashedPassword = await this.hashPassword(newPassword);

      await connection.execute(
        `UPDATE master_user SET
          password = ?,
          loginOtp = NULL,
          loginOtpExpiresAt = NULL,
          loginAttempts = 0,
          lockedUntil = NULL,
          passwordChangedAt = NOW(),
          refreshToken = NULL
        WHERE id = ?`,
        [hashedPassword, user.id]
      );

      return {
        message: 'Password reset successfully. Please login with your new password.',
      };
    } finally {
      await connection.end();
    }
  }
}
