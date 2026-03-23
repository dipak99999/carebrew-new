import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { InjectDataSource } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
const { authenticator } = require('otplib');
import * as QRCode from 'qrcode';
import { AdminUser } from './entities/admin-user.entity';
import { Invitation, InvitationType, InvitationStatus } from './entities/invitation.entity';
import { EmailService } from '../../common/services/email.service';
import { RegisterAdminDto } from './dto/register-admin.dto';
import { RegisterHospitalDto } from './dto/register-hospital.dto';
import { RegisterDoctorDto } from './dto/register-doctor.dto';
import { InviteHospitalDto } from './dto/invite-hospital.dto';
import { InviteDoctorDto } from './dto/invite-doctor.dto';
import { InviteAgencyDto } from './dto/invite-agency.dto';
import { InviteInsuranceDto } from './dto/invite-insurance.dto';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { AdminStatus, PortalType, AdminRole } from '../../common/types/admin-role.enum';
import { randomUUID } from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(AdminUser)
    private readonly adminUserRepository: Repository<AdminUser>,
    @InjectRepository(Invitation)
    private readonly invitationRepository: Repository<Invitation>,
    @InjectDataSource('patientPortal')
    private readonly patientPortalDb: DataSource,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly emailService: EmailService,
  ) {}

  // ─── Invitation Methods ──────────────────────────────────────────────────────

  // Invite a hospital (Super Admin enters only: firstName, lastName, email, hospitalName)
  async inviteHospital(dto: InviteHospitalDto, invitedByAdminId: string): Promise<any> {
    // Check if email already has hospital access
    const existingUser = await this.adminUserRepository.findOne({
      where: { email: dto.email },
    });
    if (existingUser?.hasHospitalAccess) {
      throw new ConflictException('This email already has hospital access');
    }

    // Revoke any existing pending invitation for this email + type
    await this.invitationRepository.update(
      { email: dto.email, type: InvitationType.HOSPITAL, status: InvitationStatus.PENDING },
      { status: InvitationStatus.REVOKED },
    );

    // Create new invitation
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days to register

    const invitation = this.invitationRepository.create({
      email: dto.email,
      firstName: dto.firstName,
      lastName: dto.lastName,
      hospitalName: dto.hospitalName,
      type: InvitationType.HOSPITAL,
      inviteToken: randomUUID(),
      status: InvitationStatus.PENDING,
      invitedBy: invitedByAdminId,
      expiresAt,
    });

    await this.invitationRepository.save(invitation);

    // Build registration link
    const hospitalPortalUrl = this.configService.get('HOSPITAL_PORTAL_URL') || 'http://localhost:8003';
    const registrationLink = `${hospitalPortalUrl}/register?token=${invitation.inviteToken}`;

    // Send invitation email with registration link
    try {
      await this.emailService.sendHospitalInvitationEmail(
        dto.email,
        dto.firstName,
        dto.hospitalName,
        registrationLink,
      );
    } catch {
      // Non-blocking — email failure should not fail the invitation
    }

    return {
      message: 'Hospital invitation sent successfully',
      invitationId: invitation.id,
      email: dto.email,
      hospitalName: dto.hospitalName,
      expiresAt: invitation.expiresAt,
    };
  }

  // Invite a doctor (Super Admin enters only: firstName, lastName, email)
  async inviteDoctor(dto: InviteDoctorDto, invitedByAdminId: string): Promise<any> {
    // Check if email already has doctor access
    const existingUser = await this.adminUserRepository.findOne({
      where: { email: dto.email },
    });
    if (existingUser?.hasDoctorAccess) {
      throw new ConflictException('This email already has doctor access');
    }

    // Revoke any existing pending invitation for this email + type
    await this.invitationRepository.update(
      { email: dto.email, type: InvitationType.DOCTOR, status: InvitationStatus.PENDING },
      { status: InvitationStatus.REVOKED },
    );

    // Create new invitation
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const invitation = this.invitationRepository.create({
      email: dto.email,
      firstName: dto.firstName,
      lastName: dto.lastName,
      hospitalName: null,
      type: InvitationType.DOCTOR,
      inviteToken: randomUUID(),
      status: InvitationStatus.PENDING,
      invitedBy: invitedByAdminId,
      expiresAt,
    });

    await this.invitationRepository.save(invitation);

    // Build registration link
    const doctorPortalUrl = this.configService.get('DOCTOR_PORTAL_URL') || 'http://localhost:8002';
    const registrationLink = `${doctorPortalUrl}/register?token=${invitation.inviteToken}`;

    // Send invitation email with registration link
    try {
      await this.emailService.sendDoctorInvitationEmail(
        dto.email,
        dto.firstName,
        registrationLink,
      );
    } catch {
      // Non-blocking
    }

    return {
      message: 'Doctor invitation sent successfully',
      invitationId: invitation.id,
      email: dto.email,
      expiresAt: invitation.expiresAt,
    };
  }

  // Invite an agency (Super Admin enters: firstName, lastName, email, agencyName)
  async inviteAgency(dto: InviteAgencyDto, invitedByAdminId: string): Promise<any> {
    // Revoke any existing pending invitation for this email + type
    await this.invitationRepository.update(
      { email: dto.email, type: InvitationType.AGENCY, status: InvitationStatus.PENDING },
      { status: InvitationStatus.REVOKED },
    );

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const invitation = this.invitationRepository.create({
      email: dto.email,
      firstName: dto.firstName,
      lastName: dto.lastName,
      hospitalName: null,
      agencyName: dto.agencyName,
      type: InvitationType.AGENCY,
      inviteToken: randomUUID(),
      status: InvitationStatus.PENDING,
      invitedBy: invitedByAdminId,
      expiresAt,
    });

    await this.invitationRepository.save(invitation);

    const agencyPortalUrl = this.configService.get('AGENCY_PORTAL_URL') || 'http://localhost:8001';
    const registrationLink = `${agencyPortalUrl}/register?token=${invitation.inviteToken}`;

    try {
      await this.emailService.sendAgencyInvitationEmail(
        dto.email,
        dto.firstName,
        dto.agencyName,
        registrationLink,
      );
    } catch {
      // Non-blocking
    }

    return {
      message: 'Agency invitation sent successfully',
      invitationId: invitation.id,
      email: dto.email,
      agencyName: dto.agencyName,
      expiresAt: invitation.expiresAt,
    };
  }

  // Invite an insurance user (Super Admin enters: firstName, lastName, email)
  async inviteInsurance(dto: InviteInsuranceDto, invitedByAdminId: string): Promise<any> {
    // Revoke any existing pending invitation for this email + type
    await this.invitationRepository.update(
      { email: dto.email, type: InvitationType.INSURANCE, status: InvitationStatus.PENDING },
      { status: InvitationStatus.REVOKED },
    );

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const invitation = this.invitationRepository.create({
      email: dto.email,
      firstName: dto.firstName,
      lastName: dto.lastName,
      hospitalName: null,
      agencyName: null,
      type: InvitationType.INSURANCE,
      inviteToken: randomUUID(),
      status: InvitationStatus.PENDING,
      invitedBy: invitedByAdminId,
      expiresAt,
    });

    await this.invitationRepository.save(invitation);

    const insurancePortalUrl = this.configService.get('INSURANCE_PORTAL_URL') || 'http://localhost:8004';
    const registrationLink = `${insurancePortalUrl}/register?token=${invitation.inviteToken}`;

    try {
      await this.emailService.sendInsuranceInvitationEmail(
        dto.email,
        dto.firstName,
        registrationLink,
      );
    } catch {
      // Non-blocking
    }

    return {
      message: 'Insurance invitation sent successfully',
      invitationId: invitation.id,
      email: dto.email,
      expiresAt: invitation.expiresAt,
    };
  }

  // Validate an invitation token (called from registration pages)
  async validateInviteToken(token: string): Promise<any> {
    const invitation = await this.invitationRepository.findOne({
      where: { inviteToken: token },
    });

    if (!invitation) {
      throw new NotFoundException('Invalid invitation link');
    }

    if (invitation.status !== InvitationStatus.PENDING) {
      throw new BadRequestException(
        invitation.status === InvitationStatus.ACCEPTED
          ? 'This invitation has already been used'
          : 'This invitation has been revoked or expired',
      );
    }

    if (new Date() > invitation.expiresAt) {
      // Mark as expired
      invitation.status = InvitationStatus.EXPIRED;
      await this.invitationRepository.save(invitation);
      throw new BadRequestException('This invitation has expired. Please contact your administrator for a new invitation.');
    }

    return {
      firstName: invitation.firstName,
      lastName: invitation.lastName,
      email: invitation.email,
      hospitalName: invitation.hospitalName,
      agencyName: invitation.agencyName,
      type: invitation.type,
    };
  }

  // Get all invitations with registration details (for Super Admin dashboard)
  async getInvitations(type?: string): Promise<any[]> {
    const where: any = {};
    if (type === 'hospital' || type === 'doctor' || type === 'agency' || type === 'insurance') {
      where.type = type as InvitationType;
    }

    const invitations = await this.invitationRepository.find({
      where,
      order: { createdAt: 'DESC' },
      relations: ['inviter'],
    });

    // For each accepted invitation, find the associated registered user
    const result = await Promise.all(
      invitations.map(async (inv) => {
        let registrationDetails: any = null;

        if (inv.status === InvitationStatus.ACCEPTED) {
          const user = await this.adminUserRepository.findOne({
            where: { email: inv.email },
          });

          if (user) {
            registrationDetails = {
              userId: user.id,
              firstName: user.firstName,
              lastName: user.lastName,
              email: user.email,
              phone: user.phone,
              status: user.status,
              types: user.types,
              hospitalDetails: user.hospitalDetails || null,
              doctorDetails: user.doctorDetails || null,
              addressDetails: user.addressDetails || null,
              registeredAt: user.createdAt,
            };
          }
        }

        return {
          id: inv.id,
          email: inv.email,
          firstName: inv.firstName,
          lastName: inv.lastName,
          hospitalName: inv.hospitalName,
          type: inv.type,
          status: inv.status,
          inviteToken: inv.inviteToken,
          invitedBy: inv.inviter
            ? { id: inv.inviter.id, firstName: inv.inviter.firstName, lastName: inv.inviter.lastName, email: inv.inviter.email }
            : null,
          expiresAt: inv.expiresAt,
          createdAt: inv.createdAt,
          updatedAt: inv.updatedAt,
          registrationDetails,
        };
      }),
    );

    return result;
  }

  // Mark an invitation as accepted (called after successful registration)
  async markInvitationAccepted(token: string): Promise<void> {
    await this.invitationRepository.update(
      { inviteToken: token },
      { status: InvitationStatus.ACCEPTED },
    );
  }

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
    // Check if admin email already exists in Super Admin DB
    const existingAdmin = await this.adminUserRepository.findOne({
      where: { email: registerDto.email },
    });
    if (existingAdmin) {
      throw new ConflictException('Admin email already registered');
    }

    // Check if hospital email already exists in Patient Portal providers table
    const [existingProvider] = await this.patientPortalDb.query(
      'SELECT id FROM providers WHERE email = ? AND type = ?',
      [registerDto.hospitalEmail, 'hospital'],
    );
    if (existingProvider) {
      throw new ConflictException('Hospital email already registered as a provider');
    }

    const hashedPassword = await this.hashPassword(registerDto.password);

    // Build specialties array
    const specialtiesArray = registerDto.specialties
      ? registerDto.specialties.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

    // Build hospital details JSON (stored in master_user for Super Admin reference)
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
      specialties: specialtiesArray,
      registeredAt: new Date().toISOString(),
    };

    // STEP 1: Create master_user record — status PENDING (hospital cannot login until approved)
    const hospital = this.adminUserRepository.create({
      types: [PortalType.HOSPITAL],
      role: AdminRole.ADMIN,
      firstName: registerDto.firstName,
      lastName: registerDto.lastName,
      email: registerDto.email,
      phone: registerDto.phone,
      password: hashedPassword,
      addressDetails: {
        address: registerDto.hospitalAddress,
        city: registerDto.city,
        state: registerDto.state,
        country: registerDto.country,
        pincode: registerDto.pincode,
      },
      hasHospitalAccess: true,
      hospitalDetails,
      // PENDING — hospital admin cannot login until Super Admin approves
      status: AdminStatus.PENDING,
      mustChangePassword: false,
    });

    await this.adminUserRepository.save(hospital);

    // STEP 2: Create provider record in Patient Portal DB (for approval queue visibility)
    // This is how the hospital appears in GET /providers/pending
    try {
      const accreditationsJson = JSON.stringify(
        registerDto.accreditation
          ? [{ type: registerDto.accreditation, number: registerDto.accreditationNumber || '' }]
          : [],
      );
      const facilitiesJson = JSON.stringify({
        totalBeds: registerDto.totalBeds || 0,
        icuBeds: registerDto.icuBeds || 0,
        operationTheaters: registerDto.operationTheaters || 0,
        numberOfDoctors: registerDto.numberOfDoctors || 0,
        numberOfNurses: registerDto.numberOfNurses || 0,
        registrationNumber: registerDto.registrationNumber || '',
        taxId: registerDto.taxId || '',
        hospitalType: registerDto.hospitalType || '',
        yearEstablished: registerDto.yearEstablished || '',
      });
      const servicesJson = JSON.stringify({
        emergency: registerDto.hasEmergency || false,
        emergency24x7: registerDto.emergencyOpen24x7 || false,
        ambulance: registerDto.hasAmbulance || false,
        bloodBank: registerDto.hasBloodBank || false,
        pharmacy: registerDto.hasPharmacy || false,
        diagnostics: registerDto.hasDiagnostics || false,
      });
      const specialtiesJson = JSON.stringify(specialtiesArray);
      const yearsOfExperience = registerDto.yearEstablished
        ? new Date().getFullYear() - parseInt(registerDto.yearEstablished, 10)
        : null;

      await this.patientPortalDb.query(
        `INSERT INTO providers
          (id, type, name, description, specialty, specialties, email, phone, website,
           address, city, state, country, postalCode,
           accreditations, facilities, services, yearsOfExperience,
           status, verified, acceptingNewPatients,
           rating, reviewCount, procedureCount, patientCount,
           createdAt, updatedAt)
         VALUES
          (UUID(), 'hospital', ?, ?, ?, ?, ?, ?, ?,
           ?, ?, ?, ?, ?,
           ?, ?, ?, ?,
           'pending_verification', 0, 1,
           0, 0, 0, 0,
           NOW(), NOW())`,
        [
          registerDto.hospitalName,
          `${registerDto.hospitalType || 'Hospital'} — Reg: ${registerDto.registrationNumber || 'N/A'} | Admin: ${registerDto.firstName} ${registerDto.lastName}`,
          specialtiesArray[0] || null,
          specialtiesJson,
          registerDto.hospitalEmail,
          registerDto.hospitalPhone || '',
          registerDto.websiteUrl || null,
          registerDto.hospitalAddress || '',
          registerDto.city || '',
          registerDto.state || '',
          registerDto.country || '',
          registerDto.pincode || null,
          accreditationsJson,
          facilitiesJson,
          servicesJson,
          yearsOfExperience,
        ],
      );
    } catch (providerError) {
      // Roll back master_user if provider insert fails
      await this.adminUserRepository.delete(hospital.id);
      throw new BadRequestException(
        `Failed to create provider record: ${providerError.message}`,
      );
    }

    // STEP 3: Send welcome email to hospital admin
    try {
      const hospitalPortalUrl = this.configService.get('HOSPITAL_PORTAL_URL') || 'http://localhost:8003';
      await this.emailService.sendHospitalInvitationEmail(
        registerDto.email,
        registerDto.firstName,
        registerDto.hospitalName,
        `${hospitalPortalUrl}/login`,
      );
    } catch {
      // Non-blocking — email failure should not fail the registration
    }

    return {
      message: 'Hospital registered successfully. Awaiting Super Admin approval before login access is granted.',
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

  // Update hospital master_user status (called by ProvidersService on approve/reject)
  // NOTE: providers.email stores hospitalEmail (hospital's official contact email).
  //       master_user.email stores the admin's login email — these can differ.
  //       We look up via hospitalDetails->hospital->email (JSON field) to match correctly.
  async updateHospitalStatusByEmail(
    hospitalEmail: string,
    status: AdminStatus,
  ): Promise<void> {
    await this.adminUserRepository.manager.query(
      `UPDATE master_user
       SET status = ?
       WHERE JSON_UNQUOTE(JSON_EXTRACT(hospitalDetails, '$.hospital.email')) = ?`,
      [status, hospitalEmail],
    );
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

    // Send welcome email to doctor
    try {
      const doctorPortalUrl = this.configService.get('DOCTOR_PORTAL_URL') || 'http://localhost:8002';
      await this.emailService.sendDoctorInvitationEmail(
        registerDto.email,
        registerDto.firstName,
        `${doctorPortalUrl}/login`,
      );
    } catch {
      // Non-blocking — email failure should not fail the registration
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

    // Clear OTP and activate admin on successful login
    admin.loginOtp = null;
    admin.loginOtpExpiresAt = null;
    admin.lastLoginAt = new Date();
    // Ensure admin is active after successful OTP verification
    if (admin.status === AdminStatus.PENDING) {
      admin.status = AdminStatus.ACTIVE;
    }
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

  // Get all registered users from master_user table (for User Management page)
  async getAllUsers(): Promise<any[]> {
    const users = await this.adminUserRepository.find({
      order: { createdAt: 'DESC' },
    });

    const result: any[] = [];

    for (const user of users) {
      // Determine all user types from types array and access flags
      const userTypes: string[] = [];

      // Add types from the types array
      if (user.types && user.types.length > 0) {
        userTypes.push(...user.types);
      }

      // Also check access flags for users without types array
      if (userTypes.length === 0) {
        if (user.hasHospitalAccess) userTypes.push('hospital');
        if (user.hasDoctorAccess) userTypes.push('doctor');
        if (user.hasPatientAccess) userTypes.push('patient');
      }

      // If still no types, mark as admin
      if (userTypes.length === 0) {
        userTypes.push('admin');
      }

      // Create an entry for each user type
      for (const userType of userTypes) {
        // For hospitals, get hospital name from hospitalDetails
        const isHospital = userType === 'hospital';
        const isDoctor = userType === 'doctor';

        let firstName = user.firstName;
        let lastName = user.lastName;

        if (isHospital && user.hospitalDetails?.hospital?.name) {
          firstName = user.hospitalDetails.hospital.name;
          lastName = '';
        }

        // For doctor entries, we can also use doctor details if available
        if (isDoctor && user.doctorDetails?.specialization?.primary) {
          // Keep user's name but we could add specialty info if needed
        }

        result.push({
          id: `${user.id}-${userType}`, // Unique ID for each type entry
          odec: user.id, // Original ID for actions
          firstName,
          lastName,
          email: user.email,
          phone: user.phone,
          type: userType,
          types: user.types,
          status: user.status?.toLowerCase() || 'pending',
          role: user.role,
          hasPatientAccess: user.hasPatientAccess,
          hasDoctorAccess: user.hasDoctorAccess,
          hasHospitalAccess: user.hasHospitalAccess,
          hospitalDetails: user.hospitalDetails,
          doctorDetails: user.doctorDetails,
          patientDetails: user.patientDetails,
          addressDetails: user.addressDetails,
          lastLoginAt: user.lastLoginAt,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        });
      }
    }

    return result;
  }

  // Update user status (suspend, ban, activate, etc.)
  async updateUserStatus(
    userId: string,
    status: 'active' | 'pending' | 'suspended' | 'inactive' | 'banned',
  ): Promise<{ success: boolean; message: string }> {
    // Try with both original ID and cleaned ID (without type suffix)
    const cleanUserId = userId.replace(/-(hospital|doctor|patient|agency|insurer)$/i, '');
    const idsToTry = [userId, cleanUserId].filter((id, i, arr) => arr.indexOf(id) === i);

    // First try to find in master_user table
    for (const id of idsToTry) {
      const user = await this.adminUserRepository.findOne({
        where: { id },
      });

      if (user) {
        // Prevent reactivation of banned users
        if (user.status === AdminStatus.BANNED && status === 'active') {
          throw new BadRequestException('Cannot activate a banned user. Banned users cannot be reactivated.');
        }

        // Map status to AdminStatus enum
        const statusMap: Record<string, AdminStatus> = {
          active: AdminStatus.ACTIVE,
          pending: AdminStatus.PENDING,
          suspended: AdminStatus.SUSPENDED,
          inactive: AdminStatus.INACTIVE,
          banned: AdminStatus.BANNED,
        };

        user.status = statusMap[status] || AdminStatus.PENDING;
        await this.adminUserRepository.save(user);

        return {
          success: true,
          message: `User status updated to ${status}`,
        };
      }
    }

    // If not found in master_user, try providers table
    for (const id of idsToTry) {
      const [provider] = await this.patientPortalDb.query(
        'SELECT id, status FROM providers WHERE id = ?',
        [id],
      );

      if (provider) {
        // Prevent reactivation of banned providers
        if (provider.status === 'banned' && status === 'active') {
          throw new BadRequestException('Cannot activate a banned provider. Banned providers cannot be reactivated.');
        }

        await this.patientPortalDb.query(
          'UPDATE providers SET status = ? WHERE id = ?',
          [status, id],
        );

        return {
          success: true,
          message: `Provider status updated to ${status}`,
        };
      }
    }

    // If not found in providers, try users table (patients)
    for (const id of idsToTry) {
      const [patient] = await this.patientPortalDb.query(
        'SELECT id, status FROM users WHERE id = ?',
        [id],
      );

      if (patient) {
        // Prevent reactivation of banned patients
        if (patient.status === 'BANNED' && status === 'active') {
          throw new BadRequestException('Cannot activate a banned patient. Banned patients cannot be reactivated.');
        }

        // Map status to uppercase for users table
        const statusValue = status.toUpperCase();
        await this.patientPortalDb.query(
          'UPDATE users SET status = ? WHERE id = ?',
          [statusValue, id],
        );

        return {
          success: true,
          message: `Patient status updated to ${status}`,
        };
      }
    }

    // If not found in any table, throw error
    throw new NotFoundException('User not found');
  }

  // Delete user (ban = permanent removal)
  async deleteUser(userId: string): Promise<{ success: boolean; message: string }> {
    // Try with both original ID and cleaned ID (without type suffix)
    const cleanUserId = userId.replace(/-(hospital|doctor|patient|agency|insurer)$/i, '');
    const idsToTry = [userId, cleanUserId].filter((id, i, arr) => arr.indexOf(id) === i);

    // First try to find and delete from master_user table
    for (const id of idsToTry) {
      const user = await this.adminUserRepository.findOne({
        where: { id },
      });

      if (user) {
        await this.adminUserRepository.remove(user);
        return {
          success: true,
          message: 'User has been permanently deleted',
        };
      }
    }

    // If not found in master_user, try providers table
    for (const id of idsToTry) {
      const [provider] = await this.patientPortalDb.query(
        'SELECT id FROM providers WHERE id = ?',
        [id],
      );

      if (provider) {
        await this.patientPortalDb.query(
          'DELETE FROM providers WHERE id = ?',
          [id],
        );

        return {
          success: true,
          message: 'Provider has been permanently deleted',
        };
      }
    }

    // If not found in providers, try users table (patients)
    for (const id of idsToTry) {
      const [patient] = await this.patientPortalDb.query(
        'SELECT id FROM users WHERE id = ?',
        [id],
      );

      if (patient) {
        await this.patientPortalDb.query(
          'DELETE FROM users WHERE id = ?',
          [id],
        );

        return {
          success: true,
          message: 'Patient has been permanently deleted',
        };
      }
    }

    // If not found in any table, throw error
    throw new NotFoundException('User not found');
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
