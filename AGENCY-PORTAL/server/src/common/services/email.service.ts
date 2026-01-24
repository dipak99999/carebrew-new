import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private transporter;

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get('SMTP_HOST'),
      port: this.configService.get('SMTP_PORT'),
      secure: false, // true for 465, false for other ports
      auth: {
        user: this.configService.get('SMTP_USER'),
        pass: this.configService.get('SMTP_PASSWORD'),
      },
    });
  }

  async sendOtpEmail(
    to: string,
    otp: string,
    userName?: string,
  ): Promise<void> {
    const mailOptions = {
      from: this.configService.get('SMTP_FROM'),
      to,
      subject: 'Your Login OTP Code',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Login Verification</h2>
          <p>Hello ${userName || ''},</p>
          <p>Your one-time password (OTP) for logging in is:</p>
          <h1 style="color: #2D7856; letter-spacing: 5px;">${otp}</h1>
          <p>This code will expire in 10 minutes.</p>
          <p>If you didn't request this code, please ignore this email.</p>
          <br/>
          <p>Best regards,<br/>CareBrew Agency Portal Team</p>
        </div>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`OTP email sent to ${to}`);
    } catch (error) {
      console.error('Error sending OTP email:', error);
      // In development, don't throw error if SMTP is not configured
      if (this.configService.get('NODE_ENV') === 'production') {
        throw error;
      }
    }
  }

  async sendWelcomeEmail(to: string, name: string): Promise<void> {
    const mailOptions = {
      from: this.configService.get('SMTP_FROM'),
      to,
      subject: 'Welcome to CareBrew Agency Portal',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Welcome to CareBrew Agency Portal!</h2>
          <p>Hello ${name},</p>
          <p>Your account has been successfully created.</p>
          <p>You can now log in to manage your medical tourism agency operations.</p>
          <br/>
          <p>Best regards,<br/>CareBrew Team</p>
        </div>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Error sending welcome email:', error);
    }
  }

  async sendInviteEmail(
    to: string,
    teamMemberName: string,
    agencyName: string,
    role: string,
  ): Promise<void> {
    const mailOptions = {
      from: this.configService.get('SMTP_FROM'),
      to,
      subject: `You've been invited to join ${agencyName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Team Invitation</h2>
          <p>Hello ${teamMemberName},</p>
          <p>You've been invited to join <strong>${agencyName}</strong> as a <strong>${role}</strong>.</p>
          <p>Please contact your administrator to complete your registration.</p>
          <br/>
          <p>Best regards,<br/>CareBrew Agency Portal Team</p>
        </div>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Error sending invite email:', error);
    }
  }
}
