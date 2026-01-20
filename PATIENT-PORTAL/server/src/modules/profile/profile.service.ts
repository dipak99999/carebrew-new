import { Injectable, NotFoundException, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';
import { User, UserAddress } from '../users/entities/user.entity';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateMedicalProfileDto } from './dto/update-medical-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';

// Helper function to get default address from addresses array
function getDefaultAddress(addresses: UserAddress[] | null): UserAddress | null {
  if (!addresses || addresses.length === 0) return null;
  return addresses.find(addr => addr.isDefault) || addresses[0];
}

@Injectable()
export class ProfileService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly configService: ConfigService,
  ) {}

  async getProfile(userId: string): Promise<any> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Calculate profile completion
    const profileCompletion = this.calculateProfileCompletion(user);

    // Calculate health score
    const healthScore = this.calculateHealthScore(user);

    // Get default address
    const defaultAddress = getDefaultAddress(user.addresses);

    // Format response
    return {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone || '',
      dateOfBirth: user.dateOfBirth,
      gender: user.gender || '',
      nationality: user.nationality || '',
      passportNumber: user.passportNumber || '',
      avatar: user.avatar,

      // Address as nested object (from default address)
      address: defaultAddress ? {
        street: defaultAddress.street || '',
        city: defaultAddress.city || '',
        state: defaultAddress.state || '',
        country: defaultAddress.country || '',
        zipCode: defaultAddress.zipCode || '',
      } : {
        street: '',
        city: '',
        state: '',
        country: '',
        zipCode: '',
      },

      // All addresses
      addresses: user.addresses || [],

      // Emergency contact as nested object
      emergencyContact: {
        name: user.emergencyContactName || '',
        relationship: user.emergencyContactRelation || '',
        phone: user.emergencyContactPhone || '',
      },

      // Medical Info
      bloodType: user.bloodType,
      height: user.height,
      weight: user.weight,
      bmi: user.bmi,
      age: user.age,
      allergies: user.allergies || [],
      chronicConditions: user.chronicConditions || [],
      currentMedications: user.currentMedications || [],
      pastSurgeries: user.pastSurgeries || [],

      // Verification status
      emailVerified: user.emailVerified,
      phoneVerified: user.phoneVerified,
      verified: user.emailVerified && user.phoneVerified,
      twoFactorEnabled: user.twoFactorEnabled,

      // Preferences
      preferredLanguage: user.preferredLanguage,
      timezone: user.timezone,
      emailNotifications: user.emailNotifications,
      smsNotifications: user.smsNotifications,
      pushNotifications: user.pushNotifications,

      // Stats
      profileCompletion,
      healthScore,
      memberSince: user.createdAt,
      lastLoginAt: user.lastLoginAt,
      status: user.status,

      // Achievements
      achievements: this.getUserAchievements(user),

      // Activity stats (mock data for now, will be from real data later)
      activityStats: {
        appointmentsCompleted: 0,
        documentsUploaded: 0,
        treatmentsActive: 0,
        messagesExchanged: 0,
      },
    };
  }

  /**
   * Get public profile (limited info, no auth required)
   */
  async getPublicProfile(userId: string): Promise<any> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('Profile not found');
    }

    // Get default address for city/country
    const defaultAddress = getDefaultAddress(user.addresses);

    // Return only publicly safe information
    return {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      avatar: user.avatar,
      verified: user.emailVerified && user.phoneVerified,
      memberSince: user.createdAt,

      // Basic medical info (only if user has filled it)
      bloodType: user.bloodType,
      age: user.age,
      gender: user.gender,

      // Location (city/country only, no specific address)
      city: defaultAddress?.city || '',
      country: defaultAddress?.country || '',

      // Emergency contact (for healthcare providers)
      emergencyContact: user.emergencyContactName ? {
        name: user.emergencyContactName,
        relationship: user.emergencyContactRelation,
        phone: user.emergencyContactPhone,
      } : null,

      // Allergies are critical for medical emergencies
      allergies: user.allergies || [],
      chronicConditions: user.chronicConditions || [],

      // Profile stats
      healthScore: this.calculateHealthScore(user),
      profileCompletion: this.calculateProfileCompletion(user),
    };
  }

  async updateProfile(userId: string, updateProfileDto: UpdateProfileDto): Promise<any> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Update fields (address fields are now managed through the addresses module)
    Object.assign(user, {
      firstName: updateProfileDto.firstName ?? user.firstName,
      lastName: updateProfileDto.lastName ?? user.lastName,
      phone: updateProfileDto.phone ?? user.phone,
      dateOfBirth: updateProfileDto.dateOfBirth ? new Date(updateProfileDto.dateOfBirth) : user.dateOfBirth,
      gender: updateProfileDto.gender ?? user.gender,
      nationality: updateProfileDto.nationality ?? user.nationality,
      passportNumber: updateProfileDto.passportNumber ?? user.passportNumber,
      emergencyContactName: updateProfileDto.emergencyContactName ?? user.emergencyContactName,
      emergencyContactPhone: updateProfileDto.emergencyContactPhone ?? user.emergencyContactPhone,
      emergencyContactRelation: updateProfileDto.emergencyContactRelation ?? user.emergencyContactRelation,
      preferredLanguage: updateProfileDto.preferredLanguage ?? user.preferredLanguage,
      timezone: updateProfileDto.timezone ?? user.timezone,
    });

    await this.userRepository.save(user);
    return this.getProfile(userId);
  }

  async getMedicalProfile(userId: string): Promise<any> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      bloodType: user.bloodType,
      height: user.height,
      weight: user.weight,
      bmi: user.bmi,
      allergies: user.allergies || [],
      chronicConditions: user.chronicConditions || [],
      currentMedications: user.currentMedications || [],
      pastSurgeries: user.pastSurgeries || [],
      familyMedicalHistory: user.familyMedicalHistory,
    };
  }

  async updateMedicalProfile(userId: string, updateMedicalProfileDto: UpdateMedicalProfileDto): Promise<any> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    Object.assign(user, {
      bloodType: updateMedicalProfileDto.bloodType ?? user.bloodType,
      height: updateMedicalProfileDto.height ?? user.height,
      weight: updateMedicalProfileDto.weight ?? user.weight,
      allergies: updateMedicalProfileDto.allergies ?? user.allergies,
      chronicConditions: updateMedicalProfileDto.chronicConditions ?? user.chronicConditions,
      currentMedications: updateMedicalProfileDto.currentMedications ?? user.currentMedications,
      pastSurgeries: updateMedicalProfileDto.pastSurgeries ?? user.pastSurgeries,
      familyMedicalHistory: updateMedicalProfileDto.familyMedicalHistory ?? user.familyMedicalHistory,
    });

    await this.userRepository.save(user);
    return this.getMedicalProfile(userId);
  }

  async changePassword(userId: string, changePasswordDto: ChangePasswordDto): Promise<{ message: string }> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Verify current password
    const isPasswordValid = await bcrypt.compare(changePasswordDto.currentPassword, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    // Hash new password
    const configRounds = this.configService.get('BCRYPT_ROUNDS');
    const rounds = configRounds ? parseInt(configRounds, 10) : 10;
    const hashedPassword = await bcrypt.hash(changePasswordDto.newPassword, rounds);

    user.password = hashedPassword;
    await this.userRepository.save(user);

    return { message: 'Password changed successfully' };
  }

  async getProfileCompletion(userId: string): Promise<{ completion: number; missingFields: string[] }> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const missingFields: string[] = [];
    let completedFields = 0;
    const totalFields = 12;

    // Check standard fields
    const standardFields = [
      { value: user.firstName, label: 'First Name' },
      { value: user.lastName, label: 'Last Name' },
      { value: user.email, label: 'Email' },
      { value: user.phone, label: 'Phone' },
      { value: user.dateOfBirth, label: 'Date of Birth' },
      { value: user.gender, label: 'Gender' },
      { value: user.nationality, label: 'Nationality' },
      { value: user.emergencyContactName, label: 'Emergency Contact Name' },
      { value: user.emergencyContactPhone, label: 'Emergency Contact Phone' },
      { value: user.bloodType, label: 'Blood Type' },
      { value: user.avatar, label: 'Profile Photo' },
    ];

    for (const { value, label } of standardFields) {
      if (value && value !== '') {
        completedFields++;
      } else {
        missingFields.push(label);
      }
    }

    // Check if user has at least one address
    if (user.addresses && user.addresses.length > 0) {
      completedFields++;
    } else {
      missingFields.push('Address');
    }

    const completion = Math.round((completedFields / totalFields) * 100);
    return { completion, missingFields };
  }

  private calculateProfileCompletion(user: User): number {
    const fields = [
      user.firstName,
      user.lastName,
      user.email,
      user.phone,
      user.dateOfBirth,
      user.gender,
      user.nationality,
      user.addresses && user.addresses.length > 0 ? 'has_address' : null,
      user.emergencyContactName,
      user.emergencyContactPhone,
      user.bloodType,
      user.avatar,
    ];

    const completedFields = fields.filter((field) => field && field !== '').length;
    return Math.round((completedFields / fields.length) * 100);
  }

  private calculateHealthScore(user: User): number {
    let score = 50; // Base score

    // Bonus for having medical info
    if (user.bloodType) score += 10;
    if (user.height && user.weight) {
      score += 10;
      // BMI consideration
      const bmi = user.bmi;
      if (bmi >= 18.5 && bmi <= 24.9) score += 10;
      else if (bmi >= 25 && bmi <= 29.9) score += 5;
    }

    // Penalty for chronic conditions
    if (user.chronicConditions && user.chronicConditions.length > 0) {
      score -= Math.min(user.chronicConditions.length * 5, 20);
    }

    // Bonus for having emergency contact
    if (user.emergencyContactName && user.emergencyContactPhone) score += 5;

    // Bonus for verification
    if (user.emailVerified) score += 5;
    if (user.phoneVerified) score += 5;

    return Math.max(0, Math.min(100, score));
  }

  private getUserAchievements(user: User): any[] {
    const achievements = [];

    // Profile completion achievements
    const completion = this.calculateProfileCompletion(user);
    if (completion >= 50) {
      achievements.push({
        id: 'profile_starter',
        name: 'Profile Starter',
        description: 'Completed 50% of your profile',
        icon: 'star',
        earnedAt: user.createdAt,
      });
    }
    if (completion >= 80) {
      achievements.push({
        id: 'profile_pro',
        name: 'Profile Pro',
        description: 'Completed 80% of your profile',
        icon: 'award',
        earnedAt: user.createdAt,
      });
    }
    if (completion === 100) {
      achievements.push({
        id: 'profile_master',
        name: 'Profile Master',
        description: 'Completed 100% of your profile',
        icon: 'trophy',
        earnedAt: user.createdAt,
      });
    }

    // Verification achievements
    if (user.emailVerified) {
      achievements.push({
        id: 'email_verified',
        name: 'Email Verified',
        description: 'Verified your email address',
        icon: 'mail-check',
        earnedAt: user.updatedAt,
      });
    }
    if (user.phoneVerified) {
      achievements.push({
        id: 'phone_verified',
        name: 'Phone Verified',
        description: 'Verified your phone number',
        icon: 'phone-check',
        earnedAt: user.updatedAt,
      });
    }

    // Security achievements
    if (user.twoFactorEnabled) {
      achievements.push({
        id: 'security_champion',
        name: 'Security Champion',
        description: 'Enabled two-factor authentication',
        icon: 'shield-check',
        earnedAt: user.updatedAt,
      });
    }

    // Early adopter
    const joinDate = new Date(user.createdAt);
    const earlyAdopterCutoff = new Date('2026-03-01');
    if (joinDate < earlyAdopterCutoff) {
      achievements.push({
        id: 'early_adopter',
        name: 'Early Adopter',
        description: 'Joined CareBrew+ early',
        icon: 'rocket',
        earnedAt: user.createdAt,
      });
    }

    return achievements;
  }

  async uploadAvatar(userId: string, avatarUrl: string): Promise<{ avatar: string }> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.avatar = avatarUrl;
    await this.userRepository.save(user);

    return { avatar: avatarUrl };
  }

  async deleteAvatar(userId: string): Promise<void> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.avatar = null;
    await this.userRepository.save(user);
  }

  async getActivityTimeline(userId: string): Promise<any[]> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Return mock timeline for now - will integrate with real data later
    return [
      {
        id: '1',
        type: 'account_created',
        title: 'Account Created',
        description: 'Welcome to CareBrew+!',
        timestamp: user.createdAt,
        icon: 'user-plus',
      },
      {
        id: '2',
        type: 'profile_updated',
        title: 'Profile Updated',
        description: 'You updated your profile information',
        timestamp: user.updatedAt,
        icon: 'edit',
      },
    ];
  }
}
