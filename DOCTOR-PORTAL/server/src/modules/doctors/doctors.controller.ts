import {
  Controller,
  Get,
  Patch,
  Post,
  Body,
  Param,
  UseGuards,
  UploadedFile,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';
import { DoctorsService } from './doctors.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentDoctor } from '../../common/decorators/current-doctor.decorator';
import { Doctor } from './entities/doctor.entity';
import { UpdateDoctorDto } from './dto/update-doctor.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { UpdatePreferencesDto } from './dto/update-preferences.dto';
import { ApiAvatarUpload } from '../storage/decorators/file-upload.decorator';

@ApiTags('Doctors')
@Controller('doctors')
export class DoctorsController {
  constructor(private readonly doctorsService: DoctorsService) {}

  /**
   * Get current doctor profile
   */
  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get current doctor profile',
    description: 'Retrieve the complete profile of the authenticated doctor',
  })
  @ApiResponse({
    status: 200,
    description: 'Doctor profile retrieved successfully',
    type: Doctor,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing token',
  })
  @ApiResponse({
    status: 404,
    description: 'Doctor not found',
  })
  async getCurrentDoctor(@CurrentDoctor('id') doctorId: string): Promise<Omit<Doctor, 'password' | 'refreshToken' | 'twoFactorSecret' | 'loginOtp' | 'bankDetails'>> {
    return await this.doctorsService.getCurrentDoctor(doctorId);
  }

  /**
   * Update current doctor profile
   */
  @Patch('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Update current doctor profile',
    description: 'Update profile information of the authenticated doctor',
  })
  @ApiResponse({
    status: 200,
    description: 'Profile updated successfully',
    type: Doctor,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Invalid data provided',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing token',
  })
  @ApiResponse({
    status: 404,
    description: 'Doctor not found',
  })
  async updateProfile(
    @CurrentDoctor('id') doctorId: string,
    @Body() updateDoctorDto: UpdateDoctorDto,
  ): Promise<Omit<Doctor, 'password' | 'refreshToken' | 'twoFactorSecret' | 'loginOtp' | 'bankDetails'>> {
    return await this.doctorsService.updateProfile(doctorId, updateDoctorDto);
  }

  /**
   * Change password
   */
  @Patch('me/password')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Change password',
    description: 'Change the password for the authenticated doctor. Requires current password verification.',
  })
  @ApiResponse({
    status: 200,
    description: 'Password changed successfully',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'Password changed successfully. Please log in again with your new password.',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Invalid password format or same as current password',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid current password or missing token',
  })
  @ApiResponse({
    status: 404,
    description: 'Doctor not found',
  })
  async changePassword(
    @CurrentDoctor('id') doctorId: string,
    @Body() updatePasswordDto: UpdatePasswordDto,
  ): Promise<{ message: string }> {
    return await this.doctorsService.changePassword(doctorId, updatePasswordDto);
  }

  /**
   * Upload profile avatar
   */
  @Post('me/avatar')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiAvatarUpload('avatar')
  @ApiOperation({
    summary: 'Upload profile avatar',
    description: 'Upload or update the profile avatar image for the authenticated doctor',
  })
  @ApiResponse({
    status: 201,
    description: 'Avatar uploaded successfully',
    type: Doctor,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Invalid file type or size exceeds limit',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing token',
  })
  @ApiResponse({
    status: 404,
    description: 'Doctor not found',
  })
  async uploadAvatar(
    @CurrentDoctor('id') doctorId: string,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<Omit<Doctor, 'password' | 'refreshToken' | 'twoFactorSecret' | 'loginOtp' | 'bankDetails'>> {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }
    return await this.doctorsService.uploadAvatar(doctorId, file);
  }

  /**
   * Get doctor statistics
   */
  @Get('me/stats')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get doctor statistics',
    description: 'Retrieve comprehensive statistics and metrics for the authenticated doctor',
  })
  @ApiResponse({
    status: 200,
    description: 'Statistics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        totalCases: { type: 'number', example: 150 },
        activeCases: { type: 'number', example: 25 },
        completedCases: { type: 'number', example: 120 },
        pendingProposals: { type: 'number', example: 5 },
        consultationsThisMonth: { type: 'number', example: 45 },
        totalAppointments: { type: 'number', example: 500 },
        completedAppointments: { type: 'number', example: 480 },
        averageRating: { type: 'number', example: 4.8 },
        totalReviews: { type: 'number', example: 87 },
        responseTimeAvg: { type: 'number', example: 2.5 },
        totalEarnings: { type: 'number', example: 75000.0 },
        successRate: { type: 'number', example: 95.5 },
        unreadMessages: { type: 'number', example: 3 },
        unreadNotifications: { type: 'number', example: 7 },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing token',
  })
  @ApiResponse({
    status: 404,
    description: 'Doctor not found',
  })
  async getDoctorStats(@CurrentDoctor('id') doctorId: string): Promise<any> {
    return await this.doctorsService.getDoctorStats(doctorId);
  }

  /**
   * Update notification preferences
   */
  @Patch('me/preferences')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Update notification preferences',
    description: 'Update notification settings and preferences for the authenticated doctor',
  })
  @ApiResponse({
    status: 200,
    description: 'Preferences updated successfully',
    type: Doctor,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Invalid preference data',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing token',
  })
  @ApiResponse({
    status: 404,
    description: 'Doctor not found',
  })
  async updatePreferences(
    @CurrentDoctor('id') doctorId: string,
    @Body() updatePreferencesDto: UpdatePreferencesDto,
  ): Promise<Omit<Doctor, 'password' | 'refreshToken' | 'twoFactorSecret' | 'loginOtp' | 'bankDetails'>> {
    return await this.doctorsService.updatePreferences(
      doctorId,
      updatePreferencesDto,
    );
  }

  /**
   * Get doctor by ID (public viewing)
   */
  @Get(':id')
  @ApiOperation({
    summary: 'Get doctor by ID',
    description: 'Retrieve public profile information of a doctor by their ID',
  })
  @ApiParam({
    name: 'id',
    description: 'Doctor ID (UUID)',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Doctor profile retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        firstName: { type: 'string' },
        lastName: { type: 'string' },
        email: { type: 'string' },
        avatar: { type: 'string' },
        specialization: { type: 'string' },
        subSpecializations: { type: 'array', items: { type: 'string' } },
        yearsOfExperience: { type: 'number' },
        bio: { type: 'string' },
        languages: { type: 'array', items: { type: 'string' } },
        certifications: { type: 'array', items: { type: 'string' } },
        awards: { type: 'array', items: { type: 'string' } },
        currentHospital: { type: 'string' },
        clinicName: { type: 'string' },
        clinicAddress: { type: 'string' },
        consultationType: { type: 'string' },
        consultationFee: { type: 'number' },
        consultationDuration: { type: 'number' },
        acceptsNewPatients: { type: 'boolean' },
        acceptsEmergency: { type: 'boolean' },
        acceptsInsurance: { type: 'boolean' },
        insuranceProviders: { type: 'array', items: { type: 'string' } },
        averageRating: { type: 'number' },
        totalReviews: { type: 'number' },
        totalCases: { type: 'number' },
        completedCases: { type: 'number' },
        linkedInUrl: { type: 'string' },
        websiteUrl: { type: 'string' },
        isOnline: { type: 'boolean' },
        isAvailableForConsultation: { type: 'boolean' },
        createdAt: { type: 'string' },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Doctor not found',
  })
  async getDoctorById(@Param('id') id: string): Promise<Partial<Doctor>> {
    return await this.doctorsService.getDoctorById(id);
  }
}
