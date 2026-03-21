import {
  Controller,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  Get,
  Param,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import {
  CheckEmailDto,
  SendAddAccessOtpDto,
  AddHospitalAccessDto,
  RegisterHospitalAdminDto,
} from './dto/add-hospital-access.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';

/**
 * Authentication Controller
 * Handles all authentication-related endpoints
 */
@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('check-email')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Check if email exists and get portal access info' })
  async checkEmail(@Body() checkEmailDto: CheckEmailDto) {
    return this.authService.checkEmail(checkEmailDto.email);
  }

  @Public()
  @Post('send-add-access-otp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send OTP for adding hospital access to existing user' })
  async sendAddAccessOtp(@Body() sendAddAccessOtpDto: SendAddAccessOtpDto) {
    return this.authService.sendAddAccessOtp(sendAddAccessOtpDto.email);
  }

  @Public()
  @Post('add-hospital-access')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Add hospital access to existing user after OTP verification' })
  async addHospitalAccess(@Body() addHospitalAccessDto: AddHospitalAccessDto) {
    return this.authService.addHospitalAccess(addHospitalAccessDto);
  }

  @Public()
  @Get('invite/validate/:token')
  @ApiOperation({ summary: 'Validate an invitation token' })
  @ApiResponse({ status: 200, description: 'Invitation is valid' })
  @ApiResponse({ status: 400, description: 'Invalid or expired invitation' })
  async validateInviteToken(@Param('token') token: string) {
    return this.authService.validateInviteToken(token);
  }

  @Public()
  @Post('register-hospital-admin')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Register a new hospital admin user' })
  async registerHospitalAdmin(@Body() registerHospitalAdminDto: RegisterHospitalAdminDto) {
    return this.authService.registerHospitalAdmin(registerHospitalAdminDto);
  }

  @Public()
  @Post('register')
  @ApiOperation({
    summary: 'Register new staff member',
    description: 'Admin-only endpoint to register new hospital staff',
  })
  @ApiResponse({
    status: 201,
    description: 'Staff member registered successfully',
  })
  @ApiResponse({
    status: 409,
    description: 'Email, phone, or employee ID already exists',
  })
  async register(@Body() registerDto: RegisterDto) {
    // If inviteToken is present, validate it and route based on invitation type
    if (registerDto.inviteToken) {
      const invitation = await this.authService.validateInviteToken(registerDto.inviteToken);
      const data = {
        firstName: registerDto.firstName,
        lastName: registerDto.lastName,
        email: registerDto.email,
        password: registerDto.password,
        hospitalName: registerDto.hospitalName,
        phone: registerDto.phone,
        specialization: registerDto.specialization,
        licenseNumber: registerDto.licenseNumber,
        inviteToken: registerDto.inviteToken,
      };

      // Route to the correct registration method based on invitation type
      switch (invitation.type) {
        case 'hospital':
          return this.authService.registerHospitalAdmin(data);
        case 'doctor':
          return this.authService.registerDoctor(data);
        case 'patient':
          return this.authService.registerPatient(data);
        default:
          return this.authService.registerHospitalAdmin(data);
      }
    }
    return this.authService.register(registerDto);
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Login with email and password',
    description: 'Authenticate staff member and receive JWT tokens',
  })
  @ApiResponse({
    status: 200,
    description: 'Login successful, returns access token and user data',
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid credentials or account locked',
  })
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Public()
  @Post('unified-login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Unified login across all portals',
    description: 'Authenticate against master_user and return all portal access flags',
  })
  async unifiedLogin(@Body() loginDto: LoginDto) {
    return this.authService.unifiedLogin(loginDto);
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Refresh access token',
    description: 'Get a new access token using refresh token',
  })
  @ApiResponse({
    status: 200,
    description: 'New access token generated',
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid or expired refresh token',
  })
  async refresh(@Body('refreshToken') refreshToken: string) {
    // Try unified refresh (master_user) first, fall back to local users table
    try {
      return await this.authService.unifiedRefresh(refreshToken);
    } catch {
      return this.authService.refreshToken(refreshToken);
    }
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Logout from account',
    description: 'Clear refresh token and invalidate session',
  })
  @ApiResponse({
    status: 200,
    description: 'Logged out successfully',
  })
  async logout(@CurrentUser('id') userId: string) {
    await this.authService.logout(userId);
    return { message: 'Logged out successfully' };
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('me')
  @ApiOperation({
    summary: 'Get current user profile',
    description: 'Retrieve authenticated user information with role and permissions',
  })
  @ApiResponse({
    status: 200,
    description: 'Current user profile',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async getProfile(@CurrentUser() user: any) {
    // If this is a hospital admin user, return the user data from JWT validation
    if (user.isHospitalAdmin) {
      return {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        hospitalId: user.hospitalId,
        hospitalName: user.hospitalName,
        hospitalEmail: user.hospitalEmail,
        roleId: user.roleId,
        roleName: user.roleName,
        department: user.department,
        designation: user.designation,
        permissions: user.permissions,
        status: user.status,
        type: user.type,
        isHospitalAdmin: true,
      };
    }
    // Regular staff user - fetch from database
    return this.authService.getMe(user.id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Change password',
    description: 'Change password for authenticated user (requires old password)',
  })
  @ApiResponse({
    status: 200,
    description: 'Password changed successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid old password or validation error',
  })
  async changePassword(
    @CurrentUser('id') userId: string,
    @Body() changePasswordDto: ChangePasswordDto,
  ) {
    return this.authService.changePassword(userId, changePasswordDto);
  }

  @Public()
  @Post('send-otp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Send login OTP',
    description: 'Request OTP for OTP-based login via email',
  })
  @ApiResponse({
    status: 200,
    description: 'OTP sent to email',
  })
  async sendLoginOtp(@Body('email') email: string) {
    return this.authService.sendLoginOtp(email);
  }

  @Public()
  @Post('verify-otp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Verify login OTP',
    description: 'Verify OTP and login',
  })
  @ApiResponse({
    status: 200,
    description: 'Login successful, returns access token and user data',
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid OTP or account locked',
  })
  async verifyLoginOtp(@Body('email') email: string, @Body('otp') otp: string) {
    return this.authService.verifyLoginOtp(email, otp);
  }

  @Public()
  @Post('reset-password/send-otp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Send password reset OTP',
    description: 'Request OTP for password reset via email',
  })
  @ApiResponse({
    status: 200,
    description: 'OTP sent to email (if account exists)',
  })
  async sendPasswordResetOtp(@Body() resetPasswordDto: ResetPasswordDto) {
    return this.authService.sendPasswordResetOtp(resetPasswordDto);
  }

  @Public()
  @Post('reset-password/verify')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Verify OTP and reset password',
    description: 'Reset password using OTP verification',
  })
  @ApiResponse({
    status: 200,
    description: 'Password reset successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid or expired OTP',
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid credentials or account locked',
  })
  async resetPassword(@Body() verifyOtpDto: VerifyOtpDto) {
    return this.authService.resetPassword(verifyOtpDto);
  }
}
