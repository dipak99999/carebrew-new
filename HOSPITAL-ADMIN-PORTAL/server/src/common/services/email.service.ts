import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

interface EmailOptions {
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

      this.logger.log('Email transporter initialized');
    } else {
      this.logger.warn('SMTP not configured - emails will be logged to console');
    }
  }

  async sendEmail(options: EmailOptions): Promise<boolean> {
    const fromEmail = this.configService.get('SMTP_FROM') || 'noreply@carebrew.com';
    const fromName = this.configService.get('SMTP_FROM_NAME') || 'CareBrew+';

    if (!this.transporter) {
      // Log email to console in development
      this.logger.log('='.repeat(50));
      this.logger.log('EMAIL (Development Mode - No SMTP configured)');
      this.logger.log(`To: ${options.to}`);
      this.logger.log(`Subject: ${options.subject}`);
      this.logger.log(`Body: ${options.text || options.html}`);
      this.logger.log('='.repeat(50));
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

  async sendOtpEmail(email: string, otp: string, userName?: string): Promise<boolean> {
    const subject = 'Your CareBrew+ Hospital Admin Login OTP';
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Your Login OTP</title>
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
                    <p style="color: rgba(255,255,255,0.9); margin: 5px 0 0 0; font-size: 14px;">Hospital Admin Portal</p>
                  </td>
                </tr>

                <!-- Content -->
                <tr>
                  <td style="padding: 40px 30px;">
                    <h2 style="color: #ffffff; margin: 0 0 20px 0; font-size: 24px;">Your Login OTP</h2>
                    <p style="color: #9CA3AF; margin: 0 0 30px 0; font-size: 16px; line-height: 1.6;">
                      ${userName ? `Hello ${userName},` : 'Hello,'}<br><br>
                      You requested a one-time password to sign in to your CareBrew+ Hospital Admin account. Use the code below to complete your login:
                    </p>

                    <!-- OTP Box -->
                    <div style="background-color: #0F1D18; border: 2px solid #4CAD7C; border-radius: 12px; padding: 25px; text-align: center; margin: 30px 0;">
                      <p style="color: #9CA3AF; margin: 0 0 10px 0; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Your OTP Code</p>
                      <p style="color: #4CAD7C; margin: 0; font-size: 36px; font-weight: bold; letter-spacing: 8px;">${otp}</p>
                    </div>

                    <p style="color: #9CA3AF; margin: 0 0 20px 0; font-size: 14px; line-height: 1.6;">
                      <strong style="color: #EF4444;">⚠️ This code expires in 10 minutes.</strong><br><br>
                      If you didn't request this code, please ignore this email or contact support if you have concerns about your account security.
                    </p>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="background-color: #0F1D18; padding: 25px 30px; border-top: 1px solid #2a3f35;">
                    <p style="color: #6B7280; margin: 0; font-size: 12px; text-align: center;">
                      This is an automated message from CareBrew+ Hospital Admin Portal.<br>
                      Please do not reply to this email.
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

    const text = `
CareBrew+ Hospital Admin Portal

Your Login OTP

${userName ? `Hello ${userName},` : 'Hello,'}

You requested a one-time password to sign in to your CareBrew+ Hospital Admin account.

Your OTP Code: ${otp}

⚠️ This code expires in 10 minutes.

If you didn't request this code, please ignore this email or contact support if you have concerns about your account security.

---
This is an automated message from CareBrew+ Hospital Admin Portal.
Please do not reply to this email.
© 2024 CareBrew+. All rights reserved.
    `;

    return this.sendEmail({ to: email, subject, html, text });
  }
}
