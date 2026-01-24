import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

interface AppointmentDetails {
  patientName: string;
  appointmentDate: string;
  appointmentTime: string;
  appointmentType: string;
  location?: string;
}

interface CaseDetails {
  caseId: string;
  patientName: string;
  patientAge?: number;
  patientGender?: string;
  chiefComplaint: string;
  urgency?: 'routine' | 'urgent' | 'emergency';
  assignedDate: string;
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
    const fromName = this.configService.get('SMTP_FROM_NAME') || 'CareBrew+ Doctor Portal';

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

  async sendOtpEmail(email: string, otp: string, doctorName?: string): Promise<boolean> {
    const subject = 'Your CareBrew+ Doctor Portal Login OTP';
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
                    <p style="color: rgba(255,255,255,0.9); margin: 5px 0 0 0; font-size: 14px;">Doctor Portal</p>
                  </td>
                </tr>

                <!-- Content -->
                <tr>
                  <td style="padding: 40px 30px;">
                    <h2 style="color: #ffffff; margin: 0 0 20px 0; font-size: 24px;">Your Login OTP</h2>
                    <p style="color: #9CA3AF; margin: 0 0 30px 0; font-size: 16px; line-height: 1.6;">
                      ${doctorName ? `Hello Dr. ${doctorName},` : 'Hello Doctor,'}<br><br>
                      You requested a one-time password to sign in to your CareBrew+ Doctor Portal account. Use the code below to complete your login:
                    </p>

                    <!-- OTP Box -->
                    <div style="background-color: #0F1D18; border: 2px solid #4CAD7C; border-radius: 12px; padding: 25px; text-align: center; margin: 30px 0;">
                      <p style="color: #9CA3AF; margin: 0 0 10px 0; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Your OTP Code</p>
                      <p style="color: #4CAD7C; margin: 0; font-size: 36px; font-weight: bold; letter-spacing: 8px;">${otp}</p>
                    </div>

                    <p style="color: #9CA3AF; margin: 0 0 20px 0; font-size: 14px; line-height: 1.6;">
                      <strong style="color: #EF4444;">⚠️ This code expires in 10 minutes.</strong><br><br>
                      If you didn't request this code, please ignore this email or contact support immediately if you have concerns about your account security.
                    </p>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="background-color: #0F1D18; padding: 25px 30px; border-top: 1px solid #2a3f35;">
                    <p style="color: #6B7280; margin: 0; font-size: 12px; text-align: center;">
                      This is an automated message from CareBrew+ Doctor Portal.<br>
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
CareBrew+ Doctor Portal

Your Login OTP

${doctorName ? `Hello Dr. ${doctorName},` : 'Hello Doctor,'}

You requested a one-time password to sign in to your CareBrew+ Doctor Portal account.

Your OTP Code: ${otp}

⚠️ This code expires in 10 minutes.

If you didn't request this code, please ignore this email or contact support immediately if you have concerns about your account security.

---
This is an automated message from CareBrew+ Doctor Portal.
Please do not reply to this email.
© 2024 CareBrew+. All rights reserved.
    `;

    return this.sendEmail({ to: email, subject, html, text });
  }

  async sendWelcomeEmail(email: string, doctorName: string, specialization?: string): Promise<boolean> {
    const subject = 'Welcome to CareBrew+ Doctor Portal';
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to CareBrew+</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #0F1D18;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #0F1D18; padding: 40px 20px;">
          <tr>
            <td align="center">
              <table width="600" cellpadding="0" cellspacing="0" style="background-color: #192A23; border-radius: 16px; overflow: hidden;">
                <!-- Header -->
                <tr>
                  <td style="background: linear-gradient(135deg, #4CAD7C 0%, #2D8B5E 100%); padding: 40px 30px; text-align: center;">
                    <h1 style="color: #ffffff; margin: 0; font-size: 32px; font-weight: bold;">Welcome to CareBrew+</h1>
                    <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0; font-size: 16px;">Doctor Portal</p>
                  </td>
                </tr>

                <!-- Content -->
                <tr>
                  <td style="padding: 40px 30px;">
                    <h2 style="color: #ffffff; margin: 0 0 20px 0; font-size: 24px;">Hello Dr. ${doctorName}!</h2>
                    <p style="color: #9CA3AF; margin: 0 0 30px 0; font-size: 16px; line-height: 1.6;">
                      Welcome to the CareBrew+ Doctor Portal! We're excited to have you join our network of healthcare professionals.
                      ${specialization ? `<br><br>Your specialization in <strong style="color: #4CAD7C;">${specialization}</strong> will help us provide better care to our patients.` : ''}
                    </p>

                    <!-- Features Box -->
                    <div style="background-color: #0F1D18; border-left: 4px solid #4CAD7C; border-radius: 8px; padding: 25px; margin: 30px 0;">
                      <h3 style="color: #4CAD7C; margin: 0 0 15px 0; font-size: 18px;">Getting Started:</h3>
                      <ul style="color: #9CA3AF; margin: 0; padding-left: 20px; font-size: 15px; line-height: 1.8;">
                        <li>Complete your profile to help patients know you better</li>
                        <li>Set your availability and consultation preferences</li>
                        <li>Review pending case assignments</li>
                        <li>Explore the dashboard and familiarize yourself with the portal</li>
                        <li>Configure notification preferences</li>
                      </ul>
                    </div>

                    <p style="color: #9CA3AF; margin: 0 0 20px 0; font-size: 14px; line-height: 1.6;">
                      If you have any questions or need assistance, our support team is here to help. You can reach us at any time through the portal's help center.
                    </p>

                    <div style="text-align: center; margin: 30px 0;">
                      <a href="#" style="display: inline-block; background: linear-gradient(135deg, #4CAD7C 0%, #2D8B5E 100%); color: #ffffff; text-decoration: none; padding: 14px 40px; border-radius: 8px; font-size: 16px; font-weight: bold;">Access Doctor Portal</a>
                    </div>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="background-color: #0F1D18; padding: 25px 30px; border-top: 1px solid #2a3f35;">
                    <p style="color: #6B7280; margin: 0; font-size: 12px; text-align: center;">
                      This is an automated message from CareBrew+ Doctor Portal.<br>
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
CareBrew+ Doctor Portal

Welcome to CareBrew+

Hello Dr. ${doctorName}!

Welcome to the CareBrew+ Doctor Portal! We're excited to have you join our network of healthcare professionals.
${specialization ? `Your specialization in ${specialization} will help us provide better care to our patients.` : ''}

Getting Started:
- Complete your profile to help patients know you better
- Set your availability and consultation preferences
- Review pending case assignments
- Explore the dashboard and familiarize yourself with the portal
- Configure notification preferences

If you have any questions or need assistance, our support team is here to help. You can reach us at any time through the portal's help center.

---
This is an automated message from CareBrew+ Doctor Portal.
Please do not reply to this email.
© 2024 CareBrew+. All rights reserved.
    `;

    return this.sendEmail({ to: email, subject, html, text });
  }

  async sendPasswordResetEmail(email: string, resetToken: string, doctorName?: string): Promise<boolean> {
    const resetLink = `${this.configService.get('FRONTEND_URL') || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
    const subject = 'Reset Your CareBrew+ Doctor Portal Password';
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Reset Your Password</title>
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
                    <p style="color: rgba(255,255,255,0.9); margin: 5px 0 0 0; font-size: 14px;">Doctor Portal</p>
                  </td>
                </tr>

                <!-- Content -->
                <tr>
                  <td style="padding: 40px 30px;">
                    <h2 style="color: #ffffff; margin: 0 0 20px 0; font-size: 24px;">Password Reset Request</h2>
                    <p style="color: #9CA3AF; margin: 0 0 30px 0; font-size: 16px; line-height: 1.6;">
                      ${doctorName ? `Hello Dr. ${doctorName},` : 'Hello Doctor,'}<br><br>
                      We received a request to reset your password for your CareBrew+ Doctor Portal account. Click the button below to create a new password:
                    </p>

                    <div style="text-align: center; margin: 30px 0;">
                      <a href="${resetLink}" style="display: inline-block; background: linear-gradient(135deg, #4CAD7C 0%, #2D8B5E 100%); color: #ffffff; text-decoration: none; padding: 14px 40px; border-radius: 8px; font-size: 16px; font-weight: bold;">Reset Password</a>
                    </div>

                    <p style="color: #9CA3AF; margin: 0 0 20px 0; font-size: 14px; line-height: 1.6;">
                      Or copy and paste this link into your browser:<br>
                      <a href="${resetLink}" style="color: #4CAD7C; word-break: break-all;">${resetLink}</a>
                    </p>

                    <p style="color: #9CA3AF; margin: 0 0 20px 0; font-size: 14px; line-height: 1.6;">
                      <strong style="color: #EF4444;">⚠️ This link expires in 1 hour.</strong><br><br>
                      If you didn't request a password reset, please ignore this email or contact support immediately if you have concerns about your account security.
                    </p>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="background-color: #0F1D18; padding: 25px 30px; border-top: 1px solid #2a3f35;">
                    <p style="color: #6B7280; margin: 0; font-size: 12px; text-align: center;">
                      This is an automated message from CareBrew+ Doctor Portal.<br>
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
CareBrew+ Doctor Portal

Password Reset Request

${doctorName ? `Hello Dr. ${doctorName},` : 'Hello Doctor,'}

We received a request to reset your password for your CareBrew+ Doctor Portal account.

Click the link below to create a new password:
${resetLink}

⚠️ This link expires in 1 hour.

If you didn't request a password reset, please ignore this email or contact support immediately if you have concerns about your account security.

---
This is an automated message from CareBrew+ Doctor Portal.
Please do not reply to this email.
© 2024 CareBrew+. All rights reserved.
    `;

    return this.sendEmail({ to: email, subject, html, text });
  }

  async sendAppointmentReminderEmail(
    email: string,
    doctorName: string,
    appointmentDetails: AppointmentDetails,
  ): Promise<boolean> {
    const subject = 'Appointment Reminder - CareBrew+ Doctor Portal';
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Appointment Reminder</title>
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
                    <p style="color: rgba(255,255,255,0.9); margin: 5px 0 0 0; font-size: 14px;">Doctor Portal</p>
                  </td>
                </tr>

                <!-- Content -->
                <tr>
                  <td style="padding: 40px 30px;">
                    <h2 style="color: #ffffff; margin: 0 0 20px 0; font-size: 24px;">Upcoming Appointment Reminder</h2>
                    <p style="color: #9CA3AF; margin: 0 0 30px 0; font-size: 16px; line-height: 1.6;">
                      Hello Dr. ${doctorName},<br><br>
                      This is a reminder about your upcoming appointment:
                    </p>

                    <!-- Appointment Details Box -->
                    <div style="background-color: #0F1D18; border: 2px solid #4CAD7C; border-radius: 12px; padding: 25px; margin: 30px 0;">
                      <table width="100%" cellpadding="0" cellspacing="0">
                        <tr>
                          <td style="padding: 10px 0;">
                            <p style="color: #9CA3AF; margin: 0; font-size: 14px;">Patient Name</p>
                            <p style="color: #ffffff; margin: 5px 0 0 0; font-size: 16px; font-weight: bold;">${appointmentDetails.patientName}</p>
                          </td>
                        </tr>
                        <tr>
                          <td style="padding: 10px 0; border-top: 1px solid #2a3f35;">
                            <p style="color: #9CA3AF; margin: 0; font-size: 14px;">Date & Time</p>
                            <p style="color: #ffffff; margin: 5px 0 0 0; font-size: 16px; font-weight: bold;">${appointmentDetails.appointmentDate} at ${appointmentDetails.appointmentTime}</p>
                          </td>
                        </tr>
                        <tr>
                          <td style="padding: 10px 0; border-top: 1px solid #2a3f35;">
                            <p style="color: #9CA3AF; margin: 0; font-size: 14px;">Type</p>
                            <p style="color: #ffffff; margin: 5px 0 0 0; font-size: 16px; font-weight: bold;">${appointmentDetails.appointmentType}</p>
                          </td>
                        </tr>
                        ${appointmentDetails.location ? `
                        <tr>
                          <td style="padding: 10px 0; border-top: 1px solid #2a3f35;">
                            <p style="color: #9CA3AF; margin: 0; font-size: 14px;">Location</p>
                            <p style="color: #ffffff; margin: 5px 0 0 0; font-size: 16px; font-weight: bold;">${appointmentDetails.location}</p>
                          </td>
                        </tr>
                        ` : ''}
                      </table>
                    </div>

                    <div style="text-align: center; margin: 30px 0;">
                      <a href="#" style="display: inline-block; background: linear-gradient(135deg, #4CAD7C 0%, #2D8B5E 100%); color: #ffffff; text-decoration: none; padding: 14px 40px; border-radius: 8px; font-size: 16px; font-weight: bold;">View Appointment Details</a>
                    </div>

                    <p style="color: #9CA3AF; margin: 0; font-size: 14px; line-height: 1.6;">
                      Please ensure you review the patient's medical history before the appointment.
                    </p>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="background-color: #0F1D18; padding: 25px 30px; border-top: 1px solid #2a3f35;">
                    <p style="color: #6B7280; margin: 0; font-size: 12px; text-align: center;">
                      This is an automated message from CareBrew+ Doctor Portal.<br>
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
CareBrew+ Doctor Portal

Upcoming Appointment Reminder

Hello Dr. ${doctorName},

This is a reminder about your upcoming appointment:

Patient Name: ${appointmentDetails.patientName}
Date & Time: ${appointmentDetails.appointmentDate} at ${appointmentDetails.appointmentTime}
Type: ${appointmentDetails.appointmentType}
${appointmentDetails.location ? `Location: ${appointmentDetails.location}` : ''}

Please ensure you review the patient's medical history before the appointment.

---
This is an automated message from CareBrew+ Doctor Portal.
Please do not reply to this email.
© 2024 CareBrew+. All rights reserved.
    `;

    return this.sendEmail({ to: email, subject, html, text });
  }

  async sendCaseAssignmentEmail(
    email: string,
    doctorName: string,
    caseDetails: CaseDetails,
  ): Promise<boolean> {
    const urgencyColor = {
      routine: '#4CAD7C',
      urgent: '#F59E0B',
      emergency: '#EF4444',
    };

    const urgencyBg = {
      routine: '#0F2419',
      urgent: '#2A1F0A',
      emergency: '#2A0F0F',
    };

    const urgency = caseDetails.urgency || 'routine';
    const subject = `New Case Assignment${urgency === 'emergency' ? ' - EMERGENCY' : urgency === 'urgent' ? ' - URGENT' : ''} - CareBrew+ Doctor Portal`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>New Case Assignment</title>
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
                    <p style="color: rgba(255,255,255,0.9); margin: 5px 0 0 0; font-size: 14px;">Doctor Portal</p>
                  </td>
                </tr>

                <!-- Content -->
                <tr>
                  <td style="padding: 40px 30px;">
                    <h2 style="color: #ffffff; margin: 0 0 20px 0; font-size: 24px;">New Case Assigned</h2>
                    <p style="color: #9CA3AF; margin: 0 0 30px 0; font-size: 16px; line-height: 1.6;">
                      Hello Dr. ${doctorName},<br><br>
                      A new case has been assigned to you. Please review the details below:
                    </p>

                    <!-- Urgency Badge -->
                    ${urgency !== 'routine' ? `
                    <div style="background-color: ${urgencyBg[urgency]}; border: 2px solid ${urgencyColor[urgency]}; border-radius: 8px; padding: 15px; text-align: center; margin: 20px 0;">
                      <p style="color: ${urgencyColor[urgency]}; margin: 0; font-size: 18px; font-weight: bold; text-transform: uppercase;">⚠️ ${urgency} CASE</p>
                    </div>
                    ` : ''}

                    <!-- Case Details Box -->
                    <div style="background-color: #0F1D18; border: 2px solid #4CAD7C; border-radius: 12px; padding: 25px; margin: 30px 0;">
                      <table width="100%" cellpadding="0" cellspacing="0">
                        <tr>
                          <td style="padding: 10px 0;">
                            <p style="color: #9CA3AF; margin: 0; font-size: 14px;">Case ID</p>
                            <p style="color: #ffffff; margin: 5px 0 0 0; font-size: 16px; font-weight: bold;">${caseDetails.caseId}</p>
                          </td>
                        </tr>
                        <tr>
                          <td style="padding: 10px 0; border-top: 1px solid #2a3f35;">
                            <p style="color: #9CA3AF; margin: 0; font-size: 14px;">Patient Name</p>
                            <p style="color: #ffffff; margin: 5px 0 0 0; font-size: 16px; font-weight: bold;">${caseDetails.patientName}</p>
                          </td>
                        </tr>
                        ${caseDetails.patientAge || caseDetails.patientGender ? `
                        <tr>
                          <td style="padding: 10px 0; border-top: 1px solid #2a3f35;">
                            <p style="color: #9CA3AF; margin: 0; font-size: 14px;">Patient Info</p>
                            <p style="color: #ffffff; margin: 5px 0 0 0; font-size: 16px; font-weight: bold;">
                              ${caseDetails.patientAge ? `${caseDetails.patientAge} years old` : ''}
                              ${caseDetails.patientAge && caseDetails.patientGender ? ', ' : ''}
                              ${caseDetails.patientGender || ''}
                            </p>
                          </td>
                        </tr>
                        ` : ''}
                        <tr>
                          <td style="padding: 10px 0; border-top: 1px solid #2a3f35;">
                            <p style="color: #9CA3AF; margin: 0; font-size: 14px;">Chief Complaint</p>
                            <p style="color: #ffffff; margin: 5px 0 0 0; font-size: 16px; font-weight: bold;">${caseDetails.chiefComplaint}</p>
                          </td>
                        </tr>
                        <tr>
                          <td style="padding: 10px 0; border-top: 1px solid #2a3f35;">
                            <p style="color: #9CA3AF; margin: 0; font-size: 14px;">Assigned Date</p>
                            <p style="color: #ffffff; margin: 5px 0 0 0; font-size: 16px; font-weight: bold;">${caseDetails.assignedDate}</p>
                          </td>
                        </tr>
                        <tr>
                          <td style="padding: 10px 0; border-top: 1px solid #2a3f35;">
                            <p style="color: #9CA3AF; margin: 0; font-size: 14px;">Priority</p>
                            <p style="color: ${urgencyColor[urgency]}; margin: 5px 0 0 0; font-size: 16px; font-weight: bold; text-transform: uppercase;">${urgency}</p>
                          </td>
                        </tr>
                      </table>
                    </div>

                    <div style="text-align: center; margin: 30px 0;">
                      <a href="#" style="display: inline-block; background: linear-gradient(135deg, #4CAD7C 0%, #2D8B5E 100%); color: #ffffff; text-decoration: none; padding: 14px 40px; border-radius: 8px; font-size: 16px; font-weight: bold;">Review Case</a>
                    </div>

                    <p style="color: #9CA3AF; margin: 0; font-size: 14px; line-height: 1.6;">
                      Please log in to the Doctor Portal to review the complete case details, patient history, and provide your assessment.
                    </p>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="background-color: #0F1D18; padding: 25px 30px; border-top: 1px solid #2a3f35;">
                    <p style="color: #6B7280; margin: 0; font-size: 12px; text-align: center;">
                      This is an automated message from CareBrew+ Doctor Portal.<br>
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
CareBrew+ Doctor Portal

New Case Assigned${urgency !== 'routine' ? ` - ${urgency.toUpperCase()}` : ''}

Hello Dr. ${doctorName},

A new case has been assigned to you. Please review the details below:

Case ID: ${caseDetails.caseId}
Patient Name: ${caseDetails.patientName}
${caseDetails.patientAge || caseDetails.patientGender ? `Patient Info: ${caseDetails.patientAge ? `${caseDetails.patientAge} years old` : ''}${caseDetails.patientAge && caseDetails.patientGender ? ', ' : ''}${caseDetails.patientGender || ''}` : ''}
Chief Complaint: ${caseDetails.chiefComplaint}
Assigned Date: ${caseDetails.assignedDate}
Priority: ${urgency.toUpperCase()}

Please log in to the Doctor Portal to review the complete case details, patient history, and provide your assessment.

---
This is an automated message from CareBrew+ Doctor Portal.
Please do not reply to this email.
© 2024 CareBrew+. All rights reserved.
    `;

    return this.sendEmail({ to: email, subject, html, text });
  }
}
