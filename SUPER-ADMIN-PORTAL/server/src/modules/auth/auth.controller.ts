import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Query,
  Patch,
  Delete,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentAdmin } from '../../common/decorators/current-admin.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RegisterAdminDto } from './dto/register-admin.dto';
import { RegisterHospitalDto } from './dto/register-hospital.dto';
import { RegisterDoctorDto } from './dto/register-doctor.dto';
import { InviteHospitalDto } from './dto/invite-hospital.dto';
import { InviteDoctorDto } from './dto/invite-doctor.dto';
import { InviteAgencyDto } from './dto/invite-agency.dto';
import { InviteInsuranceDto } from './dto/invite-insurance.dto';
import { LoginDto } from './dto/login.dto';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { Enable2faDto } from './dto/enable-2fa.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Register new admin user (Super Admin only)' })
  @ApiResponse({ status: 201, description: 'Admin registered successfully' })
  @ApiResponse({ status: 409, description: 'Email already exists' })
  async register(@Body() registerDto: RegisterAdminDto) {
    return this.authService.register(registerDto);
  }

  @Public()
  @Post('register/hospital')
  @ApiOperation({ summary: 'Register new hospital' })
  @ApiResponse({ status: 201, description: 'Hospital registered successfully' })
  @ApiResponse({ status: 409, description: 'Email already exists' })
  async registerHospital(@Body() registerDto: RegisterHospitalDto) {
    return this.authService.registerHospital(registerDto);
  }

  @Public()
  @Post('register/doctor')
  @ApiOperation({ summary: 'Register new doctor' })
  @ApiResponse({ status: 201, description: 'Doctor registered successfully' })
  @ApiResponse({ status: 409, description: 'Email or license already exists' })
  async registerDoctor(@Body() registerDto: RegisterDoctorDto) {
    return this.authService.registerDoctor(registerDto);
  }

  // ─── Invitation Endpoints ────────────────────────────────────────────────────

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('invite/hospital')
  @ApiOperation({ summary: 'Send hospital invitation (Super Admin only)' })
  @ApiResponse({ status: 201, description: 'Invitation sent successfully' })
  @ApiResponse({ status: 409, description: 'Email already has hospital access' })
  async inviteHospital(
    @CurrentAdmin('id') adminId: string,
    @Body() inviteDto: InviteHospitalDto,
  ) {
    return this.authService.inviteHospital(inviteDto, adminId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('invite/doctor')
  @ApiOperation({ summary: 'Send doctor invitation (Super Admin only)' })
  @ApiResponse({ status: 201, description: 'Invitation sent successfully' })
  @ApiResponse({ status: 409, description: 'Email already has doctor access' })
  async inviteDoctor(
    @CurrentAdmin('id') adminId: string,
    @Body() inviteDto: InviteDoctorDto,
  ) {
    return this.authService.inviteDoctor(inviteDto, adminId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('invite/agency')
  @ApiOperation({ summary: 'Send agency invitation (Super Admin only)' })
  @ApiResponse({ status: 201, description: 'Invitation sent successfully' })
  @ApiResponse({ status: 409, description: 'Email already has agency access' })
  async inviteAgency(
    @CurrentAdmin('id') adminId: string,
    @Body() inviteDto: InviteAgencyDto,
  ) {
    return this.authService.inviteAgency(inviteDto, adminId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('invite/insurance')
  @ApiOperation({ summary: 'Send insurance invitation (Super Admin only)' })
  @ApiResponse({ status: 201, description: 'Invitation sent successfully' })
  @ApiResponse({ status: 409, description: 'Email already has insurance access' })
  async inviteInsurance(
    @CurrentAdmin('id') adminId: string,
    @Body() inviteDto: InviteInsuranceDto,
  ) {
    return this.authService.inviteInsurance(inviteDto, adminId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('invitations')
  @ApiOperation({ summary: 'Get all invitations with registration details' })
  @ApiResponse({ status: 200, description: 'List of invitations' })
  async getInvitations(@Query('type') type?: string) {
    return this.authService.getInvitations(type);
  }

  @Public()
  @Get('invite/validate/:token')
  @ApiOperation({ summary: 'Validate an invitation token' })
  @ApiResponse({ status: 200, description: 'Invitation is valid' })
  @ApiResponse({ status: 400, description: 'Invalid or expired invitation' })
  async validateInvite(@Param('token') token: string) {
    return this.authService.validateInviteToken(token);
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login to admin account' })
  @ApiResponse({ status: 200, description: 'Login successful' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Public()
  @Post('otp/send')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send OTP for login' })
  @ApiResponse({ status: 200, description: 'OTP sent successfully' })
  @ApiResponse({ status: 404, description: 'Admin user not found' })
  async sendOtp(@Body() sendOtpDto: SendOtpDto) {
    return this.authService.sendOtp(sendOtpDto.email);
  }

  @Public()
  @Post('otp/verify')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify OTP and login' })
  @ApiResponse({ status: 200, description: 'OTP verified, login successful' })
  @ApiResponse({ status: 401, description: 'Invalid or expired OTP' })
  async verifyOtp(@Body() verifyOtpDto: VerifyOtpDto) {
    return this.authService.verifyOtp(verifyOtpDto.email, verifyOtpDto.otp);
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiResponse({ status: 200, description: 'Token refreshed successfully' })
  @ApiResponse({ status: 401, description: 'Invalid refresh token' })
  async refreshToken(@Body() refreshTokenDto: RefreshTokenDto) {
    return this.authService.refreshToken(refreshTokenDto.refreshToken);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Logout from admin account' })
  @ApiResponse({ status: 200, description: 'Logout successful' })
  async logout(@CurrentAdmin('id') adminId: string) {
    await this.authService.logout(adminId);
    return { message: 'Logged out successfully' };
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('me')
  @ApiOperation({ summary: 'Get current admin profile' })
  @ApiResponse({ status: 200, description: 'Current admin profile' })
  async getMe(@CurrentAdmin('id') adminId: string) {
    return this.authService.getMe(adminId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('users')
  @ApiOperation({ summary: 'Get all registered users from master_user table' })
  @ApiResponse({ status: 200, description: 'List of all registered users' })
  async getAllUsers() {
    return this.authService.getAllUsers();
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Change password' })
  @ApiResponse({ status: 200, description: 'Password changed successfully' })
  @ApiResponse({ status: 401, description: 'Current password is incorrect' })
  async changePassword(
    @CurrentAdmin('id') adminId: string,
    @Body() changePasswordDto: ChangePasswordDto,
  ) {
    return this.authService.changePassword(adminId, changePasswordDto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('2fa/enable')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Initialize 2FA setup' })
  @ApiResponse({
    status: 200,
    description: '2FA secret and QR code generated',
  })
  async enable2FA(@CurrentAdmin('id') adminId: string) {
    return this.authService.enable2FA(adminId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('2fa/verify')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify and activate 2FA' })
  @ApiResponse({ status: 200, description: '2FA enabled successfully' })
  @ApiResponse({ status: 401, description: 'Invalid 2FA token' })
  async verify2FA(
    @CurrentAdmin('id') adminId: string,
    @Body() enable2faDto: Enable2faDto,
  ) {
    return this.authService.verify2FA(adminId, enable2faDto.token);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('2fa/disable')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Disable 2FA' })
  @ApiResponse({ status: 200, description: '2FA disabled successfully' })
  async disable2FA(@CurrentAdmin('id') adminId: string) {
    return this.authService.disable2FA(adminId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch('users/:userId/status')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update user status (suspend, ban, activate)' })
  @ApiResponse({ status: 200, description: 'User status updated successfully' })
  @ApiResponse({ status: 400, description: 'Cannot activate banned user' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async updateUserStatus(
    @Param('userId') userId: string,
    @Body('status') status: 'active' | 'pending' | 'suspended' | 'inactive' | 'banned',
  ) {
    return this.authService.updateUserStatus(userId, status);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete('users/:userId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete user (ban = permanent removal)' })
  @ApiResponse({ status: 200, description: 'User deleted successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async deleteUser(@Param('userId') userId: string) {
    return this.authService.deleteUser(userId);
  }
}
