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
import { authenticator } from 'otplib';
import * as qrcode from 'qrcode';
import { TeamMember, TeamMemberStatus } from '../team-members/entities/team-member.entity';
import { Agency, AgencyStatus, SubscriptionStatus, SubscriptionPlan } from '../settings/entities/agency.entity';
import { Role } from '../../common/enums/roles.enum';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { EmailService } from '../../common/services/email.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(TeamMember)
    private readonly teamMemberRepository: Repository<TeamMember>,
    @InjectRepository(Agency)
    private readonly agencyRepository: Repository<Agency>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly emailService: EmailService,
  ) {}

  async register(registerDto: RegisterDto): Promise<any> {
    const {
      agencyName,
      agencyEmail,
      agencyPhone,
      firstName,
      lastName,
      email,
      password,
      phone,
      inviteToken,
    } = registerDto;

    // Validate invitation token if provided
    if (inviteToken) {
      await this.validateInviteToken(inviteToken);
    }

    // Check if agency email exists
    const existingAgency = await this.agencyRepository.findOne({
      where: { email: agencyEmail },
    });

    if (existingAgency) {
      throw new ConflictException('Agency email already registered');
    }

    // Check if owner email exists
    const existingTeamMember = await this.teamMemberRepository.findOne({
      where: { email },
    });

    if (existingTeamMember) {
      throw new ConflictException('Owner email already registered');
    }

    // Hash password
    const hashedPassword = await this.hashPassword(password);

    // Create agency
    const agency = this.agencyRepository.create({
      name: agencyName,
      email: agencyEmail,
      phone: agencyPhone,
      subscriptionPlan: SubscriptionPlan.BASIC,
      subscriptionStatus: SubscriptionStatus.TRIAL,
      status: AgencyStatus.ACTIVE, // Auto-activate for development
      verified: true,
      verifiedAt: new Date(),
    });

    await this.agencyRepository.save(agency);

    // Create owner account
    const owner = this.teamMemberRepository.create({
      agencyId: agency.id,
      firstName,
      lastName,
      email,
      password: hashedPassword,
      phone: phone || null,
      role: Role.OWNER,
      status: TeamMemberStatus.ACTIVE,
      emailVerified: true,
    });

    await this.teamMemberRepository.save(owner);

    // Mark invitation as accepted if token was provided
    if (inviteToken) {
      await this.markInvitationAccepted(inviteToken);
    }

    // Send welcome email
    await this.emailService.sendWelcomeEmail(email, firstName);

    // Generate tokens for immediate login
    const tokens = await this.generateTokens(owner);

    return {
      message: 'Agency registered successfully!',
      agencyId: agency.id,
      userId: owner.id,
      ...tokens,
      user: {
        id: owner.id,
        email: owner.email,
        firstName: owner.firstName,
        lastName: owner.lastName,
        role: owner.role,
        agencyId: agency.id,
        agencyName: agency.name,
      },
    };
  }

  async login(loginDto: LoginDto): Promise<any> {
    const { email, password } = loginDto;

    const teamMember = await this.teamMemberRepository.findOne({
      where: { email },
      relations: ['agency'],
    });

    if (!teamMember) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if account is locked
    if (teamMember.lockedUntil && teamMember.lockedUntil > new Date()) {
      throw new UnauthorizedException('Account is temporarily locked');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, teamMember.password);

    if (!isPasswordValid) {
      // Increment login attempts
      teamMember.loginAttempts += 1;

      // Lock account after max attempts
      const maxAttempts = this.configService.get('MAX_LOGIN_ATTEMPTS') || 5;
      if (teamMember.loginAttempts >= maxAttempts) {
        const lockoutDuration = this.configService.get('LOCKOUT_DURATION') || 900; // 15 minutes
        teamMember.lockedUntil = new Date(Date.now() + lockoutDuration * 1000);
      }

      await this.teamMemberRepository.save(teamMember);
      throw new UnauthorizedException('Invalid credentials');
    }

    // Reset login attempts on successful login
    teamMember.loginAttempts = 0;
    teamMember.lockedUntil = null;
    teamMember.lastLoginAt = new Date();
    await this.teamMemberRepository.save(teamMember);

    // Check if 2FA is enabled
    if (teamMember.twoFactorEnabled) {
      return {
        requiresTwoFactor: true,
        userId: teamMember.id,
      };
    }

    // Generate tokens
    const tokens = await this.generateTokens(teamMember);

    return {
      ...tokens,
      user: {
        id: teamMember.id,
        email: teamMember.email,
        firstName: teamMember.firstName,
        lastName: teamMember.lastName,
        role: teamMember.role,
        agencyId: teamMember.agencyId,
        agencyName: teamMember.agency.name,
        avatar: teamMember.avatar,
      },
    };
  }

  async enable2FA(userId: string): Promise<any> {
    const teamMember = await this.teamMemberRepository.findOne({
      where: { id: userId },
    });

    if (!teamMember) {
      throw new BadRequestException('User not found');
    }

    if (teamMember.twoFactorEnabled) {
      throw new BadRequestException('2FA is already enabled');
    }

    // Generate secret
    const secret = authenticator.generateSecret();

    // Generate QR code
    const otpauthUrl = authenticator.keyuri(
      teamMember.email,
      'Agency Portal',
      secret,
    );
    const qrCodeDataUrl = await qrcode.toDataURL(otpauthUrl);

    // Save secret (not enabled yet until verified)
    teamMember.twoFactorSecret = secret;
    await this.teamMemberRepository.save(teamMember);

    return {
      secret,
      qrCode: qrCodeDataUrl,
    };
  }

  async verify2FA(userId: string, token: string): Promise<boolean> {
    const teamMember = await this.teamMemberRepository.findOne({
      where: { id: userId },
    });

    if (!teamMember || !teamMember.twoFactorSecret) {
      throw new BadRequestException('2FA not set up');
    }

    const isValid = authenticator.verify({
      token,
      secret: teamMember.twoFactorSecret,
    });

    if (!isValid) {
      throw new BadRequestException('Invalid 2FA code');
    }

    // Enable 2FA
    teamMember.twoFactorEnabled = true;
    await this.teamMemberRepository.save(teamMember);

    return true;
  }

  async disable2FA(userId: string): Promise<void> {
    const teamMember = await this.teamMemberRepository.findOne({
      where: { id: userId },
    });

    if (!teamMember) {
      throw new BadRequestException('User not found');
    }

    teamMember.twoFactorEnabled = false;
    teamMember.twoFactorSecret = null;
    await this.teamMemberRepository.save(teamMember);
  }

  async refreshToken(refreshToken: string): Promise<any> {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
      });

      const teamMember = await this.teamMemberRepository.findOne({
        where: { id: payload.sub },
        relations: ['agency'],
      });

      if (!teamMember || teamMember.refreshToken !== refreshToken) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      return this.generateTokens(teamMember);
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(userId: string): Promise<void> {
    await this.teamMemberRepository.update(userId, { refreshToken: null });
  }

  async getMe(userId: string): Promise<any> {
    const teamMember = await this.teamMemberRepository.findOne({
      where: { id: userId },
      relations: ['agency'],
    });

    if (!teamMember) {
      throw new UnauthorizedException('User not found');
    }

    return {
      id: teamMember.id,
      email: teamMember.email,
      firstName: teamMember.firstName,
      lastName: teamMember.lastName,
      role: teamMember.role,
      agencyId: teamMember.agencyId,
      agencyName: teamMember.agency.name,
      avatar: teamMember.avatar,
      phone: teamMember.phone,
      status: teamMember.status,
      emailVerified: teamMember.emailVerified,
      twoFactorEnabled: teamMember.twoFactorEnabled,
    };
  }

  private async generateTokens(teamMember: TeamMember): Promise<any> {
    const payload = {
      sub: teamMember.id,
      email: teamMember.email,
      agencyId: teamMember.agencyId,
      role: teamMember.role,
    };

    const accessToken = this.jwtService.sign(payload);

    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_REFRESH_SECRET'),
      expiresIn: this.configService.get('JWT_REFRESH_EXPIRATION'),
    });

    // Save refresh token
    teamMember.refreshToken = refreshToken;
    await this.teamMemberRepository.save(teamMember);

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
        `SELECT id, email, firstName, lastName, agencyName, type, status, expiresAt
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
        agencyName: invitation.agencyName,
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

  async sendLoginOtp(sendOtpDto: SendOtpDto): Promise<{ message: string }> {
    const { email } = sendOtpDto;

    const teamMember = await this.teamMemberRepository.findOne({
      where: { email },
    });

    if (!teamMember) {
      // Don't reveal that user doesn't exist for security
      return {
        message: 'If an account exists, OTP has been sent to your email',
      };
    }

    // Check if account is locked
    if (teamMember.lockedUntil && teamMember.lockedUntil > new Date()) {
      throw new UnauthorizedException('Account is temporarily locked');
    }

    // Generate OTP
    const otp = this.generateOtp();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Save OTP to user
    teamMember.loginOtp = otp;
    teamMember.loginOtpExpiresAt = otpExpiry;
    await this.teamMemberRepository.save(teamMember);

    // Send OTP via email
    const userName = teamMember.firstName || undefined;
    await this.emailService.sendOtpEmail(email, otp, userName);

    // In development, also return the OTP for testing
    const smtpConfigured =
      this.configService.get('SMTP_USER') &&
      this.configService.get('SMTP_PASSWORD');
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

    const teamMember = await this.teamMemberRepository.findOne({
      where: { email },
      relations: ['agency'],
    });

    if (!teamMember) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if account is locked
    if (teamMember.lockedUntil && teamMember.lockedUntil > new Date()) {
      throw new UnauthorizedException('Account is temporarily locked');
    }

    // Check if OTP exists and is not expired
    if (!teamMember.loginOtp || !teamMember.loginOtpExpiresAt) {
      throw new BadRequestException(
        'No OTP requested. Please request a new OTP.',
      );
    }

    if (teamMember.loginOtpExpiresAt < new Date()) {
      // Clear expired OTP
      teamMember.loginOtp = null;
      teamMember.loginOtpExpiresAt = null;
      await this.teamMemberRepository.save(teamMember);
      throw new BadRequestException('OTP has expired. Please request a new one.');
    }

    // Verify OTP
    if (teamMember.loginOtp !== otp) {
      // Increment login attempts
      teamMember.loginAttempts += 1;

      // Lock account after max attempts
      const maxAttempts = this.configService.get('MAX_LOGIN_ATTEMPTS') || 5;
      if (teamMember.loginAttempts >= maxAttempts) {
        const lockoutDuration = this.configService.get('LOCKOUT_DURATION') || 900;
        teamMember.lockedUntil = new Date(Date.now() + lockoutDuration * 1000);
      }

      await this.teamMemberRepository.save(teamMember);
      throw new UnauthorizedException('Invalid OTP');
    }

    // OTP is valid - clear it and login
    teamMember.loginOtp = null;
    teamMember.loginOtpExpiresAt = null;
    teamMember.loginAttempts = 0;
    teamMember.lockedUntil = null;
    teamMember.lastLoginAt = new Date();
    await this.teamMemberRepository.save(teamMember);

    // Generate tokens
    const tokens = await this.generateTokens(teamMember);

    return {
      ...tokens,
      user: {
        id: teamMember.id,
        email: teamMember.email,
        firstName: teamMember.firstName,
        lastName: teamMember.lastName,
        role: teamMember.role,
        agencyId: teamMember.agencyId,
        agencyName: teamMember.agency.name,
        avatar: teamMember.avatar,
      },
    };
  }
}
