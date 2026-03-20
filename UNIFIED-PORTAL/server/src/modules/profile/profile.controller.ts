import {
  Controller,
  Get,
  Patch,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { ProfileService } from './profile.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateMedicalProfileDto } from './dto/update-medical-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';

@ApiTags('Profile')
@Controller('profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  // PUBLIC ENDPOINT - No auth required
  @Get('share/:id')
  @ApiOperation({ summary: 'Get public profile by ID (no auth required)' })
  async getPublicProfile(@Param('id') userId: string) {
    return this.profileService.getPublicProfile(userId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get()
  @ApiOperation({ summary: 'Get user profile' })
  async getProfile(@CurrentUser('id') userId: string) {
    return this.profileService.getProfile(userId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch()
  @ApiOperation({ summary: 'Update user profile' })
  async updateProfile(
    @CurrentUser('id') userId: string,
    @Body() updateProfileDto: UpdateProfileDto,
  ) {
    return this.profileService.updateProfile(userId, updateProfileDto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('medical')
  @ApiOperation({ summary: 'Get medical profile' })
  async getMedicalProfile(@CurrentUser('id') userId: string) {
    return this.profileService.getMedicalProfile(userId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch('medical')
  @ApiOperation({ summary: 'Update medical profile' })
  async updateMedicalProfile(
    @CurrentUser('id') userId: string,
    @Body() updateMedicalProfileDto: UpdateMedicalProfileDto,
  ) {
    return this.profileService.updateMedicalProfile(userId, updateMedicalProfileDto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('change-password')
  @ApiOperation({ summary: 'Change password' })
  async changePassword(
    @CurrentUser('id') userId: string,
    @Body() changePasswordDto: ChangePasswordDto,
  ) {
    return this.profileService.changePassword(userId, changePasswordDto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('completion')
  @ApiOperation({ summary: 'Get profile completion status' })
  async getProfileCompletion(@CurrentUser('id') userId: string) {
    return this.profileService.getProfileCompletion(userId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('avatar')
  @ApiOperation({ summary: 'Upload profile avatar' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        avatar: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('avatar'))
  async uploadAvatar(
    @CurrentUser('id') userId: string,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }), // 5MB
          new FileTypeValidator({ fileType: /^image\/(jpeg|png|gif|webp)$/ }),
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    // For now, we'll use base64 encoding. In production, use cloud storage
    const base64Image = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
    return this.profileService.uploadAvatar(userId, base64Image);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete('avatar')
  @ApiOperation({ summary: 'Delete profile avatar' })
  async deleteAvatar(@CurrentUser('id') userId: string) {
    await this.profileService.deleteAvatar(userId);
    return { message: 'Avatar deleted successfully' };
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('timeline')
  @ApiOperation({ summary: 'Get activity timeline' })
  async getActivityTimeline(@CurrentUser('id') userId: string) {
    return this.profileService.getActivityTimeline(userId);
  }
}
