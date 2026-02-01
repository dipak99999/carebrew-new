import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter;

  constructor(private readonly configService: ConfigService) {
    this.initializeTransporter();
  }

  private initializeTransporter() {
    const smtpHost = this.configService.get('SMTP_HOST');
    const smtpPort = this.configService.get('SMTP_PORT');
    const smtpUser = this.configService.get('SMTP_USER');
    const smtpPass = this.configService.get('SMTP_PASS');

    if (smtpHost && smtpUser && smtpPass) {
      this.transporter = nodemailer.createTransport({
        host: smtpHost,
        port: parseInt(smtpPort) || 587,
        secure: parseInt(smtpPort) === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });
      this.logger.log('Email transporter initialized successfully');
    } else {
      this.logger.warn(
        'SMTP not configured - emails will be logged to console',
      );
    }
  }

  async sendEmail(options: EmailOptions): Promise<boolean> {
    const fromEmail =
      this.configService.get('SMTP_FROM') || 'noreply@carebrew.com';
    const fromName =
      this.configService.get('SMTP_FROM_NAME') || 'CareBrew Super Admin';

    if (!this.transporter) {
      // Log to console in development
      this.logger.log(
        `Email (Dev): To: ${options.to}, Subject: ${options.subject}`,
      );
      this.logger.log(`Body: ${options.text || options.html}`);
      return true;
    }

    try {
      await this.transporter.sendMail({
        from: `"${fromName}" <${fromEmail}>`,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
      });

      this.logger.log(`Email sent successfully to ${options.to}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to send email to ${options.to}:`, error);
      return false;
    }
  }

  async sendOtpEmail(
    email: string,
    otp: string,
    firstName?: string,
  ): Promise<boolean> {
    const subject = 'Your CareBrew Admin Login OTP';
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #0F1D18; color: white; padding: 20px; text-align: center; }
            .content { background-color: #f9f9f9; padding: 30px; border-radius: 5px; margin-top: 20px; }
            .otp-code { font-size: 32px; font-weight: bold; color: #2E7D5E; text-align: center; padding: 20px; background-color: white; border-radius: 5px; margin: 20px 0; letter-spacing: 5px; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>CareBrew Super Admin</h1>
            </div>
            <div class="content">
              <h2>Hello${firstName ? ` ${firstName}` : ''}!</h2>
              <p>You requested to log in to your CareBrew Super Admin account. Use the following OTP code:</p>
              <div class="otp-code">${otp}</div>
              <p>This code will expire in 10 minutes.</p>
              <p>If you didn't request this code, please ignore this email.</p>
            </div>
            <div class="footer">
              <p>&copy; ${new Date().getFullYear()} CareBrew. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    const text = `Hello${firstName ? ` ${firstName}` : ''}!\n\nYour CareBrew Admin login OTP is: ${otp}\n\nThis code will expire in 10 minutes.\n\nIf you didn't request this code, please ignore this email.`;

    return this.sendEmail({ to: email, subject, html, text });
  }

  async sendPasswordResetEmail(
    email: string,
    newPassword: string,
    firstName?: string,
  ): Promise<boolean> {
    const subject = 'Your Password Has Been Reset';
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #0F1D18; color: white; padding: 20px; text-align: center; }
            .content { background-color: #f9f9f9; padding: 30px; border-radius: 5px; margin-top: 20px; }
            .password { font-size: 18px; font-weight: bold; color: #2E7D5E; text-align: center; padding: 15px; background-color: white; border-radius: 5px; margin: 20px 0; }
            .warning { background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 10px; margin: 15px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>CareBrew Super Admin</h1>
            </div>
            <div class="content">
              <h2>Hello${firstName ? ` ${firstName}` : ''}!</h2>
              <p>An admin has reset your password. Your new temporary password is:</p>
              <div class="password">${newPassword}</div>
              <div class="warning">
                <strong>⚠️ Security Notice:</strong> Please log in and change this password immediately.
              </div>
              <p>If you didn't request a password reset, please contact your super administrator immediately.</p>
            </div>
            <div class="footer">
              <p>&copy; ${new Date().getFullYear()} CareBrew. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    const text = `Hello${firstName ? ` ${firstName}` : ''}!\n\nYour password has been reset. Your new temporary password is: ${newPassword}\n\nPlease log in and change this password immediately.\n\nIf you didn't request this, contact your super administrator.`;

    return this.sendEmail({ to: email, subject, html, text });
  }

  async sendWelcomeEmail(
    email: string,
    firstName: string,
    portalName: string,
  ): Promise<boolean> {
    const subject = `Welcome to CareBrew ${portalName}!`;
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #2E7D5E 0%, #1a5c40 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background-color: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .welcome-badge { background-color: #2E7D5E; color: white; padding: 10px 20px; border-radius: 20px; display: inline-block; margin: 10px 0; }
            .features { background-color: white; padding: 20px; border-radius: 5px; margin: 20px 0; }
            .feature-item { padding: 10px 0; border-bottom: 1px solid #eee; }
            .feature-item:last-child { border-bottom: none; }
            .cta-button { background-color: #2E7D5E; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Welcome to CareBrew!</h1>
              <span class="welcome-badge">${portalName}</span>
            </div>
            <div class="content">
              <h2>Hello ${firstName}!</h2>
              <p>Thank you for registering with CareBrew ${portalName}. Your account has been successfully created.</p>

              <div class="features">
                <h3>What's Next?</h3>
                <div class="feature-item">✓ Complete your profile with additional details</div>
                <div class="feature-item">✓ Explore the dashboard and features</div>
                <div class="feature-item">✓ Set up your preferences</div>
              </div>

              <p>If you have any questions or need assistance, our support team is here to help.</p>

              <p>Best regards,<br>The CareBrew Team</p>
            </div>
            <div class="footer">
              <p>&copy; ${new Date().getFullYear()} CareBrew. All rights reserved.</p>
              <p>This is an automated message. Please do not reply to this email.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    const text = `Hello ${firstName}!\n\nWelcome to CareBrew ${portalName}!\n\nThank you for registering. Your account has been successfully created.\n\nWhat's Next?\n- Complete your profile with additional details\n- Explore the dashboard and features\n- Set up your preferences\n\nIf you have any questions, our support team is here to help.\n\nBest regards,\nThe CareBrew Team`;

    return this.sendEmail({ to: email, subject, html, text });
  }
}
