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
import { Repository, DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { User, UserStatus } from '../users/entities/user.entity';
import { Role } from '../roles/entities/role.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { EmailService } from '../../common/services/email.service';
import * as mysql from 'mysql2/promise';

interface HospitalDetails {
  hospital: {
    name: string;
    email: string;
    phone: string;
    type?: string;
    registrationNumber?: string;
    taxId?: string;
    accreditation?: string;
    accreditationNumber?: string;
    yearEstablished?: string;
    website?: string;
  };
  infrastructure?: {
    totalBeds?: number;
    icuBeds?: number;
    operationTheaters?: number;
  };
  staff?: {
    doctors?: number;
    nurses?: number;
  };
  services?: {
    emergency?: boolean;
    emergency24x7?: boolean;
    ambulance?: boolean;
    bloodBank?: boolean;
    pharmacy?: boolean;
    diagnostics?: boolean;
  };
  specialties?: string[];
  registeredAt: string;
}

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
    private readonly emailService: EmailService,
  ) {}

  /**
   * Get Super Admin database connection
   */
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
   * Send OTP for adding hospital access to existing user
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

      // Check if already has hospital access
      if (user.hasHospitalAccess === 1 || user.hasHospitalAccess === true) {
        throw new ConflictException('You already have hospital access. Please login instead.');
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

      console.log(`Add Hospital Access OTP for ${email}: ${otp}`);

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
   * Add hospital access to existing user after OTP verification
   */
  async addHospitalAccess(data: {
    email: string;
    otp?: string;
    hospitalName: string;
    hospitalEmail: string;
    hospitalPhone: string;
    hospitalType?: string;
    registrationNumber?: string;
    taxId?: string;
    accreditation?: string;
    accreditationNumber?: string;
    yearEstablished?: string;
    websiteUrl?: string;
    totalBeds?: number;
    icuBeds?: number;
    operationTheaters?: number;
    numberOfDoctors?: number;
    numberOfNurses?: number;
    hasEmergency?: boolean;
    emergencyOpen24x7?: boolean;
    hasAmbulance?: boolean;
    hasBloodBank?: boolean;
    hasPharmacy?: boolean;
    hasDiagnostics?: boolean;
    specialties?: string[];
  }): Promise<any> {
    if (!data.otp) {
      throw new BadRequestException('OTP is required');
    }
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

      // Check if already has hospital access
      if (user.hasHospitalAccess === 1 || user.hasHospitalAccess === true) {
        throw new ConflictException('You already have hospital access');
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

      // Build hospital details JSON
      const hospitalDetails: HospitalDetails = {
        hospital: {
          name: data.hospitalName,
          email: data.hospitalEmail,
          phone: data.hospitalPhone,
          type: data.hospitalType,
          registrationNumber: data.registrationNumber,
          taxId: data.taxId,
          accreditation: data.accreditation,
          accreditationNumber: data.accreditationNumber,
          yearEstablished: data.yearEstablished,
          website: data.websiteUrl,
        },
        infrastructure: {
          totalBeds: data.totalBeds,
          icuBeds: data.icuBeds,
          operationTheaters: data.operationTheaters,
        },
        staff: {
          doctors: data.numberOfDoctors,
          nurses: data.numberOfNurses,
        },
        services: {
          emergency: data.hasEmergency,
          emergency24x7: data.emergencyOpen24x7,
          ambulance: data.hasAmbulance,
          bloodBank: data.hasBloodBank,
          pharmacy: data.hasPharmacy,
          diagnostics: data.hasDiagnostics,
        },
        specialties: data.specialties,
        registeredAt: new Date().toISOString(),
      };

      // Parse existing types and add 'hospital'
      let currentTypes: string[] = [];
      if (user.types) {
        currentTypes = typeof user.types === 'string'
          ? JSON.parse(user.types)
          : user.types;
      }
      if (!currentTypes.includes('hospital')) {
        currentTypes.push('hospital');
      }

      // Update user with hospital access
      await connection.execute(
        `UPDATE master_user SET
          hasHospitalAccess = 1,
          hospitalDetails = ?,
          types = ?,
          loginOtp = NULL,
          loginOtpExpiresAt = NULL,
          updatedAt = NOW()
        WHERE id = ?`,
        [JSON.stringify(hospitalDetails), JSON.stringify(currentTypes), user.id],
      );

      console.log(`[Hospital] Added hospital access to existing user: ${data.email}, types: ${JSON.stringify(currentTypes)}`);

      // Generate JWT tokens
      const payload: JwtPayload = {
        sub: user.id,
        email: user.email,
        roleId: 'hospital_admin',
        roleName: 'Hospital Admin',
        permissions: ['all'],
        hospitalId: user.id,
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
        expiresIn: this.configService.get('JWT_EXPIRATION') || '8h',
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          hospitalId: user.id,
          hospitalName: data.hospitalName,
          hospitalEmail: data.hospitalEmail,
          roleId: 'hospital_admin',
          roleName: 'Hospital Admin',
          permissions: ['all'],
          isHospitalAdmin: true,
        },
        message: 'Hospital access added successfully',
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
        // Mark as expired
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
        hospitalName: invitation.hospitalName,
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
   * Register a new hospital admin user
   */
  async registerHospitalAdmin(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
    dateOfBirth?: string;
    gender?: string;
    address?: string;
    city?: string;
    state?: string;
    country?: string;
    pincode?: string;
    hospitalName?: string;
    hospitalEmail?: string;
    hospitalPhone?: string;
    specialization?: string;
    licenseNumber?: string;
    hospitalType?: string;
    registrationNumber?: string;
    taxId?: string;
    accreditation?: string;
    accreditationNumber?: string;
    yearEstablished?: string;
    websiteUrl?: string;
    totalBeds?: number;
    icuBeds?: number;
    operationTheaters?: number;
    numberOfDoctors?: number;
    numberOfNurses?: number;
    hasEmergency?: boolean;
    emergencyOpen24x7?: boolean;
    hasAmbulance?: boolean;
    hasBloodBank?: boolean;
    hasPharmacy?: boolean;
    hasDiagnostics?: boolean;
    specialties?: string[];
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
        'SELECT id, hasHospitalAccess, types FROM master_user WHERE email = ?',
        [data.email],
      );

      const existing = existingUsers as any[];

      // Build hospital details JSON
      const hospitalDetails: HospitalDetails = {
        hospital: {
          name: data.hospitalName,
          email: data.hospitalEmail,
          phone: data.hospitalPhone,
          type: data.hospitalType,
          registrationNumber: data.registrationNumber,
          taxId: data.taxId,
          accreditation: data.accreditation,
          accreditationNumber: data.accreditationNumber,
          yearEstablished: data.yearEstablished,
          website: data.websiteUrl,
        },
        infrastructure: {
          totalBeds: data.totalBeds,
          icuBeds: data.icuBeds,
          operationTheaters: data.operationTheaters,
        },
        staff: {
          doctors: data.numberOfDoctors,
          nurses: data.numberOfNurses,
        },
        services: {
          emergency: data.hasEmergency,
          emergency24x7: data.emergencyOpen24x7,
          ambulance: data.hasAmbulance,
          bloodBank: data.hasBloodBank,
          pharmacy: data.hasPharmacy,
          diagnostics: data.hasDiagnostics,
        },
        specialties: data.specialties,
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
        // User exists - check if already has hospital access
        if (existing[0].hasHospitalAccess === 1 || existing[0].hasHospitalAccess === true) {
          throw new ConflictException('Email is already registered as a hospital admin. Please login instead.');
        }

        // User exists but doesn't have hospital access - UPDATE existing user
        userId = existing[0].id;

        // Parse existing types and add 'hospital'
        let currentTypes: string[] = [];
        if (existing[0].types) {
          currentTypes = typeof existing[0].types === 'string'
            ? JSON.parse(existing[0].types)
            : existing[0].types;
        }
        if (!currentTypes.includes('hospital')) {
          currentTypes.push('hospital');
        }

        // Update existing user with hospital access
        await connection.execute(
          `UPDATE master_user SET
            hasHospitalAccess = 1,
            hospitalDetails = ?,
            types = ?,
            updatedAt = NOW()
          WHERE id = ?`,
          [JSON.stringify(hospitalDetails), JSON.stringify(currentTypes), userId],
        );

        console.log(`[Hospital Register] Added hospital access to existing user: ${data.email}`);
      } else {
        // New user - INSERT
        const hashedPassword = await this.hashPassword(data.password);
        userId = uuidv4();

        const types = ['hospital'];

        await connection.execute(
          `INSERT INTO master_user (
            id, email, password, firstName, lastName, phone,
            dateOfBirth, gender,
            addressDetails,
            hasHospitalAccess, hospitalDetails, types,
            status, createdAt, updatedAt
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, 'active', NOW(), NOW())`,
          [
            userId,
            data.email,
            hashedPassword,
            data.firstName,
            data.lastName,
            data.phone || null,
            data.dateOfBirth || null,
            data.gender || null,
            JSON.stringify(addressDetails),
            JSON.stringify(hospitalDetails),
            JSON.stringify(types),
          ],
        );

        console.log(`[Hospital Register] New hospital admin registered: ${data.email}`);
      }

      // Generate JWT tokens
      const payload: JwtPayload = {
        sub: userId,
        email: data.email,
        roleId: 'hospital_admin',
        roleName: 'Hospital Admin',
        permissions: ['all'],
        hospitalId: userId,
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
        expiresIn: this.configService.get('JWT_EXPIRATION') || '8h',
        user: {
          id: userId,
          email: data.email,
          firstName: data.firstName,
          lastName: data.lastName,
          hospitalId: userId,
          hospitalName: data.hospitalName,
          hospitalEmail: data.hospitalEmail,
          roleId: 'hospital_admin',
          roleName: 'Hospital Admin',
          permissions: ['all'],
          isHospitalAdmin: true,
        },
        message: 'Hospital admin registered successfully',
      };
    } finally {
      await connection.end();
    }
  }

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
   * First checks staff users, then hospital admin users in Super Admin database
   */
  async login(loginDto: LoginDto): Promise<any> {
    const { email, password } = loginDto;

    // First, try to find user in Hospital Admin database (staff users)
    const user = await this.userRepository.findOne({
      where: { email },
      relations: ['role', 'role.rolePermissions', 'role.rolePermissions.permission'],
    });

    // If user not found in staff database, try hospital admin in Super Admin database
    if (!user) {
      return this.loginHospitalAdmin(email, password);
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
   * Unified login — authenticates against master_user without portal filter.
   * Returns all access flags so the unified frontend knows which portals to show.
   */
  async unifiedLogin(loginDto: LoginDto): Promise<any> {
    const { email, password } = loginDto;
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE email = ?',
        [email],
      );
      const users = rows as any[];

      if (!users || users.length === 0) {
        throw new UnauthorizedException('Invalid credentials');
      }

      const user = users[0];

      // Check lock
      if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
        const remaining = Math.ceil((new Date(user.lockedUntil).getTime() - Date.now()) / 60000);
        throw new UnauthorizedException(`Account locked. Try again in ${remaining} minute(s)`);
      }

      // Check status
      if (user.status !== 'active') {
        throw new UnauthorizedException('Account is not active. Contact administrator.');
      }

      // Verify password
      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) {
        const attempts = (user.loginAttempts || 0) + 1;
        const max = parseInt(this.configService.get('MAX_LOGIN_ATTEMPTS') || '5');
        let locked: Date | null = null;
        if (attempts >= max) {
          locked = new Date(Date.now() + parseInt(this.configService.get('LOCKOUT_DURATION') || '900') * 1000);
        }
        await connection.execute('UPDATE master_user SET loginAttempts = ?, lockedUntil = ? WHERE id = ?', [attempts, locked, user.id]);
        throw new UnauthorizedException('Invalid credentials');
      }

      // Success — reset attempts
      await connection.execute('UPDATE master_user SET loginAttempts = 0, lockedUntil = NULL, lastLoginAt = ? WHERE id = ?', [new Date(), user.id]);

      // Build JWT payload
      const payload: JwtPayload = {
        sub: user.id,
        email: user.email,
        roleId: 'unified',
        roleName: 'Unified User',
        permissions: ['all'],
        hospitalId: user.hasHospitalAccess ? user.id : undefined,
      };

      const accessToken = this.jwtService.sign(payload);
      const refreshToken = this.jwtService.sign(payload, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
        expiresIn: this.configService.get('JWT_REFRESH_EXPIRATION') || '7d',
      });

      await connection.execute('UPDATE master_user SET refreshToken = ? WHERE id = ?', [refreshToken, user.id]);

      // Parse JSON details safely
      let hospitalDetails: any = {};
      let doctorDetails: any = {};
      let types: string[] = [];
      try { if (user.hospitalDetails) hospitalDetails = typeof user.hospitalDetails === 'string' ? JSON.parse(user.hospitalDetails) : user.hospitalDetails; } catch {}
      try { if (user.doctorDetails) doctorDetails = typeof user.doctorDetails === 'string' ? JSON.parse(user.doctorDetails) : user.doctorDetails; } catch {}
      try { if (user.types) types = typeof user.types === 'string' ? JSON.parse(user.types) : user.types; } catch {}

      // Build available portals list
      const availablePortals: string[] = [];
      if (user.hasDoctorAccess) availablePortals.push('doctor');
      if (user.hasHospitalAccess) { availablePortals.push('hospital-admin'); availablePortals.push('hospital-mgmt'); }
      if (user.hasPatientAccess) availablePortals.push('patient');

      return {
        accessToken,
        refreshToken,
        expiresIn: this.configService.get('JWT_EXPIRATION') || '8h',
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone,
          avatar: user.avatar,
          types,
          status: user.status,
          hasDoctorAccess: !!user.hasDoctorAccess,
          hasHospitalAccess: !!user.hasHospitalAccess,
          hasPatientAccess: !!user.hasPatientAccess,
          availablePortals,
          hospitalName: user.hospitalName || hospitalDetails?.hospital?.name,
          hospitalEmail: user.hospitalEmail || hospitalDetails?.hospital?.email,
          hospitalId: user.hasHospitalAccess ? user.id : undefined,
          isHospitalAdmin: !!user.hasHospitalAccess,
          specialization: doctorDetails?.specialization,
          licenseNumber: doctorDetails?.licenseNumber,
          doctorId: user.hasDoctorAccess ? user.id : undefined,
          roleId: 'unified',
          roleName: 'Unified User',
          permissions: ['all'],
        },
      };
    } finally {
      await connection.end();
    }
  }

  /**
   * Register a doctor user via invitation
   */
  async registerDoctor(data: any): Promise<any> {
    if (data.inviteToken) {
      await this.validateInviteToken(data.inviteToken);
    }

    const connection = await this.getSuperAdminConnection();
    try {
      const [existing] = await connection.execute(
        'SELECT id, hasDoctorAccess, types FROM master_user WHERE email = ?',
        [data.email],
      );
      const users = existing as any[];

      if (users && users.length > 0) {
        if (users[0].hasDoctorAccess === 1 || users[0].hasDoctorAccess === true) {
          throw new ConflictException('Email is already registered as a doctor. Please login instead.');
        }

        // Add doctor access to existing user
        const userId = users[0].id;
        let currentTypes: string[] = [];
        try { currentTypes = typeof users[0].types === 'string' ? JSON.parse(users[0].types) : (users[0].types || []); } catch {}
        if (!currentTypes.includes('doctor')) currentTypes.push('doctor');

        await connection.execute(
          `UPDATE master_user SET hasDoctorAccess = 1, types = ?, updatedAt = NOW() WHERE id = ?`,
          [JSON.stringify(currentTypes), userId],
        );

        if (data.inviteToken) {
          await this.markInvitationAccepted(data.inviteToken);
        }

        return { message: 'Doctor access added to existing account', userId };
      }

      // New user
      const hashedPassword = await this.hashPassword(data.password);
      const userId = require('crypto').randomUUID();
      await connection.execute(
        `INSERT INTO master_user (id, email, password, firstName, lastName, phone, hasDoctorAccess, types, status, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, 1, ?, 'active', NOW(), NOW())`,
        [userId, data.email, hashedPassword, data.firstName, data.lastName, data.phone || null, JSON.stringify(['doctor'])],
      );

      if (data.inviteToken) {
        await this.markInvitationAccepted(data.inviteToken);
      }

      // Auto-login
      const payload: JwtPayload = { sub: userId, email: data.email, roleId: 'unified', roleName: 'Unified User', permissions: ['all'] };
      const accessToken = this.jwtService.sign(payload);
      const refreshToken = this.jwtService.sign(payload, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
        expiresIn: this.configService.get('JWT_REFRESH_EXPIRATION') || '7d',
      });
      await connection.execute('UPDATE master_user SET refreshToken = ? WHERE id = ?', [refreshToken, userId]);

      return {
        accessToken, refreshToken,
        expiresIn: this.configService.get('JWT_EXPIRATION') || '8h',
        user: {
          id: userId, email: data.email, firstName: data.firstName, lastName: data.lastName,
          hasDoctorAccess: true, hasHospitalAccess: false, hasPatientAccess: false,
          availablePortals: ['doctor'], types: ['doctor'], status: 'active',
          roleId: 'unified', roleName: 'Unified User', permissions: ['all'],
        },
      };
    } finally {
      await connection.end();
    }
  }

  /**
   * Register a patient user via invitation
   */
  async registerPatient(data: any): Promise<any> {
    if (data.inviteToken) {
      await this.validateInviteToken(data.inviteToken);
    }

    const connection = await this.getSuperAdminConnection();
    try {
      const [existing] = await connection.execute(
        'SELECT id, hasPatientAccess, types FROM master_user WHERE email = ?',
        [data.email],
      );
      const users = existing as any[];

      if (users && users.length > 0) {
        if (users[0].hasPatientAccess === 1 || users[0].hasPatientAccess === true) {
          throw new ConflictException('Email is already registered as a patient. Please login instead.');
        }

        const userId = users[0].id;
        let currentTypes: string[] = [];
        try { currentTypes = typeof users[0].types === 'string' ? JSON.parse(users[0].types) : (users[0].types || []); } catch {}
        if (!currentTypes.includes('patient')) currentTypes.push('patient');

        await connection.execute(
          `UPDATE master_user SET hasPatientAccess = 1, types = ?, updatedAt = NOW() WHERE id = ?`,
          [JSON.stringify(currentTypes), userId],
        );

        if (data.inviteToken) {
          await this.markInvitationAccepted(data.inviteToken);
        }

        return { message: 'Patient access added to existing account', userId };
      }

      // New user
      const hashedPassword = await this.hashPassword(data.password);
      const userId = require('crypto').randomUUID();
      await connection.execute(
        `INSERT INTO master_user (id, email, password, firstName, lastName, phone, hasPatientAccess, types, status, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, 1, ?, 'active', NOW(), NOW())`,
        [userId, data.email, hashedPassword, data.firstName, data.lastName, data.phone || null, JSON.stringify(['patient'])],
      );

      if (data.inviteToken) {
        await this.markInvitationAccepted(data.inviteToken);
      }

      const payload: JwtPayload = { sub: userId, email: data.email, roleId: 'unified', roleName: 'Unified User', permissions: ['all'] };
      const accessToken = this.jwtService.sign(payload);
      const refreshToken = this.jwtService.sign(payload, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
        expiresIn: this.configService.get('JWT_REFRESH_EXPIRATION') || '7d',
      });
      await connection.execute('UPDATE master_user SET refreshToken = ? WHERE id = ?', [refreshToken, userId]);

      return {
        accessToken, refreshToken,
        expiresIn: this.configService.get('JWT_EXPIRATION') || '8h',
        user: {
          id: userId, email: data.email, firstName: data.firstName, lastName: data.lastName,
          hasDoctorAccess: false, hasHospitalAccess: false, hasPatientAccess: true,
          availablePortals: ['patient'], types: ['patient'], status: 'active',
          roleId: 'unified', roleName: 'Unified User', permissions: ['all'],
        },
      };
    } finally {
      await connection.end();
    }
  }

  /**
   * Refresh token using master_user table (for unified login sessions)
   */
  async unifiedRefresh(refreshToken: string): Promise<any> {
    const payload = this.jwtService.verify(refreshToken, {
      secret: this.configService.get('JWT_REFRESH_SECRET'),
    });

    const connection = await this.getSuperAdminConnection();
    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE id = ? AND refreshToken = ?',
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

      const newPayload: JwtPayload = {
        sub: user.id, email: user.email, roleId: 'unified',
        roleName: 'Unified User', permissions: ['all'],
        hospitalId: user.hasHospitalAccess ? user.id : undefined,
      };
      const accessToken = this.jwtService.sign(newPayload);
      const newRefreshToken = this.jwtService.sign(newPayload, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
        expiresIn: this.configService.get('JWT_REFRESH_EXPIRATION') || '7d',
      });
      await connection.execute('UPDATE master_user SET refreshToken = ? WHERE id = ?', [newRefreshToken, user.id]);

      let types: string[] = [];
      try { if (user.types) types = typeof user.types === 'string' ? JSON.parse(user.types) : user.types; } catch {}
      const availablePortals: string[] = [];
      if (user.hasDoctorAccess) availablePortals.push('doctor');
      if (user.hasHospitalAccess) { availablePortals.push('hospital-admin'); availablePortals.push('hospital-mgmt'); }
      if (user.hasPatientAccess) availablePortals.push('patient');

      return {
        accessToken, refreshToken: newRefreshToken,
        expiresIn: this.configService.get('JWT_EXPIRATION') || '8h',
        user: {
          id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName,
          phone: user.phone, avatar: user.avatar, types, status: user.status,
          hasDoctorAccess: !!user.hasDoctorAccess, hasHospitalAccess: !!user.hasHospitalAccess,
          hasPatientAccess: !!user.hasPatientAccess, availablePortals,
          hospitalName: user.hospitalName, hospitalId: user.hasHospitalAccess ? user.id : undefined,
          isHospitalAdmin: !!user.hasHospitalAccess, doctorId: user.hasDoctorAccess ? user.id : undefined,
          roleId: 'unified', roleName: 'Unified User', permissions: ['all'],
        },
      };
    } finally {
      await connection.end();
    }
  }

  /**
   * Login hospital admin user with password
   * Checks Super Admin database for hospital users
   */
  private async loginHospitalAdmin(email: string, password: string): Promise<any> {
    const connection = await this.getSuperAdminConnection();

    try {
      // Find hospital user by email
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE email = ? AND hasHospitalAccess = 1',
        [email]
      );

      const users = rows as any[];

      if (!users || users.length === 0) {
        await connection.end();
        throw new UnauthorizedException('Invalid credentials');
      }

      const user = users[0];

      // Check if account is locked
      if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
        const remainingTime = Math.ceil(
          (new Date(user.lockedUntil).getTime() - Date.now()) / 60000,
        );
        await connection.end();
        throw new UnauthorizedException(
          `Account is temporarily locked. Try again in ${remainingTime} minute(s)`,
        );
      }

      // Check if user is active
      if (user.status !== 'active') {
        await connection.end();
        throw new UnauthorizedException(
          'Account is not active. Please contact administrator.',
        );
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, user.password);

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
          [newAttempts, lockedUntil, user.id]
        );
        await connection.end();
        throw new UnauthorizedException('Invalid credentials');
      }

      // Password is valid - reset login attempts and update last login
      await connection.execute(
        'UPDATE master_user SET loginAttempts = 0, lockedUntil = NULL, lastLoginAt = ? WHERE id = ?',
        [new Date(), user.id]
      );

      await connection.end();

      // Generate tokens for hospital user
      const payload: JwtPayload = {
        sub: user.id,
        email: user.email,
        roleId: user.role || 'admin',
        roleName: 'Hospital Admin',
        permissions: ['all'],
        hospitalId: user.id,
      };

      const accessToken = this.jwtService.sign(payload);
      const refreshToken = this.jwtService.sign(payload, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
        expiresIn: this.configService.get('JWT_REFRESH_EXPIRATION') || '7d',
      });

      return {
        accessToken,
        refreshToken,
        expiresIn: this.configService.get('JWT_EXPIRATION') || '8h',
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          hospitalName: user.hospitalName,
          hospitalEmail: user.hospitalEmail,
          hospitalId: user.id,
          type: user.type,
          roleId: 'hospital_admin',
          roleName: 'Hospital Admin',
          permissions: ['all'],
          status: user.status,
          isHospitalAdmin: true,
        },
      };
    } catch (error) {
      try {
        await connection.end();
      } catch {}
      throw error;
    }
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

    const connection = await mysql.createConnection({
      host: this.configService.get('DB_HOST') || 'localhost',
      port: parseInt(this.configService.get('DB_PORT') || '3306'),
      user: this.configService.get('DB_USERNAME') || 'root',
      password: this.configService.get('DB_PASSWORD'),
      database: 'carebrew_super_admin',
    });

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE email = ? AND hasHospitalAccess = 1',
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
  async resetPassword(verifyOtpDto: VerifyOtpDto): Promise<any> {
    const { email, otp, newPassword } = verifyOtpDto;

    const connection = await mysql.createConnection({
      host: this.configService.get('DB_HOST') || 'localhost',
      port: parseInt(this.configService.get('DB_PORT') || '3306'),
      user: this.configService.get('DB_USERNAME') || 'root',
      password: this.configService.get('DB_PASSWORD'),
      database: 'carebrew_super_admin',
    });

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE email = ? AND hasHospitalAccess = 1',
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

  /**
   * Send OTP for login - checks Super Admin database for hospital users
   */
  async sendLoginOtp(email: string): Promise<any> {
    // Connect to Super Admin database to find hospital user
    const connection = await mysql.createConnection({
      host: this.configService.get('DB_HOST') || 'localhost',
      port: parseInt(this.configService.get('DB_PORT') || '3306'),
      user: this.configService.get('DB_USERNAME') || 'root',
      password: this.configService.get('DB_PASSWORD'),
      database: 'carebrew_super_admin',
    });

    try {
      // Find hospital user by email
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE email = ? AND hasHospitalAccess = 1',
        [email]
      );

      const users = rows as any[];

      if (!users || users.length === 0) {
        await connection.end();
        throw new BadRequestException('This account does not exist. Please register first.');
      }

      const user = users[0];

      // Check if account is locked
      if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
        const remainingTime = Math.ceil(
          (new Date(user.lockedUntil).getTime() - Date.now()) / 60000,
        );
        await connection.end();
        throw new UnauthorizedException(
          `Account is temporarily locked. Try again in ${remainingTime} minute(s)`,
        );
      }

      // Check if user is active
      if (user.status !== 'active') {
        await connection.end();
        throw new UnauthorizedException(
          'Account is not active. Please contact administrator.',
        );
      }

      // Generate 6-digit OTP
      const otp = this.generateOtp();
      const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      // Save OTP to user in Super Admin database
      await connection.execute(
        'UPDATE master_user SET loginOtp = ?, loginOtpExpiresAt = ? WHERE id = ?',
        [otp, otpExpiry, user.id]
      );

      await connection.end();

      // Send OTP via email service
      const userName = user.firstName ? `${user.firstName} ${user.lastName}` : undefined;
      await this.emailService.sendOtpEmail(email, otp, userName);

      return {
        message: 'OTP sent to your email',
      };
    } catch (error) {
      await connection.end();
      throw error;
    }
  }

  /**
   * Verify OTP and login - checks Super Admin database for hospital users
   */
  async verifyLoginOtp(email: string, otp: string): Promise<any> {
    // Connect to Super Admin database to find hospital user
    const connection = await mysql.createConnection({
      host: this.configService.get('DB_HOST') || 'localhost',
      port: parseInt(this.configService.get('DB_PORT') || '3306'),
      user: this.configService.get('DB_USERNAME') || 'root',
      password: this.configService.get('DB_PASSWORD'),
      database: 'carebrew_super_admin',
    });

    try {
      // Find hospital user by email
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE email = ? AND hasHospitalAccess = 1',
        [email]
      );

      const users = rows as any[];

      if (!users || users.length === 0) {
        await connection.end();
        throw new UnauthorizedException('Invalid credentials');
      }

      const user = users[0];

      // Check if account is locked
      if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
        const remainingTime = Math.ceil(
          (new Date(user.lockedUntil).getTime() - Date.now()) / 60000,
        );
        await connection.end();
        throw new UnauthorizedException(
          `Account is temporarily locked. Try again in ${remainingTime} minute(s)`,
        );
      }

      // Check if user is active
      if (user.status !== 'active') {
        await connection.end();
        throw new UnauthorizedException(
          'Account is not active. Please contact administrator.',
        );
      }

      // Check if OTP exists and is not expired
      if (!user.loginOtp || !user.loginOtpExpiresAt) {
        await connection.end();
        throw new BadRequestException(
          'No OTP requested. Please request a new OTP.',
        );
      }

      if (new Date(user.loginOtpExpiresAt) < new Date()) {
        // Clear expired OTP
        await connection.execute(
          'UPDATE master_user SET loginOtp = NULL, loginOtpExpiresAt = NULL WHERE id = ?',
          [user.id]
        );
        await connection.end();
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
          [newAttempts, lockedUntil, user.id]
        );
        await connection.end();
        throw new UnauthorizedException('Invalid OTP');
      }

      // OTP is valid - clear OTP and update login info
      await connection.execute(
        'UPDATE master_user SET loginOtp = NULL, loginOtpExpiresAt = NULL, loginAttempts = 0, lockedUntil = NULL, lastLoginAt = ? WHERE id = ?',
        [new Date(), user.id]
      );

      await connection.end();

      // Generate tokens for hospital user
      const payload: JwtPayload = {
        sub: user.id,
        email: user.email,
        roleId: user.role || 'admin',
        roleName: 'Hospital Admin',
        permissions: ['all'],
        hospitalId: user.id,
      };

      const accessToken = this.jwtService.sign(payload);
      const refreshToken = this.jwtService.sign(payload, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
        expiresIn: this.configService.get('JWT_REFRESH_EXPIRATION') || '7d',
      });

      return {
        accessToken,
        refreshToken,
        expiresIn: this.configService.get('JWT_EXPIRATION') || '8h',
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          hospitalName: user.hospitalName,
          hospitalEmail: user.hospitalEmail,
          type: user.type,
          role: 'Hospital Admin',
          permissions: ['all'],
          status: user.status,
        },
      };
    } catch (error) {
      try {
        await connection.end();
      } catch {}
      throw error;
    }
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
