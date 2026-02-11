import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
const { authenticator } = require('otplib');
import * as QRCode from 'qrcode';
import { AdminUser } from './entities/admin-user.entity';
import { EmailService } from '../../common/services/email.service';
import { RegisterAdminDto } from './dto/register-admin.dto';
import { RegisterHospitalDto } from './dto/register-hospital.dto';
import { RegisterDoctorDto } from './dto/register-doctor.dto';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { AdminStatus, PortalType, AdminRole } from '../../common/types/admin-role.enum';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(AdminUser)
    private readonly adminUserRepository: Repository<AdminUser>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly emailService: EmailService,
  ) {}

  // Register new admin user
  async register(registerDto: RegisterAdminDto): Promise<any> {
    const existingAdmin = await this.adminUserRepository.findOne({
      where: { email: registerDto.email },
    });

    if (existingAdmin) {
      throw new ConflictException('Email already registered');
    }

    const hashedPassword = await this.hashPassword(registerDto.password);

    const admin = this.adminUserRepository.create({
      ...registerDto,
      password: hashedPassword,
      status: AdminStatus.ACTIVE,
      mustChangePassword: true, // Require password change on first login
    });

    await this.adminUserRepository.save(admin);

    return {
      message: 'Admin user registered successfully',
      adminId: admin.id,
    };
  }

  // Register new hospital
  async registerHospital(registerDto: RegisterHospitalDto): Promise<any> {
    // Check if admin email already exists
    const existingAdmin = await this.adminUserRepository.findOne({
      where: { email: registerDto.email },
    });

    if (existingAdmin) {
      throw new ConflictException('Admin email already registered');
    }

    const hashedPassword = await this.hashPassword(registerDto.password);

    // Build hospital details JSON
    const hospitalDetails = {
      hospital: {
        name: registerDto.hospitalName,
        email: registerDto.hospitalEmail,
        phone: registerDto.hospitalPhone,
        type: registerDto.hospitalType,
        registrationNumber: registerDto.registrationNumber,
        taxId: registerDto.taxId,
        accreditation: registerDto.accreditation,
        accreditationNumber: registerDto.accreditationNumber,
        yearEstablished: registerDto.yearEstablished,
        website: registerDto.websiteUrl,
      },
      infrastructure: {
        totalBeds: registerDto.totalBeds,
        icuBeds: registerDto.icuBeds,
        operationTheaters: registerDto.operationTheaters,
      },
      staff: {
        doctors: registerDto.numberOfDoctors,
        nurses: registerDto.numberOfNurses,
      },
      services: {
        emergency: registerDto.hasEmergency || false,
        emergency24x7: registerDto.emergencyOpen24x7 || false,
        ambulance: registerDto.hasAmbulance || false,
        bloodBank: registerDto.hasBloodBank || false,
        pharmacy: registerDto.hasPharmacy || false,
        diagnostics: registerDto.hasDiagnostics || false,
      },
      specialties: registerDto.specialties ? registerDto.specialties.split(',').map(s => s.trim()) : [],
      registeredAt: new Date().toISOString(),
    };

    const hospital = this.adminUserRepository.create({
      // Portal type
      types: [PortalType.HOSPITAL],
      role: AdminRole.ADMIN,

      // Admin info
      firstName: registerDto.firstName,
      lastName: registerDto.lastName,
      email: registerDto.email,
      phone: registerDto.phone,
      password: hashedPassword,

      // Address as JSON
      addressDetails: {
        address: registerDto.hospitalAddress,
        city: registerDto.city,
        state: registerDto.state,
        country: registerDto.country,
        pincode: registerDto.pincode,
      },

      // Portal access flag and JSON details
      hasHospitalAccess: true,
      hospitalDetails,

      // Status
      status: AdminStatus.ACTIVE,
      mustChangePassword: false,
    });

    await this.adminUserRepository.save(hospital);

    return {
      message: 'Hospital registered successfully',
      hospitalId: hospital.id,
      hospital: {
        id: hospital.id,
        hospitalName: registerDto.hospitalName,
        hospitalEmail: registerDto.hospitalEmail,
        adminEmail: hospital.email,
        types: hospital.types,
        status: hospital.status,
      },
    };
  }

  // Register new doctor
  async registerDoctor(registerDto: RegisterDoctorDto): Promise<any> {
    // Check if email already exists
    const existingDoctor = await this.adminUserRepository.findOne({
      where: { email: registerDto.email },
    });

    if (existingDoctor) {
      throw new ConflictException('Email already registered');
    }

    const hashedPassword = await this.hashPassword(registerDto.password);

    // Build doctor details JSON
    const doctorDetails = {
      credentials: {
        medicalLicenseNumber: registerDto.medicalLicenseNumber,
        licenseExpiryDate: registerDto.licenseExpiryDate,
        medicalCouncilRegistration: registerDto.medicalCouncilRegistration,
        npiNumber: registerDto.npiNumber,
        deaNumber: registerDto.deaNumber,
      },
      specialization: {
        primary: registerDto.primarySpecialization,
        sub: registerDto.subSpecialization,
        yearsOfExperience: registerDto.yearsOfExperience,
      },
      education: {
        highestDegree: registerDto.highestDegree,
        university: registerDto.university,
        graduationYear: registerDto.graduationYear,
        certifications: registerDto.additionalCertifications,
      },
      practice: {
        currentHospital: registerDto.currentHospital,
        consultationFee: registerDto.consultationFee,
        teleconsultation: registerDto.availableForTeleconsultation || false,
        languages: registerDto.languagesSpoken,
        consultationHours: registerDto.consultationHours,
        bio: registerDto.professionalBio,
      },
      registeredAt: new Date().toISOString(),
    };

    const doctor = this.adminUserRepository.create({
      // Portal type
      types: [PortalType.DOCTOR],
      role: AdminRole.ADMIN,

      // Personal info
      firstName: registerDto.firstName,
      lastName: registerDto.lastName,
      email: registerDto.email,
      phone: registerDto.phone,
      password: hashedPassword,
      dateOfBirth: registerDto.dateOfBirth,
      gender: registerDto.gender,

      // Address as JSON
      addressDetails: {
        address: registerDto.address,
        city: registerDto.city,
        state: registerDto.state,
        country: registerDto.country,
        pincode: registerDto.pincode,
      },

      // Portal access flag and JSON details
      hasDoctorAccess: true,
      doctorDetails,

      // Status - pending verification for doctors
      status: AdminStatus.ACTIVE,
      mustChangePassword: false,
    });

    await this.adminUserRepository.save(doctor);

    // Send welcome email
    try {
      await this.emailService.sendWelcomeEmail(
        doctor.email,
        doctor.firstName,
        'Doctor Portal',
      );
    } catch (error) {
      console.error('Failed to send welcome email:', error);
    }

    return {
      message: 'Doctor registered successfully. Your credentials will be verified.',
      doctorId: doctor.id,
      doctor: {
        id: doctor.id,
        firstName: doctor.firstName,
        lastName: doctor.lastName,
        email: doctor.email,
        primarySpecialization: registerDto.primarySpecialization,
        medicalLicenseNumber: registerDto.medicalLicenseNumber,
        types: doctor.types,
        status: doctor.status,
      },
    };
  }

  // Login with email and password
  async login(loginDto: LoginDto): Promise<any> {
    const admin = await this.adminUserRepository.findOne({
      where: { email: loginDto.email },
    });

    if (!admin) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if account is locked
    if (admin.isLocked) {
      const lockDuration = Math.ceil(
        (admin.lockedUntil.getTime() - Date.now()) / 1000 / 60,
      );
      throw new UnauthorizedException(
        `Account is temporarily locked. Try again in ${lockDuration} minutes`,
      );
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      admin.password,
    );

    if (!isPasswordValid) {
      await this.handleFailedLogin(admin);
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if account is active
    if (admin.status !== AdminStatus.ACTIVE) {
      throw new UnauthorizedException('Account is suspended or inactive');
    }

    // Reset login attempts on successful login
    admin.loginAttempts = 0;
    admin.lockedUntil = null;
    admin.lastLoginAt = new Date();
    await this.adminUserRepository.save(admin);

    // If 2FA is enabled, don't generate tokens yet
    if (admin.twoFactorEnabled) {
      return {
        message: '2FA verification required',
        requires2FA: true,
        tempToken: this.generateTempToken(admin.id),
      };
    }

    // Generate tokens
    const tokens = await this.generateTokens(admin);

    return {
      ...tokens,
      admin: this.sanitizeAdmin(admin),
      mustChangePassword: admin.mustChangePassword,
    };
  }

  // Send OTP for login - Creates user if not exists, updates OTP if exists
  async sendOtp(email: string): Promise<any> {
    let admin = await this.adminUserRepository.findOne({
      where: { email },
    });

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date();
    const otpExpiration = parseInt(
      this.configService.get('OTP_EXPIRATION') || '600',
    );
    expiresAt.setSeconds(expiresAt.getSeconds() + otpExpiration);

    console.log(`[OTP] Generated OTP: ${otp} for email: ${email}`);

    if (!admin) {
      // Create new admin user with email - extract name from email
      const emailParts = email.split('@')[0].split('.');
      const firstName = emailParts[0] ? this.capitalizeFirstLetter(emailParts[0]) : 'Admin';
      const lastName = emailParts[1] ? this.capitalizeFirstLetter(emailParts[1]) : 'User';

      admin = this.adminUserRepository.create({
        email,
        firstName,
        lastName,
        password: '', // No password needed for OTP-only login
        role: AdminRole.SUPER_ADMIN,
        status: AdminStatus.ACTIVE,
        loginOtp: otp,
        loginOtpExpiresAt: expiresAt,
        mustChangePassword: false,
      });

      await this.adminUserRepository.save(admin);
      console.log(`[OTP] Created new admin user with OTP saved. Admin ID: ${admin.id}`);
    } else {
      // Check if account is suspended
      if (admin.status !== AdminStatus.ACTIVE) {
        throw new UnauthorizedException('Account is suspended or inactive');
      }

      // Update OTP for existing user
      admin.loginOtp = otp;
      admin.loginOtpExpiresAt = expiresAt;
      await this.adminUserRepository.save(admin);
      console.log(`[OTP] Updated OTP for existing admin. Admin ID: ${admin.id}, OTP in DB: ${admin.loginOtp}`);
    }

    // Send OTP via email
    await this.emailService.sendOtpEmail(email, otp, admin.firstName);

    return {
      message: 'OTP sent to email',
      expiresAt,
      // In development, return OTP (remove in production)
      ...(this.configService.get('NODE_ENV') === 'development' && { otp }),
    };
  }

  // Helper method to capitalize first letter
  private capitalizeFirstLetter(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  }

  // Verify OTP and login
  async verifyOtp(email: string, otp: string): Promise<any> {
    const admin = await this.adminUserRepository.findOne({
      where: { email },
    });

    if (!admin) {
      throw new NotFoundException('Admin user not found');
    }

    if (!admin.loginOtp || !admin.loginOtpExpiresAt) {
      throw new BadRequestException('No OTP request found');
    }

    if (new Date() > admin.loginOtpExpiresAt) {
      throw new BadRequestException('OTP has expired');
    }

    if (admin.loginOtp !== otp) {
      throw new UnauthorizedException('Invalid OTP');
    }

    // Clear OTP
    admin.loginOtp = null;
    admin.loginOtpExpiresAt = null;
    admin.lastLoginAt = new Date();
    await this.adminUserRepository.save(admin);

    // Generate tokens
    const tokens = await this.generateTokens(admin);

    return {
      ...tokens,
      admin: this.sanitizeAdmin(admin),
      mustChangePassword: admin.mustChangePassword,
    };
  }

  // Enable 2FA
  async enable2FA(adminId: string): Promise<any> {
    const admin = await this.adminUserRepository.findOne({
      where: { id: adminId },
    });

    if (!admin) {
      throw new NotFoundException('Admin user not found');
    }

    if (admin.twoFactorEnabled) {
      throw new BadRequestException('2FA is already enabled');
    }

    // Generate 2FA secret
    const secret = authenticator.generateSecret();
    const otpauthUrl = authenticator.keyuri(
      admin.email,
      'CareBrew Super Admin',
      secret,
    );

    // Generate QR code
    const qrCode = await QRCode.toDataURL(otpauthUrl);

    // Save secret (not enabled yet, will be enabled after verification)
    admin.twoFactorSecret = secret;
    await this.adminUserRepository.save(admin);

    return {
      secret,
      qrCode,
      message: 'Scan the QR code with your authenticator app and verify',
    };
  }

  // Verify and enable 2FA
  async verify2FA(adminId: string, token: string): Promise<any> {
    const admin = await this.adminUserRepository.findOne({
      where: { id: adminId },
    });

    if (!admin || !admin.twoFactorSecret) {
      throw new BadRequestException('2FA setup not initiated');
    }

    const isValid = authenticator.verify({
      token,
      secret: admin.twoFactorSecret,
    });

    if (!isValid) {
      throw new UnauthorizedException('Invalid 2FA token');
    }

    admin.twoFactorEnabled = true;
    await this.adminUserRepository.save(admin);

    return {
      message: '2FA enabled successfully',
    };
  }

  // Disable 2FA
  async disable2FA(adminId: string): Promise<any> {
    const admin = await this.adminUserRepository.findOne({
      where: { id: adminId },
    });

    if (!admin) {
      throw new NotFoundException('Admin user not found');
    }

    if (!admin.twoFactorEnabled) {
      throw new BadRequestException('2FA is not enabled');
    }

    admin.twoFactorEnabled = false;
    admin.twoFactorSecret = null;
    await this.adminUserRepository.save(admin);

    return {
      message: '2FA disabled successfully',
    };
  }

  // Change password
  async changePassword(
    adminId: string,
    changePasswordDto: ChangePasswordDto,
  ): Promise<any> {
    const admin = await this.adminUserRepository.findOne({
      where: { id: adminId },
    });

    if (!admin) {
      throw new NotFoundException('Admin user not found');
    }

    const isCurrentPasswordValid = await bcrypt.compare(
      changePasswordDto.currentPassword,
      admin.password,
    );

    if (!isCurrentPasswordValid) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    const hashedPassword = await this.hashPassword(
      changePasswordDto.newPassword,
    );

    admin.password = hashedPassword;
    admin.passwordChangedAt = new Date();
    admin.mustChangePassword = false;
    await this.adminUserRepository.save(admin);

    return {
      message: 'Password changed successfully',
    };
  }

  // Refresh token
  async refreshToken(refreshToken: string): Promise<any> {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
      });

      const admin = await this.adminUserRepository.findOne({
        where: { id: payload.sub, refreshToken },
      });

      if (!admin) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      if (admin.status !== AdminStatus.ACTIVE) {
        throw new UnauthorizedException('Account is suspended or inactive');
      }

      // Generate new tokens
      const tokens = await this.generateTokens(admin);

      return tokens;
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  // Logout
  async logout(adminId: string): Promise<void> {
    const admin = await this.adminUserRepository.findOne({
      where: { id: adminId },
    });

    if (admin) {
      admin.refreshToken = null;
      await this.adminUserRepository.save(admin);
    }
  }

  // Get current admin
  async getMe(adminId: string): Promise<any> {
    const admin = await this.adminUserRepository.findOne({
      where: { id: adminId },
    });

    if (!admin) {
      throw new NotFoundException('Admin user not found');
    }

    return this.sanitizeAdmin(admin);
  }

  // Private helper methods
  private async hashPassword(password: string): Promise<string> {
    const rounds = parseInt(this.configService.get('BCRYPT_ROUNDS') || '12');
    return bcrypt.hash(password, rounds);
  }

  private async generateTokens(admin: AdminUser): Promise<any> {
    const payload = { sub: admin.id, email: admin.email, role: admin.role };

    const accessToken = this.jwtService.sign(payload);

    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_REFRESH_SECRET'),
      expiresIn: this.configService.get('JWT_REFRESH_EXPIRATION'),
    });

    // Save refresh token to database
    admin.refreshToken = refreshToken;
    await this.adminUserRepository.save(admin);

    return {
      accessToken,
      refreshToken,
      expiresIn: this.configService.get('JWT_EXPIRATION'),
    };
  }

  private generateTempToken(adminId: string): string {
    return this.jwtService.sign(
      { sub: adminId, temp: true },
      { expiresIn: '5m' },
    );
  }

  private async handleFailedLogin(admin: AdminUser): Promise<void> {
    admin.loginAttempts += 1;

    const maxAttempts = parseInt(
      this.configService.get('MAX_LOGIN_ATTEMPTS') || '5',
    );

    if (admin.loginAttempts >= maxAttempts) {
      const lockoutDuration = parseInt(
        this.configService.get('LOCKOUT_DURATION') || '900',
      );
      admin.lockedUntil = new Date(Date.now() + lockoutDuration * 1000);
    }

    await this.adminUserRepository.save(admin);
  }

  private sanitizeAdmin(admin: AdminUser): any {
    const { password, refreshToken, loginOtp, twoFactorSecret, ...sanitized } =
      admin;
    return sanitized;
  }
}
