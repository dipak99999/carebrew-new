import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  Notification,
  NotificationStatus,
  NotificationType,
  NotificationChannel,
} from './entities/notification.entity';
import { EmailService } from '../../common/services/email.service';
import { NotificationsGateway } from './notifications.gateway';

export interface CreateNotificationDto {
  userId: string;
  userEmail?: string;
  type: NotificationType;
  title: string;
  message: string;
  channel?: NotificationChannel;
  actionUrl?: string;
  data?: any;
  isActionable?: boolean;
  sendEmail?: boolean;
}

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepository: Repository<Notification>,
    private readonly emailService: EmailService,
    private readonly gateway: NotificationsGateway,
  ) {}

  // ──────────────────── CREATE & SEND ────────────────────

  /**
   * Create a notification, push via WebSocket, and optionally send email
   */
  async create(dto: CreateNotificationDto): Promise<Notification> {
    const notification = this.notificationRepository.create({
      userId: dto.userId,
      type: dto.type,
      title: dto.title,
      message: dto.message,
      channel: dto.channel || NotificationChannel.IN_APP,
      actionUrl: dto.actionUrl,
      data: dto.data,
      isActionable: dto.isActionable ?? !!dto.actionUrl,
      status: NotificationStatus.UNREAD,
      isSent: true,
      sentAt: new Date(),
    });

    const saved = await this.notificationRepository.save(notification);

    // 1) Real-time push via WebSocket
    this.gateway.pushNotification(dto.userId, {
      id: saved.id,
      type: saved.type,
      title: saved.title,
      description: saved.message,
      timestamp: saved.createdAt,
      unread: true,
      actionLabel: dto.isActionable ? 'View' : undefined,
      actionLink: dto.actionUrl,
    });

    // Update unread count for the user
    const unreadCount = await this.getUnreadCount(dto.userId);
    this.gateway.pushUnreadCount(dto.userId, unreadCount);

    // 2) Send email notification if requested or if channel is email
    if (dto.sendEmail !== false && dto.userEmail) {
      this.sendEmailNotification(dto.userEmail, saved).catch((err) =>
        this.logger.error(`Failed to send email notification: ${err.message}`),
      );
    }

    this.logger.log(
      `Notification created: [${saved.type}] "${saved.title}" for user ${dto.userId}`,
    );
    return saved;
  }

  /**
   * Send email for a notification
   */
  private async sendEmailNotification(
    email: string,
    notification: Notification,
  ): Promise<void> {
    const typeLabels: Record<string, string> = {
      appointment_reminder: 'Appointment Reminder',
      medication_reminder: 'Medication Reminder',
      message_received: 'New Message',
      document_shared: 'Document Shared',
      treatment_proposal: 'Treatment Proposal',
      claim_update: 'Claim Update',
      system: 'System Notification',
    };

    const typeLabel = typeLabels[notification.type] || 'Notification';
    const actionButton = notification.actionUrl
      ? `<a href="${notification.actionUrl}" style="display:inline-block;background:#4CAD7C;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;margin-top:20px;">View Details</a>`
      : '';

    const html = `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
      <body style="margin:0;padding:0;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;background-color:#0F1D18;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#0F1D18;padding:40px 20px;">
          <tr><td align="center">
            <table width="600" cellpadding="0" cellspacing="0" style="background-color:#192A23;border-radius:16px;overflow:hidden;">
              <tr>
                <td style="background:linear-gradient(135deg,#4CAD7C 0%,#2D8B5E 100%);padding:25px;text-align:center;">
                  <h1 style="color:#fff;margin:0;font-size:24px;">CareBrew+</h1>
                  <p style="color:rgba(255,255,255,0.85);margin:5px 0 0;font-size:13px;">Patient Portal</p>
                </td>
              </tr>
              <tr>
                <td style="padding:35px 30px;">
                  <p style="color:#9CA3AF;font-size:12px;text-transform:uppercase;letter-spacing:1px;margin:0 0 8px;">${typeLabel}</p>
                  <h2 style="color:#fff;margin:0 0 16px;font-size:22px;">${notification.title}</h2>
                  <p style="color:#D1D5DB;margin:0;font-size:15px;line-height:1.7;">${notification.message}</p>
                  ${actionButton}
                </td>
              </tr>
              <tr>
                <td style="background-color:#0F1D18;padding:20px 30px;border-top:1px solid #2a3f35;">
                  <p style="color:#6B7280;margin:0;font-size:11px;text-align:center;">
                    This is an automated notification from CareBrew+ Patient Portal.<br>
                    &copy; 2026 CareBrew+. All rights reserved.
                  </p>
                </td>
              </tr>
            </table>
          </td></tr>
        </table>
      </body>
      </html>
    `;

    const text = `${typeLabel}: ${notification.title}\n\n${notification.message}`;

    await this.emailService.sendEmail({
      to: email,
      subject: `[CareBrew+] ${notification.title}`,
      html,
      text,
    });

    this.logger.log(`Email notification sent to ${email}: ${notification.title}`);
  }

  // ──────────────────── READ OPERATIONS ────────────────────

  async getAll(userId: string): Promise<Notification[]> {
    return this.notificationRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async getUnread(userId: string): Promise<Notification[]> {
    return this.notificationRepository.find({
      where: { userId, status: NotificationStatus.UNREAD },
      order: { createdAt: 'DESC' },
    });
  }

  async getUnreadCount(userId: string): Promise<number> {
    return this.notificationRepository.count({
      where: { userId, status: NotificationStatus.UNREAD },
    });
  }

  async getByType(
    userId: string,
    type: NotificationType,
  ): Promise<Notification[]> {
    return this.notificationRepository.find({
      where: { userId, type },
      order: { createdAt: 'DESC' },
    });
  }

  // ──────────────────── UPDATE OPERATIONS ────────────────────

  async markAsRead(notificationId: string, userId: string): Promise<void> {
    await this.notificationRepository.update(
      { id: notificationId, userId },
      { status: NotificationStatus.READ, readAt: new Date() },
    );

    // Push updated unread count
    const count = await this.getUnreadCount(userId);
    this.gateway.pushUnreadCount(userId, count);
  }

  async markAllAsRead(userId: string): Promise<void> {
    await this.notificationRepository.update(
      { userId, status: NotificationStatus.UNREAD },
      { status: NotificationStatus.READ, readAt: new Date() },
    );

    this.gateway.pushUnreadCount(userId, 0);
  }

  // ──────────────────── DELETE OPERATIONS ────────────────────

  async delete(notificationId: string, userId: string): Promise<void> {
    await this.notificationRepository.delete({ id: notificationId, userId });

    const count = await this.getUnreadCount(userId);
    this.gateway.pushUnreadCount(userId, count);
  }

  async deleteAllRead(userId: string): Promise<void> {
    await this.notificationRepository.delete({
      userId,
      status: NotificationStatus.READ,
    });
  }

  // ──────────────────── CONVENIENCE SENDERS ────────────────────

  async sendMessageNotification(
    userId: string,
    userEmail: string,
    senderName: string,
    messagePreview: string,
    conversationId?: string,
  ) {
    return this.create({
      userId,
      userEmail,
      type: NotificationType.MESSAGE_RECEIVED,
      title: `New message from ${senderName}`,
      message: messagePreview,
      actionUrl: conversationId ? `/messages/${conversationId}` : '/messages',
      sendEmail: true,
    });
  }

  async sendDocumentSharedNotification(
    userId: string,
    userEmail: string,
    sharedBy: string,
    documentName: string,
  ) {
    return this.create({
      userId,
      userEmail,
      type: NotificationType.DOCUMENT_SHARED,
      title: `${sharedBy} shared a document with you`,
      message: `"${documentName}" has been shared with you. View it in your Health Wallet.`,
      actionUrl: '/health-wallet',
      sendEmail: true,
    });
  }

  async sendTreatmentProposalNotification(
    userId: string,
    userEmail: string,
    providerName: string,
    treatmentName: string,
    treatmentId?: string,
  ) {
    return this.create({
      userId,
      userEmail,
      type: NotificationType.TREATMENT_PROPOSAL,
      title: `Treatment proposal from ${providerName}`,
      message: `You have received a treatment proposal for "${treatmentName}". Review and respond to proceed.`,
      actionUrl: treatmentId ? `/treatments/${treatmentId}` : '/treatments',
      sendEmail: true,
    });
  }

  async sendAppointmentReminder(
    userId: string,
    userEmail: string,
    providerName: string,
    dateTime: string,
  ) {
    return this.create({
      userId,
      userEmail,
      type: NotificationType.APPOINTMENT_REMINDER,
      title: `Upcoming appointment with ${providerName}`,
      message: `You have an appointment scheduled for ${dateTime}. Don't forget to prepare your medical records.`,
      actionUrl: '/follow-up',
      sendEmail: true,
    });
  }

  async sendSystemNotification(
    userId: string,
    userEmail: string,
    title: string,
    message: string,
  ) {
    return this.create({
      userId,
      userEmail,
      type: NotificationType.SYSTEM,
      title,
      message,
      sendEmail: false, // System notifications are in-app only by default
    });
  }
}
