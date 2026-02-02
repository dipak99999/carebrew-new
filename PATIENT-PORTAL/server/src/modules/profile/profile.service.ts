import { Injectable, NotFoundException, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import * as mysql from 'mysql2/promise';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateMedicalProfileDto } from './dto/update-medical-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';

@Injectable()
export class ProfileService {
  constructor(
    private readonly configService: ConfigService,
  ) {}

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

  // Helper to parse JSON fields safely
  private parseJsonField(value: any): any[] {
    if (!value) return [];
    if (Array.isArray(value)) return value;
    if (typeof value === 'string') {
      try {
        return JSON.parse(value);
      } catch {
        return [];
      }
    }
    return [];
  }

  // Helper to calculate age from date of birth
  private calculateAge(dateOfBirth: string | Date | null): number | null {
    if (!dateOfBirth) return null;
    const dob = new Date(dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
      age--;
    }
    return age;
  }

  // Helper to calculate BMI
  private calculateBMI(height: number | null, weight: number | null): number | null {
    if (!height || !weight || height === 0) return null;
    // Height in cm, weight in kg
    const heightInMeters = height / 100;
    return Math.round((weight / (heightInMeters * heightInMeters)) * 10) / 10;
  }

  async getProfile(userId: string): Promise<any> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE id = ? AND type = ?',
        [userId, 'patient']
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new NotFoundException('User not found');
      }

      const user = users[0];

      // Calculate profile completion
      const profileCompletion = this.calculateProfileCompletion(user);

      // Calculate health score
      const healthScore = this.calculateHealthScore(user);

      // Parse JSON fields
      const allergies = this.parseJsonField(user.allergies);
      const chronicConditions = this.parseJsonField(user.chronicConditions);
      const currentMedications = this.parseJsonField(user.currentMedications);
      const pastSurgeries = this.parseJsonField(user.pastSurgeries);

      // Calculate age and BMI
      const age = this.calculateAge(user.dateOfBirth);
      const bmi = this.calculateBMI(user.height, user.weight);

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

        // Address (single address stored in master_user)
        address: {
          street: user.address || '',
          city: user.city || '',
          state: user.state || '',
          country: user.country || '',
          zipCode: user.pincode || '',
        },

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
        bmi: bmi,
        age: age,
        allergies: allergies,
        chronicConditions: chronicConditions,
        currentMedications: currentMedications,
        pastSurgeries: pastSurgeries,
        familyMedicalHistory: user.familyMedicalHistory,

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

        // Activity stats (mock data for now)
        activityStats: {
          appointmentsCompleted: 0,
          documentsUploaded: 0,
          treatmentsActive: 0,
          messagesExchanged: 0,
        },
      };
    } finally {
      await connection.end();
    }
  }

  async getPublicProfile(userId: string): Promise<any> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE id = ? AND type = ?',
        [userId, 'patient']
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new NotFoundException('Profile not found');
      }

      const user = users[0];
      const age = this.calculateAge(user.dateOfBirth);
      const allergies = this.parseJsonField(user.allergies);
      const chronicConditions = this.parseJsonField(user.chronicConditions);

      // Return only publicly safe information
      return {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        avatar: user.avatar,
        verified: user.emailVerified && user.phoneVerified,
        memberSince: user.createdAt,

        // Basic medical info
        bloodType: user.bloodType,
        age: age,
        gender: user.gender,

        // Location (city/country only)
        city: user.city || '',
        country: user.country || '',

        // Emergency contact (for healthcare providers)
        emergencyContact: user.emergencyContactName ? {
          name: user.emergencyContactName,
          relationship: user.emergencyContactRelation,
          phone: user.emergencyContactPhone,
        } : null,

        // Allergies are critical for medical emergencies
        allergies: allergies,
        chronicConditions: chronicConditions,

        // Profile stats
        healthScore: this.calculateHealthScore(user),
        profileCompletion: this.calculateProfileCompletion(user),
      };
    } finally {
      await connection.end();
    }
  }

  async updateProfile(userId: string, updateProfileDto: UpdateProfileDto): Promise<any> {
    const connection = await this.getSuperAdminConnection();

    try {
      // Check user exists
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE id = ? AND type = ?',
        [userId, 'patient']
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new NotFoundException('User not found');
      }

      // Build update query dynamically
      const updates: string[] = [];
      const values: any[] = [];

      const fieldsToUpdate = {
        firstName: updateProfileDto.firstName,
        lastName: updateProfileDto.lastName,
        phone: updateProfileDto.phone,
        dateOfBirth: updateProfileDto.dateOfBirth,
        gender: updateProfileDto.gender,
        nationality: updateProfileDto.nationality,
        passportNumber: updateProfileDto.passportNumber,
        emergencyContactName: updateProfileDto.emergencyContactName,
        emergencyContactPhone: updateProfileDto.emergencyContactPhone,
        emergencyContactRelation: updateProfileDto.emergencyContactRelation,
        preferredLanguage: updateProfileDto.preferredLanguage,
        timezone: updateProfileDto.timezone,
        address: updateProfileDto.address,
        city: updateProfileDto.city,
        state: updateProfileDto.state,
        country: updateProfileDto.country,
        pincode: updateProfileDto.pincode,
      };

      for (const [key, value] of Object.entries(fieldsToUpdate)) {
        if (value !== undefined) {
          updates.push(`${key} = ?`);
          values.push(value);
        }
      }

      if (updates.length > 0) {
        values.push(userId);
        await connection.execute(
          `UPDATE master_user SET ${updates.join(', ')} WHERE id = ?`,
          values
        );
      }

      return this.getProfile(userId);
    } finally {
      await connection.end();
    }
  }

  async getMedicalProfile(userId: string): Promise<any> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE id = ? AND type = ?',
        [userId, 'patient']
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new NotFoundException('User not found');
      }

      const user = users[0];
      const bmi = this.calculateBMI(user.height, user.weight);

      return {
        bloodType: user.bloodType,
        height: user.height,
        weight: user.weight,
        bmi: bmi,
        allergies: this.parseJsonField(user.allergies),
        chronicConditions: this.parseJsonField(user.chronicConditions),
        currentMedications: this.parseJsonField(user.currentMedications),
        pastSurgeries: this.parseJsonField(user.pastSurgeries),
        familyMedicalHistory: user.familyMedicalHistory,
      };
    } finally {
      await connection.end();
    }
  }

  async updateMedicalProfile(userId: string, updateMedicalProfileDto: UpdateMedicalProfileDto): Promise<any> {
    const connection = await this.getSuperAdminConnection();

    try {
      // Check user exists
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE id = ? AND type = ?',
        [userId, 'patient']
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new NotFoundException('User not found');
      }

      // Build update query dynamically
      const updates: string[] = [];
      const values: any[] = [];

      if (updateMedicalProfileDto.bloodType !== undefined) {
        updates.push('bloodType = ?');
        values.push(updateMedicalProfileDto.bloodType);
      }
      if (updateMedicalProfileDto.height !== undefined) {
        updates.push('height = ?');
        values.push(updateMedicalProfileDto.height);
      }
      if (updateMedicalProfileDto.weight !== undefined) {
        updates.push('weight = ?');
        values.push(updateMedicalProfileDto.weight);
      }
      if (updateMedicalProfileDto.allergies !== undefined) {
        updates.push('allergies = ?');
        values.push(JSON.stringify(updateMedicalProfileDto.allergies));
      }
      if (updateMedicalProfileDto.chronicConditions !== undefined) {
        updates.push('chronicConditions = ?');
        values.push(JSON.stringify(updateMedicalProfileDto.chronicConditions));
      }
      if (updateMedicalProfileDto.currentMedications !== undefined) {
        updates.push('currentMedications = ?');
        values.push(JSON.stringify(updateMedicalProfileDto.currentMedications));
      }
      if (updateMedicalProfileDto.pastSurgeries !== undefined) {
        updates.push('pastSurgeries = ?');
        values.push(JSON.stringify(updateMedicalProfileDto.pastSurgeries));
      }
      if (updateMedicalProfileDto.familyMedicalHistory !== undefined) {
        updates.push('familyMedicalHistory = ?');
        values.push(updateMedicalProfileDto.familyMedicalHistory);
      }

      if (updates.length > 0) {
        values.push(userId);
        await connection.execute(
          `UPDATE master_user SET ${updates.join(', ')} WHERE id = ?`,
          values
        );
      }

      return this.getMedicalProfile(userId);
    } finally {
      await connection.end();
    }
  }

  async changePassword(userId: string, changePasswordDto: ChangePasswordDto): Promise<{ message: string }> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE id = ? AND type = ?',
        [userId, 'patient']
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new NotFoundException('User not found');
      }

      const user = users[0];

      // Verify current password
      const isPasswordValid = await bcrypt.compare(changePasswordDto.currentPassword, user.password);
      if (!isPasswordValid) {
        throw new UnauthorizedException('Current password is incorrect');
      }

      // Hash new password
      const configRounds = this.configService.get('BCRYPT_ROUNDS');
      const rounds = configRounds ? parseInt(configRounds, 10) : 10;
      const hashedPassword = await bcrypt.hash(changePasswordDto.newPassword, rounds);

      await connection.execute(
        'UPDATE master_user SET password = ?, passwordChangedAt = NOW() WHERE id = ?',
        [hashedPassword, userId]
      );

      return { message: 'Password changed successfully' };
    } finally {
      await connection.end();
    }
  }

  async getProfileCompletion(userId: string): Promise<{ completion: number; missingFields: string[] }> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE id = ? AND type = ?',
        [userId, 'patient']
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new NotFoundException('User not found');
      }

      const user = users[0];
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
        { value: user.city || user.address, label: 'Address' },
      ];

      for (const { value, label } of standardFields) {
        if (value && value !== '') {
          completedFields++;
        } else {
          missingFields.push(label);
        }
      }

      const completion = Math.round((completedFields / totalFields) * 100);
      return { completion, missingFields };
    } finally {
      await connection.end();
    }
  }

  private calculateProfileCompletion(user: any): number {
    const fields = [
      user.firstName,
      user.lastName,
      user.email,
      user.phone,
      user.dateOfBirth,
      user.gender,
      user.nationality,
      user.city || user.address,
      user.emergencyContactName,
      user.emergencyContactPhone,
      user.bloodType,
      user.avatar,
    ];

    const completedFields = fields.filter((field) => field && field !== '').length;
    return Math.round((completedFields / fields.length) * 100);
  }

  private calculateHealthScore(user: any): number {
    let score = 50; // Base score

    // Bonus for having medical info
    if (user.bloodType) score += 10;
    if (user.height && user.weight) {
      score += 10;
      // BMI consideration
      const bmi = this.calculateBMI(user.height, user.weight);
      if (bmi && bmi >= 18.5 && bmi <= 24.9) score += 10;
      else if (bmi && bmi >= 25 && bmi <= 29.9) score += 5;
    }

    // Penalty for chronic conditions
    const chronicConditions = this.parseJsonField(user.chronicConditions);
    if (chronicConditions.length > 0) {
      score -= Math.min(chronicConditions.length * 5, 20);
    }

    // Bonus for having emergency contact
    if (user.emergencyContactName && user.emergencyContactPhone) score += 5;

    // Bonus for verification
    if (user.emailVerified) score += 5;
    if (user.phoneVerified) score += 5;

    return Math.max(0, Math.min(100, score));
  }

  private getUserAchievements(user: any): any[] {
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
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT id FROM master_user WHERE id = ? AND type = ?',
        [userId, 'patient']
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new NotFoundException('User not found');
      }

      await connection.execute(
        'UPDATE master_user SET avatar = ? WHERE id = ?',
        [avatarUrl, userId]
      );

      return { avatar: avatarUrl };
    } finally {
      await connection.end();
    }
  }

  async deleteAvatar(userId: string): Promise<void> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT id FROM master_user WHERE id = ? AND type = ?',
        [userId, 'patient']
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new NotFoundException('User not found');
      }

      await connection.execute(
        'UPDATE master_user SET avatar = NULL WHERE id = ?',
        [userId]
      );
    } finally {
      await connection.end();
    }
  }

  async getActivityTimeline(userId: string): Promise<any[]> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE id = ? AND type = ?',
        [userId, 'patient']
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new NotFoundException('User not found');
      }

      const user = users[0];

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
    } finally {
      await connection.end();
    }
  }
}
