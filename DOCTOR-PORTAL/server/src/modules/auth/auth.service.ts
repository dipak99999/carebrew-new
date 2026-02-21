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

interface DoctorDetails {
  credentials: {
    medicalLicenseNumber: string;
    licenseExpiryDate?: string;
    medicalCouncilRegistration?: string;
    npiNumber?: string;
    deaNumber?: string;
  };
  specialization: {
    primary: string;
    sub?: string;
    yearsOfExperience?: number;
  };
  education: {
    highestDegree?: string;
    university?: string;
    graduationYear?: string;
    certifications?: string;
  };
  practice: {
    currentHospital?: string;
    consultationFee?: string;
    teleconsultation?: boolean;
    languages?: string;
    consultationHours?: string;
    bio?: string;
  };
  registeredAt: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly emailService: EmailService,
  ) {}

  /**
   * Check if email exists and get portal access info
   */
  async checkEmail(email: string): Promise<any> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT id, email, firstName, lastName, phone, addressDetails, hasPatientAccess, hasDoctorAccess, hasHospitalAccess FROM master_user WHERE email = ?',
        [email],
      );

      const users = rows as any[];

      if (!users || users.length === 0) {
        return {
          exists: false,
          message: 'Email is available for registration',
        };
      }

      const user = users[0];

      // Parse addressDetails JSON if it's a string
      const addressDetails = typeof user.addressDetails === 'string'
        ? JSON.parse(user.addressDetails)
        : user.addressDetails || {};

      return {
        exists: true,
        message: 'Email is already registered',
        hasPatientAccess: user.hasPatientAccess === 1 || user.hasPatientAccess === true,
        hasDoctorAccess: user.hasDoctorAccess === 1 || user.hasDoctorAccess === true,
        hasHospitalAccess: user.hasHospitalAccess === 1 || user.hasHospitalAccess === true,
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
   * Send OTP for adding doctor access to existing user
   */
  async sendAddAccessOtp(email: string): Promise<any> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE email = ?',
        [email],
      );

      const users = rows as any[];

      if (!users || users.length === 0) {
        throw new BadRequestException('User not found');
      }

      const user = users[0];

      // Check if already has doctor access
      if (user.hasDoctorAccess === 1 || user.hasDoctorAccess === true) {
        throw new ConflictException('You already have doctor access. Please login instead.');
      }

      // Generate 6-digit OTP
      const otp = this.generateOtp();
      const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      // Save OTP to user
      await connection.execute(
        'UPDATE master_user SET loginOtp = ?, loginOtpExpiresAt = ? WHERE id = ?',
        [otp, otpExpiry, user.id],
      );

      // Send OTP via email
      const userName = `${user.firstName} ${user.lastName}`;
      try {
        await this.emailService.sendOtpEmail(email, otp, userName);
      } catch (emailError) {
        console.error('Failed to send OTP email:', emailError);
      }

      console.log(`Add Doctor Access OTP for ${email}: ${otp}`);

      // In development, return OTP for testing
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

  /**
   * Add doctor access to existing user after OTP verification
   */
  async addDoctorAccess(data: {
    email: string;
    otp: string;
    medicalLicenseNumber: string;
    licenseExpiryDate?: string;
    medicalCouncilRegistration?: string;
    npiNumber?: string;
    deaNumber?: string;
    primarySpecialization: string;
    subSpecialization?: string;
    yearsOfExperience?: number;
    highestDegree?: string;
    university?: string;
    graduationYear?: string;
    additionalCertifications?: string;
    currentHospital?: string;
    consultationFee?: string;
    availableForTeleconsultation?: boolean;
    languagesSpoken?: string;
    consultationHours?: string;
    professionalBio?: string;
  }): Promise<any> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE email = ?',
        [data.email],
      );

      const users = rows as any[];

      if (!users || users.length === 0) {
        throw new UnauthorizedException('User not found');
      }

      const user = users[0];

      // Check if already has doctor access
      if (user.hasDoctorAccess === 1 || user.hasDoctorAccess === true) {
        throw new ConflictException('You already have doctor access');
      }

      // Verify OTP
      if (!user.loginOtp || !user.loginOtpExpiresAt) {
        throw new BadRequestException('No OTP requested. Please request a new OTP.');
      }

      if (new Date(user.loginOtpExpiresAt) < new Date()) {
        await connection.execute(
          'UPDATE master_user SET loginOtp = NULL, loginOtpExpiresAt = NULL WHERE id = ?',
          [user.id],
        );
        throw new BadRequestException('OTP has expired. Please request a new one.');
      }

      if (user.loginOtp !== data.otp) {
        throw new UnauthorizedException('Invalid OTP');
      }

      // Build doctor details JSON
      const doctorDetails: DoctorDetails = {
        credentials: {
          medicalLicenseNumber: data.medicalLicenseNumber,
          licenseExpiryDate: data.licenseExpiryDate,
          medicalCouncilRegistration: data.medicalCouncilRegistration,
          npiNumber: data.npiNumber,
          deaNumber: data.deaNumber,
        },
        specialization: {
          primary: data.primarySpecialization,
          sub: data.subSpecialization,
          yearsOfExperience: data.yearsOfExperience,
        },
        education: {
          highestDegree: data.highestDegree,
          university: data.university,
          graduationYear: data.graduationYear,
          certifications: data.additionalCertifications,
        },
        practice: {
          currentHospital: data.currentHospital,
          consultationFee: data.consultationFee,
          teleconsultation: data.availableForTeleconsultation,
          languages: data.languagesSpoken,
          consultationHours: data.consultationHours,
          bio: data.professionalBio,
        },
        registeredAt: new Date().toISOString(),
      };

      // Parse existing types and add 'doctor'
      let currentTypes: string[] = [];
      if (user.types) {
        currentTypes = typeof user.types === 'string'
          ? JSON.parse(user.types)
          : user.types;
      }
      if (!currentTypes.includes('doctor')) {
        currentTypes.push('doctor');
      }

      // Update user with doctor access
      await connection.execute(
        `UPDATE master_user SET
          hasDoctorAccess = 1,
          doctorDetails = ?,
          types = ?,
          loginOtp = NULL,
          loginOtpExpiresAt = NULL,
          updatedAt = NOW()
        WHERE id = ?`,
        [JSON.stringify(doctorDetails), JSON.stringify(currentTypes), user.id],
      );

      console.log(`[Doctor] Added doctor access to existing user: ${data.email}, types: ${JSON.stringify(currentTypes)}`);

      // Generate JWT tokens
      const payload: JwtPayload = {
        sub: user.id,
        email: user.email,
        roleId: 'doctor',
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
          doctorId: user.id,
          roleId: 'doctor',
          roleName: 'Doctor',
          permissions: ['all'],
          isDoctor: true,
          ...doctorDetails.credentials,
          primarySpecialization: doctorDetails.specialization.primary,
          subSpecialization: doctorDetails.specialization.sub,
          yearsOfExperience: doctorDetails.specialization.yearsOfExperience,
          ...doctorDetails.education,
          ...doctorDetails.practice,
        },
        message: 'Doctor access added successfully',
      };
    } finally {
      await connection.end();
    }
  }

  /**
   * Validate an invitation token from the Super Admin invitations table
   */
  async validateInviteToken(token: string): Promise<any> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        `SELECT id, email, firstName, lastName, hospitalName, type, status, expiresAt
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

  /**
   * Register a new doctor user
   */
  async register(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
    dateOfBirth?: string;
    gender?: string;
    nationality?: string;
    address?: string;
    city?: string;
    state?: string;
    country?: string;
    pincode?: string;
    medicalLicenseNumber: string;
    licenseExpiryDate?: string;
    medicalCouncilRegistration?: string;
    npiNumber?: string;
    deaNumber?: string;
    primarySpecialization: string;
    subSpecialization?: string;
    yearsOfExperience?: number;
    highestDegree?: string;
    university?: string;
    graduationYear?: string;
    additionalCertifications?: string;
    currentHospital?: string;
    consultationFee?: string;
    availableForTeleconsultation?: boolean;
    languagesSpoken?: string;
    consultationHours?: string;
    professionalBio?: string;
    inviteToken?: string;
  }): Promise<any> {
    // Validate invitation token if provided
    if (data.inviteToken) {
      await this.validateInviteToken(data.inviteToken);
    }

    const connection = await this.getSuperAdminConnection();

    try {
      // Check if email already exists
      const [existingUsers] = await connection.execute(
        'SELECT id, hasDoctorAccess, types FROM master_user WHERE email = ?',
        [data.email],
      );

      const existing = existingUsers as any[];

      // Build doctor details JSON
      const doctorDetails: DoctorDetails = {
        credentials: {
          medicalLicenseNumber: data.medicalLicenseNumber,
          licenseExpiryDate: data.licenseExpiryDate,
          medicalCouncilRegistration: data.medicalCouncilRegistration,
          npiNumber: data.npiNumber,
          deaNumber: data.deaNumber,
        },
        specialization: {
          primary: data.primarySpecialization,
          sub: data.subSpecialization,
          yearsOfExperience: data.yearsOfExperience,
        },
        education: {
          highestDegree: data.highestDegree,
          university: data.university,
          graduationYear: data.graduationYear,
          certifications: data.additionalCertifications,
        },
        practice: {
          currentHospital: data.currentHospital,
          consultationFee: data.consultationFee,
          teleconsultation: data.availableForTeleconsultation,
          languages: data.languagesSpoken,
          consultationHours: data.consultationHours,
          bio: data.professionalBio,
        },
        registeredAt: new Date().toISOString(),
      };

      // Build address details JSON
      const addressDetails = {
        address: data.address || '',
        city: data.city || '',
        state: data.state || '',
        country: data.country || '',
        pincode: data.pincode || '',
      };

      let userId: string;

      if (existing && existing.length > 0) {
        // User exists - check if already has doctor access
        if (existing[0].hasDoctorAccess === 1 || existing[0].hasDoctorAccess === true) {
          throw new ConflictException('Email is already registered as a doctor. Please login instead.');
        }

        // User exists but doesn't have doctor access - UPDATE existing user
        userId = existing[0].id;

        // Parse existing types and add 'doctor'
        let currentTypes: string[] = [];
        if (existing[0].types) {
          currentTypes = typeof existing[0].types === 'string'
            ? JSON.parse(existing[0].types)
            : existing[0].types;
        }
        if (!currentTypes.includes('doctor')) {
          currentTypes.push('doctor');
        }

        // Update existing user with doctor access
        await connection.execute(
          `UPDATE master_user SET
            hasDoctorAccess = 1,
            doctorDetails = ?,
            types = ?,
            updatedAt = NOW()
          WHERE id = ?`,
          [JSON.stringify(doctorDetails), JSON.stringify(currentTypes), userId],
        );

        console.log(`[Doctor Register] Added doctor access to existing user: ${data.email}`);
      } else {
        // New user - INSERT
        const hashedPassword = await this.hashPassword(data.password);
        userId = uuidv4();

        const types = ['doctor'];

        await connection.execute(
          `INSERT INTO master_user (
            id, email, password, firstName, lastName, phone,
            dateOfBirth, gender, nationality,
            addressDetails,
            hasDoctorAccess, doctorDetails, types,
            status, createdAt, updatedAt
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, 'active', NOW(), NOW())`,
          [
            userId,
            data.email,
            hashedPassword,
            data.firstName,
            data.lastName,
            data.phone || null,
            data.dateOfBirth || null,
            data.gender || null,
            data.nationality || null,
            JSON.stringify(addressDetails),
            JSON.stringify(doctorDetails),
            JSON.stringify(types),
          ],
        );

        console.log(`[Doctor Register] New doctor registered: ${data.email}`);
      }

      // Generate JWT tokens
      const payload: JwtPayload = {
        sub: userId,
        email: data.email,
        roleId: 'doctor',
        roleName: 'Doctor',
        permissions: ['all'],
        doctorId: userId,
      };

      const accessToken = this.jwtService.sign(payload);
      const refreshToken = this.jwtService.sign(payload, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
        expiresIn: this.configService.get('JWT_REFRESH_EXPIRATION') || '7d',
      });

      // Save refresh token
      await connection.execute(
        'UPDATE master_user SET refreshToken = ? WHERE id = ?',
        [refreshToken, userId],
      );

      // Mark invitation as accepted if token was provided
      if (data.inviteToken) {
        try {
          await this.markInvitationAccepted(data.inviteToken);
        } catch (e) {
          console.error('Failed to mark invitation as accepted:', e);
        }
      }

      return {
        accessToken,
        refreshToken,
        expiresIn: this.configService.get('JWT_EXPIRATION') || '24h',
        user: {
          id: userId,
          email: data.email,
          firstName: data.firstName,
          lastName: data.lastName,
          phone: data.phone,
          doctorId: userId,
          roleId: 'doctor',
          roleName: 'Doctor',
          permissions: ['all'],
          isDoctor: true,
          ...doctorDetails.credentials,
          primarySpecialization: doctorDetails.specialization.primary,
          subSpecialization: doctorDetails.specialization.sub,
          yearsOfExperience: doctorDetails.specialization.yearsOfExperience,
          ...doctorDetails.education,
          ...doctorDetails.practice,
        },
        message: 'Doctor registered successfully',
      };
    } finally {
      await connection.end();
    }
  }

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
        'SELECT * FROM master_user WHERE email = ? AND hasDoctorAccess = 1',
        [email],
      );

      const users = rows as any[];
      console.log(`[Doctor Login] Found ${users?.length || 0} matching users`);

      if (!users || users.length === 0) {
        console.log('[Doctor Login] No doctor found with this email');
        throw new UnauthorizedException('Invalid credentials - doctor not found or no doctor access');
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
        'SELECT * FROM master_user WHERE email = ? AND hasDoctorAccess = 1',
        [email],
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
        'SELECT * FROM master_user WHERE email = ? AND hasDoctorAccess = 1',
        [email],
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
          'SELECT * FROM master_user WHERE id = ? AND refreshToken = ? AND hasDoctorAccess = 1',
          [payload.sub, refreshToken],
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
        'UPDATE master_user SET refreshToken = NULL WHERE id = ? AND hasDoctorAccess = 1',
        [doctorId],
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
        'SELECT * FROM master_user WHERE id = ? AND hasDoctorAccess = 1',
        [doctorId],
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new UnauthorizedException('User not found');
      }

      const user = users[0];

      // Parse addressDetails JSON if it's a string
      const addressDetails = typeof user.addressDetails === 'string'
        ? JSON.parse(user.addressDetails)
        : user.addressDetails || {};

      // Parse doctorDetails JSON if it's a string
      const doctorDetails = typeof user.doctorDetails === 'string'
        ? JSON.parse(user.doctorDetails)
        : user.doctorDetails || {};

      return {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        avatar: user.avatar,
        type: user.type,
        status: user.status,
        // Doctor-specific fields from JSON
        primarySpecialization: doctorDetails.specialization?.primary,
        subSpecialization: doctorDetails.specialization?.sub,
        medicalLicenseNumber: doctorDetails.credentials?.medicalLicenseNumber,
        licenseExpiryDate: doctorDetails.credentials?.licenseExpiryDate,
        medicalCouncilRegistration: doctorDetails.credentials?.medicalCouncilRegistration,
        npiNumber: doctorDetails.credentials?.npiNumber,
        deaNumber: doctorDetails.credentials?.deaNumber,
        yearsOfExperience: doctorDetails.specialization?.yearsOfExperience,
        highestDegree: doctorDetails.education?.highestDegree,
        university: doctorDetails.education?.university,
        graduationYear: doctorDetails.education?.graduationYear,
        additionalCertifications: doctorDetails.education?.certifications,
        currentHospital: doctorDetails.practice?.currentHospital,
        consultationFee: doctorDetails.practice?.consultationFee,
        availableForTeleconsultation: doctorDetails.practice?.teleconsultation,
        languagesSpoken: doctorDetails.practice?.languages,
        consultationHours: doctorDetails.practice?.consultationHours,
        professionalBio: doctorDetails.practice?.bio,
        dateOfBirth: user.dateOfBirth,
        gender: user.gender,
        // Address from JSON
        address: addressDetails.address,
        city: addressDetails.city,
        state: addressDetails.state,
        country: addressDetails.country,
        pincode: addressDetails.pincode,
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

  // Generate a 6-digit OTP
  private generateOtp(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Hash password
  private async hashPassword(password: string): Promise<string> {
    const rounds = parseInt(this.configService.get('BCRYPT_ROUNDS') || '10');
    return bcrypt.hash(password, rounds);
  }

  /**
   * Send password reset OTP to email
   */
  async sendPasswordResetOtp(email: string): Promise<any> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE email = ? AND hasDoctorAccess = 1',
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
        'SELECT * FROM master_user WHERE email = ? AND hasDoctorAccess = 1',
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
