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
        'SELECT * FROM master_user WHERE id = ? AND hasPatientAccess = 1',
        [userId]
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new NotFoundException('User not found');
      }

      const user = users[0];

      // Parse addressDetails JSON
      const addressDetails = typeof user.addressDetails === 'string'
        ? JSON.parse(user.addressDetails)
        : user.addressDetails || {};

      // Parse patientDetails JSON
      const patientDetails = typeof user.patientDetails === 'string'
        ? JSON.parse(user.patientDetails)
        : user.patientDetails || {};

      // Calculate profile completion
      const profileCompletion = this.calculateProfileCompletion(user, addressDetails, patientDetails);

      // Calculate health score
      const healthScore = this.calculateHealthScore(user, patientDetails);

      // Get medical data from patientDetails JSON
      const allergies = patientDetails?.medicalProfile?.allergies || [];
      const chronicConditions = patientDetails?.medicalProfile?.chronicConditions || [];
      const currentMedications = patientDetails?.medicalProfile?.currentMedications || [];
      const pastSurgeries = patientDetails?.medicalProfile?.pastSurgeries || [];
      const bloodType = patientDetails?.medicalProfile?.bloodType || user.bloodType;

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
        passportNumber: patientDetails?.passportNumber || '',
        avatar: user.avatar,

        // Address from addressDetails JSON
        address: {
          street: addressDetails.address || '',
          city: addressDetails.city || '',
          state: addressDetails.state || '',
          country: addressDetails.country || '',
          zipCode: addressDetails.pincode || '',
        },

        // Emergency contact from patientDetails JSON
        emergencyContact: {
          name: patientDetails?.emergencyContact?.name || '',
          relationship: patientDetails?.emergencyContact?.relation || '',
          phone: patientDetails?.emergencyContact?.phone || '',
        },

        // Medical Info from patientDetails JSON
        bloodType: bloodType,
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
        preferredLanguage: patientDetails?.preferences?.language || user.preferredLanguage,
        timezone: patientDetails?.preferences?.timezone || user.timezone,
        emailNotifications: patientDetails?.preferences?.notifications?.email ?? user.emailNotifications,
        smsNotifications: patientDetails?.preferences?.notifications?.sms ?? user.smsNotifications,
        pushNotifications: patientDetails?.preferences?.notifications?.push ?? user.pushNotifications,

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
        'SELECT * FROM master_user WHERE id = ? AND hasPatientAccess = 1',
        [userId]
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new NotFoundException('Profile not found');
      }

      const user = users[0];

      // Parse JSON fields
      const addressDetails = typeof user.addressDetails === 'string'
        ? JSON.parse(user.addressDetails)
        : user.addressDetails || {};
      const patientDetails = typeof user.patientDetails === 'string'
        ? JSON.parse(user.patientDetails)
        : user.patientDetails || {};

      const age = this.calculateAge(user.dateOfBirth);
      const allergies = patientDetails?.medicalProfile?.allergies || [];
      const chronicConditions = patientDetails?.medicalProfile?.chronicConditions || [];

      // Return only publicly safe information
      return {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        avatar: user.avatar,
        verified: user.emailVerified && user.phoneVerified,
        memberSince: user.createdAt,

        // Basic medical info
        bloodType: patientDetails?.medicalProfile?.bloodType || user.bloodType,
        age: age,
        gender: user.gender,

        // Location (city/country only)
        city: addressDetails.city || '',
        country: addressDetails.country || '',

        // Emergency contact (for healthcare providers)
        emergencyContact: patientDetails?.emergencyContact?.name ? {
          name: patientDetails.emergencyContact.name,
          relationship: patientDetails.emergencyContact.relation,
          phone: patientDetails.emergencyContact.phone,
        } : null,

        // Allergies are critical for medical emergencies
        allergies: allergies,
        chronicConditions: chronicConditions,

        // Profile stats
        healthScore: this.calculateHealthScore(user, patientDetails),
        profileCompletion: this.calculateProfileCompletion(user, addressDetails, patientDetails),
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
        'SELECT * FROM master_user WHERE id = ? AND hasPatientAccess = 1',
        [userId]
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new NotFoundException('User not found');
      }

      const user = users[0];

      // Parse existing JSON fields
      const existingAddressDetails = typeof user.addressDetails === 'string'
        ? JSON.parse(user.addressDetails)
        : user.addressDetails || {};
      const existingPatientDetails = typeof user.patientDetails === 'string'
        ? JSON.parse(user.patientDetails)
        : user.patientDetails || {};

      // Build update query dynamically
      const updates: string[] = [];
      const values: any[] = [];

      // Simple fields to update directly
      const simpleFields = {
        firstName: updateProfileDto.firstName,
        lastName: updateProfileDto.lastName,
        phone: updateProfileDto.phone,
        dateOfBirth: updateProfileDto.dateOfBirth,
        gender: updateProfileDto.gender,
        nationality: updateProfileDto.nationality,
      };

      for (const [key, value] of Object.entries(simpleFields)) {
        if (value !== undefined) {
          updates.push(`${key} = ?`);
          values.push(value);
        }
      }

      // Update addressDetails JSON if any address fields provided
      if (updateProfileDto.address !== undefined || updateProfileDto.city !== undefined ||
          updateProfileDto.state !== undefined || updateProfileDto.country !== undefined ||
          updateProfileDto.pincode !== undefined) {
        const newAddressDetails = {
          ...existingAddressDetails,
          address: updateProfileDto.address ?? existingAddressDetails.address,
          city: updateProfileDto.city ?? existingAddressDetails.city,
          state: updateProfileDto.state ?? existingAddressDetails.state,
          country: updateProfileDto.country ?? existingAddressDetails.country,
          pincode: updateProfileDto.pincode ?? existingAddressDetails.pincode,
        };
        updates.push('addressDetails = ?');
        values.push(JSON.stringify(newAddressDetails));
      }

      // Update patientDetails JSON if any patient fields provided
      if (updateProfileDto.passportNumber !== undefined ||
          updateProfileDto.emergencyContactName !== undefined ||
          updateProfileDto.emergencyContactPhone !== undefined ||
          updateProfileDto.emergencyContactRelation !== undefined ||
          updateProfileDto.preferredLanguage !== undefined ||
          updateProfileDto.timezone !== undefined) {
        const newPatientDetails = {
          ...existingPatientDetails,
          passportNumber: updateProfileDto.passportNumber ?? existingPatientDetails.passportNumber,
          emergencyContact: {
            ...existingPatientDetails.emergencyContact,
            name: updateProfileDto.emergencyContactName ?? existingPatientDetails?.emergencyContact?.name,
            phone: updateProfileDto.emergencyContactPhone ?? existingPatientDetails?.emergencyContact?.phone,
            relation: updateProfileDto.emergencyContactRelation ?? existingPatientDetails?.emergencyContact?.relation,
          },
          preferences: {
            ...existingPatientDetails.preferences,
            language: updateProfileDto.preferredLanguage ?? existingPatientDetails?.preferences?.language,
            timezone: updateProfileDto.timezone ?? existingPatientDetails?.preferences?.timezone,
          },
        };
        updates.push('patientDetails = ?');
        values.push(JSON.stringify(newPatientDetails));
      }

      if (updates.length > 0) {
        updates.push('updatedAt = NOW()');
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
        'SELECT * FROM master_user WHERE id = ? AND hasPatientAccess = 1',
        [userId]
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new NotFoundException('User not found');
      }

      const user = users[0];
      const bmi = this.calculateBMI(user.height, user.weight);

      // Parse patientDetails JSON
      const patientDetails = typeof user.patientDetails === 'string'
        ? JSON.parse(user.patientDetails)
        : user.patientDetails || {};

      return {
        bloodType: patientDetails?.medicalProfile?.bloodType || user.bloodType,
        height: user.height,
        weight: user.weight,
        bmi: bmi,
        allergies: patientDetails?.medicalProfile?.allergies || [],
        chronicConditions: patientDetails?.medicalProfile?.chronicConditions || [],
        currentMedications: patientDetails?.medicalProfile?.currentMedications || [],
        pastSurgeries: patientDetails?.medicalProfile?.pastSurgeries || [],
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
        'SELECT * FROM master_user WHERE id = ? AND hasPatientAccess = 1',
        [userId]
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new NotFoundException('User not found');
      }

      const user = users[0];

      // Parse existing patientDetails
      const existingPatientDetails = typeof user.patientDetails === 'string'
        ? JSON.parse(user.patientDetails)
        : user.patientDetails || {};

      // Build update query dynamically
      const updates: string[] = [];
      const values: any[] = [];

      // Height and weight are stored directly on user
      if (updateMedicalProfileDto.height !== undefined) {
        updates.push('height = ?');
        values.push(updateMedicalProfileDto.height);
      }
      if (updateMedicalProfileDto.weight !== undefined) {
        updates.push('weight = ?');
        values.push(updateMedicalProfileDto.weight);
      }
      if (updateMedicalProfileDto.familyMedicalHistory !== undefined) {
        updates.push('familyMedicalHistory = ?');
        values.push(updateMedicalProfileDto.familyMedicalHistory);
      }

      // Update patientDetails JSON for medical profile fields
      const newMedicalProfile = {
        ...existingPatientDetails.medicalProfile,
        bloodType: updateMedicalProfileDto.bloodType ?? existingPatientDetails?.medicalProfile?.bloodType,
        allergies: updateMedicalProfileDto.allergies ?? existingPatientDetails?.medicalProfile?.allergies,
        chronicConditions: updateMedicalProfileDto.chronicConditions ?? existingPatientDetails?.medicalProfile?.chronicConditions,
        currentMedications: updateMedicalProfileDto.currentMedications ?? existingPatientDetails?.medicalProfile?.currentMedications,
        pastSurgeries: updateMedicalProfileDto.pastSurgeries ?? existingPatientDetails?.medicalProfile?.pastSurgeries,
      };

      const newPatientDetails = {
        ...existingPatientDetails,
        medicalProfile: newMedicalProfile,
      };

      updates.push('patientDetails = ?');
      values.push(JSON.stringify(newPatientDetails));
      updates.push('updatedAt = NOW()');

      values.push(userId);
      await connection.execute(
        `UPDATE master_user SET ${updates.join(', ')} WHERE id = ?`,
        values
      );

      return this.getMedicalProfile(userId);
    } finally {
      await connection.end();
    }
  }

  async changePassword(userId: string, changePasswordDto: ChangePasswordDto): Promise<{ message: string }> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE id = ? AND hasPatientAccess = 1',
        [userId]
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
        'SELECT * FROM master_user WHERE id = ? AND hasPatientAccess = 1',
        [userId]
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new NotFoundException('User not found');
      }

      const user = users[0];

      // Parse JSON fields
      const addressDetails = typeof user.addressDetails === 'string'
        ? JSON.parse(user.addressDetails)
        : user.addressDetails || {};
      const patientDetails = typeof user.patientDetails === 'string'
        ? JSON.parse(user.patientDetails)
        : user.patientDetails || {};

      const missingFields: string[] = [];
      let completedFields = 0;
      const totalFields = 12;

      // Check standard fields (using JSON columns where applicable)
      const standardFields = [
        { value: user.firstName, label: 'First Name' },
        { value: user.lastName, label: 'Last Name' },
        { value: user.email, label: 'Email' },
        { value: user.phone, label: 'Phone' },
        { value: user.dateOfBirth, label: 'Date of Birth' },
        { value: user.gender, label: 'Gender' },
        { value: user.nationality, label: 'Nationality' },
        { value: patientDetails?.emergencyContact?.name, label: 'Emergency Contact Name' },
        { value: patientDetails?.emergencyContact?.phone, label: 'Emergency Contact Phone' },
        { value: patientDetails?.medicalProfile?.bloodType || user.bloodType, label: 'Blood Type' },
        { value: user.avatar, label: 'Profile Photo' },
        { value: addressDetails?.city || addressDetails?.address, label: 'Address' },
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

  private calculateProfileCompletion(user: any, addressDetails?: any, patientDetails?: any): number {
    const fields = [
      user.firstName,
      user.lastName,
      user.email,
      user.phone,
      user.dateOfBirth,
      user.gender,
      user.nationality,
      addressDetails?.city || addressDetails?.address,
      patientDetails?.emergencyContact?.name,
      patientDetails?.emergencyContact?.phone,
      patientDetails?.medicalProfile?.bloodType || user.bloodType,
      user.avatar,
    ];

    const completedFields = fields.filter((field) => field && field !== '').length;
    return Math.round((completedFields / fields.length) * 100);
  }

  private calculateHealthScore(user: any, patientDetails?: any): number {
    let score = 50; // Base score

    // Bonus for having medical info
    const bloodType = patientDetails?.medicalProfile?.bloodType || user.bloodType;
    if (bloodType) score += 10;
    if (user.height && user.weight) {
      score += 10;
      // BMI consideration
      const bmi = this.calculateBMI(user.height, user.weight);
      if (bmi && bmi >= 18.5 && bmi <= 24.9) score += 10;
      else if (bmi && bmi >= 25 && bmi <= 29.9) score += 5;
    }

    // Penalty for chronic conditions
    const chronicConditions = patientDetails?.medicalProfile?.chronicConditions || [];
    if (chronicConditions.length > 0) {
      score -= Math.min(chronicConditions.length * 5, 20);
    }

    // Bonus for having emergency contact
    const emergencyName = patientDetails?.emergencyContact?.name;
    const emergencyPhone = patientDetails?.emergencyContact?.phone;
    if (emergencyName && emergencyPhone) score += 5;

    // Bonus for verification
    if (user.emailVerified) score += 5;
    if (user.phoneVerified) score += 5;

    return Math.max(0, Math.min(100, score));
  }

  private getUserAchievements(user: any): any[] {
    const achievements = [];

    // Profile completion achievements (using basic data for achievements)
    const completion = this.calculateProfileCompletion(user, {}, {});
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
        'SELECT id FROM master_user WHERE id = ? AND hasPatientAccess = 1',
        [userId]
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
        'SELECT id FROM master_user WHERE id = ? AND hasPatientAccess = 1',
        [userId]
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
        'SELECT * FROM master_user WHERE id = ? AND hasPatientAccess = 1',
        [userId]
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
