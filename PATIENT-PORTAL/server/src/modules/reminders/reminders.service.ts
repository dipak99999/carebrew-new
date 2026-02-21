import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThanOrEqual, MoreThanOrEqual, In } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Reminder, ReminderType, ReminderStatus } from './entities/reminder.entity';
import { CreateReminderDto } from './dto/create-reminder.dto';
import { UpdateReminderDto } from './dto/update-reminder.dto';
import { User } from '../users/entities/user.entity';
import { EmailService } from '../../common/services/email.service';

@Injectable()
export class RemindersService {
  private readonly logger = new Logger(RemindersService.name);

  constructor(
    @InjectRepository(Reminder)
    private readonly reminderRepository: Repository<Reminder>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly emailService: EmailService,
  ) {}

  async create(userId: string, createReminderDto: CreateReminderDto): Promise<Reminder> {
    const reminder = this.reminderRepository.create({
      ...createReminderDto,
      userId,
      scheduledAt: new Date(createReminderDto.scheduledAt),
      recurrenceEndDate: createReminderDto.recurrenceEndDate
        ? new Date(createReminderDto.recurrenceEndDate)
        : null,
    });

    return this.reminderRepository.save(reminder);
  }

  async findAll(userId: string): Promise<Reminder[]> {
    return this.reminderRepository.find({
      where: { userId },
      order: { scheduledAt: 'ASC' },
    });
  }

  async findByType(userId: string, type: ReminderType): Promise<Reminder[]> {
    return this.reminderRepository.find({
      where: { userId, type },
      order: { scheduledAt: 'ASC' },
    });
  }

  async findOne(userId: string, id: string): Promise<Reminder> {
    const reminder = await this.reminderRepository.findOne({
      where: { id, userId },
    });

    if (!reminder) {
      throw new NotFoundException('Reminder not found');
    }

    return reminder;
  }

  async update(userId: string, id: string, updateReminderDto: UpdateReminderDto): Promise<Reminder> {
    const reminder = await this.findOne(userId, id);

    const { scheduledAt, recurrenceEndDate, ...rest } = updateReminderDto;

    // Apply non-date fields
    Object.assign(reminder, rest);

    // Handle date conversions
    if (scheduledAt) {
      reminder.scheduledAt = new Date(scheduledAt);
    }

    if (recurrenceEndDate) {
      reminder.recurrenceEndDate = new Date(recurrenceEndDate);
    }

    return this.reminderRepository.save(reminder);
  }

  async remove(userId: string, id: string): Promise<void> {
    const reminder = await this.findOne(userId, id);
    await this.reminderRepository.remove(reminder);
  }

  async toggleReminder(userId: string, id: string): Promise<Reminder> {
    const reminder = await this.findOne(userId, id);
    reminder.isEnabled = !reminder.isEnabled;
    return this.reminderRepository.save(reminder);
  }

  async enableRemindersByType(userId: string, type: ReminderType, enabled: boolean): Promise<void> {
    await this.reminderRepository.update(
      { userId, type },
      { isEnabled: enabled },
    );
  }

  async getReminderPreferences(userId: string): Promise<{ appointments: boolean; medications: boolean }> {
    const [appointmentReminders, medicationReminders] = await Promise.all([
      this.reminderRepository.count({
        where: { userId, type: ReminderType.APPOINTMENT, isEnabled: true },
      }),
      this.reminderRepository.count({
        where: { userId, type: ReminderType.MEDICATION, isEnabled: true },
      }),
    ]);

    // Check if user has notification preferences in their profile
    const user = await this.userRepository.findOne({ where: { id: userId } });

    return {
      appointments: user?.emailNotifications ?? true,
      medications: user?.emailNotifications ?? true,
    };
  }

  async updateReminderPreferences(
    userId: string,
    preferences: { appointments?: boolean; medications?: boolean },
  ): Promise<void> {
    if (preferences.appointments !== undefined) {
      await this.enableRemindersByType(userId, ReminderType.APPOINTMENT, preferences.appointments);
    }
    if (preferences.medications !== undefined) {
      await this.enableRemindersByType(userId, ReminderType.MEDICATION, preferences.medications);
    }
  }

  // Cron job to process reminders every 5 minutes (reduced frequency to prevent memory issues)
  @Cron(CronExpression.EVERY_5_MINUTES)
  async processReminders(): Promise<void> {
    this.logger.debug('Processing pending reminders...');

    try {
      const now = new Date();
      const reminderWindow = new Date(now.getTime() + 5 * 60000); // 5 minute window

      // Find reminders that are due - limit to 10 at a time to prevent memory issues
      const dueReminders = await this.reminderRepository.find({
        where: {
          isEnabled: true,
          status: ReminderStatus.PENDING,
          scheduledAt: LessThanOrEqual(reminderWindow),
        },
        relations: ['user'],
        take: 10, // Process max 10 reminders per batch
      });

      if (dueReminders.length === 0) {
        return; // No reminders to process
      }

      this.logger.debug(`Found ${dueReminders.length} due reminders`);

      for (const reminder of dueReminders) {
        try {
          await this.sendReminderEmail(reminder);

          reminder.status = ReminderStatus.SENT;
          reminder.emailSent = true;
          reminder.emailSentAt = new Date();

          await this.reminderRepository.save(reminder);

          this.logger.log(`Reminder sent successfully: ${reminder.id}`);

          // If recurring, create next occurrence
          if (reminder.isRecurring) {
            await this.createNextRecurrence(reminder);
          }
        } catch (error) {
          this.logger.error(`Failed to send reminder ${reminder.id}:`, error.message || error);
          try {
            // Mark as FAILED so it doesn't keep retrying infinitely
            reminder.status = ReminderStatus.FAILED;
            reminder.isEnabled = false; // Disable to prevent retry loop
            reminder.status = ReminderStatus.FAILED;
            await this.reminderRepository.save(reminder);
          } catch (saveError) {
            this.logger.error(`Failed to update reminder status: ${saveError.message}`);
          }
        }
      }
    } catch (error) {
      // Catch database connection errors to prevent crashing the scheduler
      this.logger.error(`Reminder processing error: ${error.message || error}`);
    }
  }

  private async sendReminderEmail(reminder: Reminder): Promise<void> {
    const user = reminder.user;

    if (!user?.email) {
      throw new Error('User email not found');
    }

    const typeLabel = reminder.type === ReminderType.APPOINTMENT
      ? 'Appointment Reminder'
      : 'Medication Reminder';

    const subject = `${typeLabel}: ${reminder.title}`;

    const html = this.generateReminderEmailHtml(reminder, typeLabel);
    const text = this.generateReminderEmailText(reminder, typeLabel);

    await this.emailService.sendEmail({
      to: user.email,
      subject,
      html,
      text,
    });
  }

  private generateReminderEmailHtml(reminder: Reminder, typeLabel: string): string {
    const scheduledTime = new Date(reminder.scheduledAt).toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const iconEmoji = reminder.type === ReminderType.APPOINTMENT ? '📅' : '💊';
    const actionText = reminder.type === ReminderType.APPOINTMENT
      ? 'Your appointment is scheduled for:'
      : 'Time to take your medication:';

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${typeLabel}</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #0F1D18;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #0F1D18; padding: 40px 20px;">
          <tr>
            <td align="center">
              <table width="600" cellpadding="0" cellspacing="0" style="background-color: #192A23; border-radius: 16px; overflow: hidden;">
                <!-- Header -->
                <tr>
                  <td style="background: linear-gradient(135deg, #4CAD7C 0%, #2D8B5E 100%); padding: 30px; text-align: center;">
                    <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: bold;">CareBrew+</h1>
                    <p style="color: rgba(255,255,255,0.9); margin: 5px 0 0 0; font-size: 14px;">Patient Portal</p>
                  </td>
                </tr>

                <!-- Content -->
                <tr>
                  <td style="padding: 40px 30px;">
                    <div style="text-align: center; font-size: 48px; margin-bottom: 20px;">${iconEmoji}</div>
                    <h2 style="color: #ffffff; margin: 0 0 20px 0; font-size: 24px; text-align: center;">${typeLabel}</h2>
                    <p style="color: #9CA3AF; margin: 0 0 30px 0; font-size: 16px; line-height: 1.6; text-align: center;">
                      ${actionText}
                    </p>

                    <!-- Reminder Box -->
                    <div style="background-color: #0F1D18; border: 2px solid #4CAD7C; border-radius: 12px; padding: 25px; margin: 30px 0;">
                      <h3 style="color: #4CAD7C; margin: 0 0 15px 0; font-size: 20px;">${reminder.title}</h3>
                      ${reminder.description ? `<p style="color: #9CA3AF; margin: 0 0 15px 0; font-size: 14px;">${reminder.description}</p>` : ''}
                      <p style="color: #ffffff; margin: 0; font-size: 16px;">
                        <strong>Scheduled:</strong> ${scheduledTime}
                      </p>
                    </div>

                    <p style="color: #9CA3AF; margin: 0; font-size: 14px; text-align: center;">
                      Log in to your CareBrew+ account to view more details or manage your reminders.
                    </p>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="background-color: #0F1D18; padding: 25px 30px; border-top: 1px solid #2a3f35;">
                    <p style="color: #6B7280; margin: 0; font-size: 12px; text-align: center;">
                      This is an automated reminder from CareBrew+ Patient Portal.<br>
                      You can manage your reminder preferences in Settings.
                    </p>
                    <p style="color: #4B5563; margin: 15px 0 0 0; font-size: 11px; text-align: center;">
                      © 2024 CareBrew+. All rights reserved.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;
  }

  private generateReminderEmailText(reminder: Reminder, typeLabel: string): string {
    const scheduledTime = new Date(reminder.scheduledAt).toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    return `
CareBrew+ Patient Portal

${typeLabel}

${reminder.title}
${reminder.description || ''}

Scheduled: ${scheduledTime}

Log in to your CareBrew+ account to view more details or manage your reminders.

---
This is an automated reminder from CareBrew+ Patient Portal.
You can manage your reminder preferences in Settings.
© 2024 CareBrew+. All rights reserved.
    `;
  }

  private async createNextRecurrence(reminder: Reminder): Promise<void> {
    if (!reminder.isRecurring || !reminder.recurrencePattern) return;

    const nextDate = this.calculateNextOccurrence(reminder);

    if (!nextDate) return;

    // Check if past end date
    if (reminder.recurrenceEndDate && nextDate > reminder.recurrenceEndDate) {
      return;
    }

    const nextReminder = this.reminderRepository.create({
      userId: reminder.userId,
      type: reminder.type,
      title: reminder.title,
      description: reminder.description,
      scheduledAt: nextDate,
      isEnabled: true,
      status: ReminderStatus.PENDING,
      reminderMinutesBefore: reminder.reminderMinutesBefore,
      referenceId: reminder.referenceId,
      metadata: reminder.metadata,
      isRecurring: true,
      recurrencePattern: reminder.recurrencePattern,
      recurrenceConfig: reminder.recurrenceConfig,
      recurrenceEndDate: reminder.recurrenceEndDate,
    });

    await this.reminderRepository.save(nextReminder);
    this.logger.log(`Created next recurring reminder: ${nextReminder.id}`);
  }

  private calculateNextOccurrence(reminder: Reminder): Date | null {
    const currentDate = new Date(reminder.scheduledAt);

    switch (reminder.recurrencePattern) {
      case 'daily':
        currentDate.setDate(currentDate.getDate() + 1);
        break;
      case 'weekly':
        currentDate.setDate(currentDate.getDate() + 7);
        break;
      case 'monthly':
        currentDate.setMonth(currentDate.getMonth() + 1);
        break;
      case 'custom':
        // Handle custom recurrence based on config
        if (reminder.recurrenceConfig?.intervalDays) {
          currentDate.setDate(currentDate.getDate() + reminder.recurrenceConfig.intervalDays);
        }
        break;
      default:
        return null;
    }

    return currentDate;
  }

  // Create reminders from appointments
  async createAppointmentReminder(
    userId: string,
    appointmentId: string,
    title: string,
    scheduledAt: Date,
    description?: string,
  ): Promise<Reminder> {
    // Calculate reminder time (30 minutes before by default)
    const reminderTime = new Date(scheduledAt.getTime() - 30 * 60000);

    const reminder = this.reminderRepository.create({
      userId,
      type: ReminderType.APPOINTMENT,
      title,
      description: description || `Your appointment is scheduled`,
      scheduledAt: reminderTime,
      isEnabled: true,
      status: ReminderStatus.PENDING,
      referenceId: appointmentId,
      reminderMinutesBefore: 30,
    });

    return this.reminderRepository.save(reminder);
  }

  // Create reminders from medications
  async createMedicationReminder(
    userId: string,
    medicationId: string,
    medicationName: string,
    scheduledTimes: string[], // ['08:00', '20:00']
    startDate: Date,
    endDate?: Date,
    instructions?: string,
  ): Promise<Reminder[]> {
    const reminders: Reminder[] = [];

    for (const time of scheduledTimes) {
      const [hours, minutes] = time.split(':').map(Number);
      const scheduledAt = new Date(startDate);
      scheduledAt.setHours(hours, minutes, 0, 0);

      const reminder = this.reminderRepository.create({
        userId,
        type: ReminderType.MEDICATION,
        title: `Take ${medicationName}`,
        description: instructions || `Time to take your medication: ${medicationName}`,
        scheduledAt,
        isEnabled: true,
        status: ReminderStatus.PENDING,
        referenceId: medicationId,
        reminderMinutesBefore: 5,
        isRecurring: true,
        recurrencePattern: 'daily',
        recurrenceEndDate: endDate,
      });

      reminders.push(await this.reminderRepository.save(reminder));
    }

    return reminders;
  }

  // Get upcoming reminders for dashboard
  async getUpcomingReminders(userId: string, limit = 5): Promise<Reminder[]> {
    return this.reminderRepository.find({
      where: {
        userId,
        isEnabled: true,
        status: ReminderStatus.PENDING,
        scheduledAt: MoreThanOrEqual(new Date()),
      },
      order: { scheduledAt: 'ASC' },
      take: limit,
    });
  }
}
