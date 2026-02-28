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
      const port = parseInt(smtpPort) || 587;
      this.transporter = nodemailer.createTransport({
        host: smtpHost,
        port: port,
        secure: port === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
        tls: {
          rejectUnauthorized: false,
        },
      });

      // Verify the connection
      this.transporter.verify((error, success) => {
        if (error) {
          this.logger.error('SMTP connection failed:', error.message);
        } else {
          this.logger.log('SMTP server is ready to send emails');
        }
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

  async sendHospitalInvitationEmail(
    email: string,
    firstName: string,
    hospitalName: string,
    registrationLink: string,
  ): Promise<boolean> {
    const subject = `You're Invited to CareBrew – Complete Your Hospital Registration`;
    const html = `<!DOCTYPE html><html><head><style>
      body{font-family:Arial,sans-serif;line-height:1.6;color:#333;margin:0}
      .wrap{max-width:600px;margin:0 auto;padding:20px}
      .hdr{background:linear-gradient(135deg,#1e40af,#1d4ed8);color:#fff;padding:30px;text-align:center;border-radius:12px 12px 0 0}
      .badge{background:rgba(255,255,255,.2);padding:5px 14px;border-radius:20px;font-size:13px;font-weight:700;display:inline-block;margin:6px 0}
      .body{background:#f8fafc;padding:30px;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 12px 12px}
      .info{background:#fff;border:2px solid #3b82f6;border-radius:10px;padding:20px;margin:20px 0}
      .crow{padding:10px 0;border-bottom:1px solid #f1f5f9}
      .crow:last-child{border-bottom:none}
      .clabel{font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:1px}
      .cval{font-size:16px;font-weight:700;color:#1e293b;background:#f8fafc;padding:3px 8px;border-radius:4px;display:inline-block;margin-top:3px}
      .cta{text-align:center;margin:24px 0}
      .cta a{background:linear-gradient(135deg,#1e40af,#1d4ed8);color:#fff;padding:14px 40px;text-decoration:none;border-radius:8px;font-size:16px;font-weight:700;display:inline-block}
      .expire{background:#fff7ed;border-left:4px solid #f97316;padding:14px;border-radius:0 8px 8px 0;margin:16px 0;font-size:14px}
      .steps{background:#fff;border-radius:8px;padding:16px 20px;margin:16px 0;border:1px solid #e2e8f0}
      .step{display:flex;align-items:flex-start;gap:12px;padding:7px 0}
      .snum{background:#3b82f6;color:#fff;min-width:24px;height:24px;border-radius:50%;text-align:center;font-size:12px;font-weight:700;line-height:24px}
      .foot{text-align:center;margin-top:20px;color:#94a3b8;font-size:12px}
    </style></head><body>
    <div class="wrap">
      <div class="hdr">
        <h1 style="margin:0 0 8px;font-size:26px">CareBrew Healthcare</h1>
        <div class="badge">Hospital Admin Portal</div>
        <p style="margin:8px 0 0;opacity:.85;font-size:14px">Invitation from CareBrew Super Admin</p>
      </div>
      <div class="body">
        <h2 style="margin-top:0">Hello ${firstName}!</h2>
        <p>You have been invited to register <strong>${hospitalName}</strong> on the CareBrew Hospital Admin Portal. Click the button below to complete your registration.</p>
        <div class="info">
          <h3 style="margin:0 0 12px;color:#1e40af;font-size:12px;text-transform:uppercase;letter-spacing:1px">Invitation Details</h3>
          <div class="crow"><div class="clabel">Hospital</div><div class="cval">${hospitalName}</div></div>
          <div class="crow"><div class="clabel">Email</div><div class="cval">${email}</div></div>
        </div>
        <div class="cta">
          <a href="${registrationLink}">Complete Your Registration</a>
        </div>
        <div class="expire"><strong>This invitation expires in 7 days.</strong><br>If the link has expired, please contact your CareBrew administrator for a new invitation.</div>
        <div class="steps">
          <strong style="font-size:14px">What You'll Need:</strong>
          <div class="step"><div class="snum">1</div><div>Hospital details (address, phone, registration number)</div></div>
          <div class="step"><div class="snum">2</div><div>Hospital profile (type, accreditation, specialties, infrastructure)</div></div>
          <div class="step"><div class="snum">3</div><div>Create a secure password for your account</div></div>
        </div>
        <p style="font-size:13px;color:#64748b">If you didn't expect this invitation, you can safely ignore this email.</p>
        <p>Questions? Contact CareBrew support.<br><br>Best regards,<br><strong>The CareBrew Super Admin Team</strong></p>
      </div>
      <div class="foot">
        <p>&copy; ${new Date().getFullYear()} CareBrew Healthcare Platform. All rights reserved.</p>
        <p>Automated invitation — please do not reply.</p>
      </div>
    </div></body></html>`;

    const text = `Hello ${firstName}!\n\nYou have been invited to register ${hospitalName} on CareBrew Hospital Admin Portal.\n\nComplete your registration here: ${registrationLink}\n\nThis invitation expires in 7 days.\n\nBest regards,\nCareBrew Super Admin Team`;

    return this.sendEmail({ to: email, subject, html, text });
  }

  async sendDoctorInvitationEmail(
    email: string,
    firstName: string,
    registrationLink: string,
  ): Promise<boolean> {
    const subject = `You're Invited to CareBrew – Complete Your Doctor Registration`;
    const html = `<!DOCTYPE html><html><head><style>
      body{font-family:Arial,sans-serif;line-height:1.6;color:#333;margin:0}
      .wrap{max-width:600px;margin:0 auto;padding:20px}
      .hdr{background:linear-gradient(135deg,#065f46,#047857);color:#fff;padding:30px;text-align:center;border-radius:12px 12px 0 0}
      .badge{background:rgba(255,255,255,.2);padding:5px 14px;border-radius:20px;font-size:13px;font-weight:700;display:inline-block;margin:6px 0}
      .body{background:#f8fafc;padding:30px;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 12px 12px}
      .info{background:#fff;border:2px solid #10b981;border-radius:10px;padding:20px;margin:20px 0}
      .crow{padding:10px 0;border-bottom:1px solid #f1f5f9}
      .crow:last-child{border-bottom:none}
      .clabel{font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:1px}
      .cval{font-size:16px;font-weight:700;color:#1e293b;background:#f8fafc;padding:3px 8px;border-radius:4px;display:inline-block;margin-top:3px}
      .cta{text-align:center;margin:24px 0}
      .cta a{background:linear-gradient(135deg,#065f46,#047857);color:#fff;padding:14px 40px;text-decoration:none;border-radius:8px;font-size:16px;font-weight:700;display:inline-block}
      .expire{background:#fff7ed;border-left:4px solid #f97316;padding:14px;border-radius:0 8px 8px 0;margin:16px 0;font-size:14px}
      .steps{background:#fff;border-radius:8px;padding:16px 20px;margin:16px 0;border:1px solid #e2e8f0}
      .step{display:flex;align-items:flex-start;gap:12px;padding:7px 0}
      .snum{background:#10b981;color:#fff;min-width:24px;height:24px;border-radius:50%;text-align:center;font-size:12px;font-weight:700;line-height:24px}
      .foot{text-align:center;margin-top:20px;color:#94a3b8;font-size:12px}
    </style></head><body>
    <div class="wrap">
      <div class="hdr">
        <h1 style="margin:0 0 8px;font-size:26px">CareBrew Healthcare</h1>
        <div class="badge">Doctor Portal</div>
        <p style="margin:8px 0 0;opacity:.85;font-size:14px">Invitation from CareBrew Super Admin</p>
      </div>
      <div class="body">
        <h2 style="margin-top:0">Hello Dr. ${firstName}!</h2>
        <p>You have been invited to join the CareBrew Doctor Portal. Click the button below to complete your registration and set up your profile.</p>
        <div class="info">
          <h3 style="margin:0 0 12px;color:#065f46;font-size:12px;text-transform:uppercase;letter-spacing:1px">Invitation Details</h3>
          <div class="crow"><div class="clabel">Email</div><div class="cval">${email}</div></div>
        </div>
        <div class="cta">
          <a href="${registrationLink}">Complete Your Registration</a>
        </div>
        <div class="expire"><strong>This invitation expires in 7 days.</strong><br>If the link has expired, please contact your CareBrew administrator for a new invitation.</div>
        <div class="steps">
          <strong style="font-size:14px">What You'll Need:</strong>
          <div class="step"><div class="snum">1</div><div>Personal information and contact details</div></div>
          <div class="step"><div class="snum">2</div><div>Medical credentials (license number, specialization)</div></div>
          <div class="step"><div class="snum">3</div><div>Education and practice details</div></div>
          <div class="step"><div class="snum">4</div><div>Create a secure password for your account</div></div>
        </div>
        <p style="font-size:13px;color:#64748b">If you didn't expect this invitation, you can safely ignore this email.</p>
        <p>Questions? Contact CareBrew support.<br><br>Best regards,<br><strong>The CareBrew Super Admin Team</strong></p>
      </div>
      <div class="foot">
        <p>&copy; ${new Date().getFullYear()} CareBrew Healthcare Platform. All rights reserved.</p>
        <p>Automated invitation — please do not reply.</p>
      </div>
    </div></body></html>`;

    const text = `Hello Dr. ${firstName}!\n\nYou have been invited to join the CareBrew Doctor Portal.\n\nComplete your registration here: ${registrationLink}\n\nThis invitation expires in 7 days.\n\nBest regards,\nCareBrew Super Admin Team`;

    return this.sendEmail({ to: email, subject, html, text });
  }

  async sendAgencyInvitationEmail(
    email: string,
    firstName: string,
    agencyName: string,
    registrationLink: string,
  ): Promise<boolean> {
    const subject = `You're Invited to CareBrew – Complete Your Agency Registration`;
    const html = `<!DOCTYPE html><html><head><style>
      body{font-family:Arial,sans-serif;line-height:1.6;color:#333;margin:0}
      .wrap{max-width:600px;margin:0 auto;padding:20px}
      .hdr{background:linear-gradient(135deg,#7c3aed,#8b5cf6);color:#fff;padding:30px;text-align:center;border-radius:12px 12px 0 0}
      .badge{background:rgba(255,255,255,.2);padding:5px 14px;border-radius:20px;font-size:13px;font-weight:700;display:inline-block;margin:6px 0}
      .body{background:#f8fafc;padding:30px;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 12px 12px}
      .info{background:#fff;border:2px solid #8b5cf6;border-radius:10px;padding:20px;margin:20px 0}
      .crow{padding:10px 0;border-bottom:1px solid #f1f5f9}
      .crow:last-child{border-bottom:none}
      .clabel{font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:1px}
      .cval{font-size:16px;font-weight:700;color:#1e293b;background:#f8fafc;padding:3px 8px;border-radius:4px;display:inline-block;margin-top:3px}
      .cta{text-align:center;margin:24px 0}
      .cta a{background:linear-gradient(135deg,#7c3aed,#8b5cf6);color:#fff;padding:14px 40px;text-decoration:none;border-radius:8px;font-size:16px;font-weight:700;display:inline-block}
      .expire{background:#fff7ed;border-left:4px solid #f97316;padding:14px;border-radius:0 8px 8px 0;margin:16px 0;font-size:14px}
      .steps{background:#fff;border-radius:8px;padding:16px 20px;margin:16px 0;border:1px solid #e2e8f0}
      .step{display:flex;align-items:flex-start;gap:12px;padding:7px 0}
      .snum{background:#8b5cf6;color:#fff;min-width:24px;height:24px;border-radius:50%;text-align:center;font-size:12px;font-weight:700;line-height:24px}
      .foot{text-align:center;margin-top:20px;color:#94a3b8;font-size:12px}
    </style></head><body>
    <div class="wrap">
      <div class="hdr">
        <h1 style="margin:0 0 8px;font-size:26px">CareBrew Healthcare</h1>
        <div class="badge">Agency Portal</div>
        <p style="margin:8px 0 0;opacity:.85;font-size:14px">Invitation from CareBrew Super Admin</p>
      </div>
      <div class="body">
        <h2 style="margin-top:0">Hello ${firstName}!</h2>
        <p>You have been invited to register <strong>${agencyName}</strong> on the CareBrew Agency Portal. Click the button below to complete your registration.</p>
        <div class="info">
          <h3 style="margin:0 0 12px;color:#7c3aed;font-size:12px;text-transform:uppercase;letter-spacing:1px">Invitation Details</h3>
          <div class="crow"><div class="clabel">Agency</div><div class="cval">${agencyName}</div></div>
          <div class="crow"><div class="clabel">Email</div><div class="cval">${email}</div></div>
        </div>
        <div class="cta">
          <a href="${registrationLink}">Complete Your Registration</a>
        </div>
        <div class="expire"><strong>This invitation expires in 7 days.</strong><br>If the link has expired, please contact your CareBrew administrator for a new invitation.</div>
        <div class="steps">
          <strong style="font-size:14px">What You'll Need:</strong>
          <div class="step"><div class="snum">1</div><div>Agency details (name, email, contact info)</div></div>
          <div class="step"><div class="snum">2</div><div>Create a secure password for your account</div></div>
        </div>
        <p style="font-size:13px;color:#64748b">If you didn't expect this invitation, you can safely ignore this email.</p>
        <p>Questions? Contact CareBrew support.<br><br>Best regards,<br><strong>The CareBrew Super Admin Team</strong></p>
      </div>
      <div class="foot">
        <p>&copy; ${new Date().getFullYear()} CareBrew Healthcare Platform. All rights reserved.</p>
        <p>Automated invitation — please do not reply.</p>
      </div>
    </div></body></html>`;

    const text = `Hello ${firstName}!\n\nYou have been invited to register ${agencyName} on CareBrew Agency Portal.\n\nComplete your registration here: ${registrationLink}\n\nThis invitation expires in 7 days.\n\nBest regards,\nCareBrew Super Admin Team`;

    return this.sendEmail({ to: email, subject, html, text });
  }

  async sendInsuranceInvitationEmail(
    email: string,
    firstName: string,
    registrationLink: string,
  ): Promise<boolean> {
    const subject = `You're Invited to CareBrew – Complete Your Insurance Registration`;
    const html = `<!DOCTYPE html><html><head><style>
      body{font-family:Arial,sans-serif;line-height:1.6;color:#333;margin:0}
      .wrap{max-width:600px;margin:0 auto;padding:20px}
      .hdr{background:linear-gradient(135deg,#0369a1,#0284c7);color:#fff;padding:30px;text-align:center;border-radius:12px 12px 0 0}
      .badge{background:rgba(255,255,255,.2);padding:5px 14px;border-radius:20px;font-size:13px;font-weight:700;display:inline-block;margin:6px 0}
      .body{background:#f8fafc;padding:30px;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 12px 12px}
      .info{background:#fff;border:2px solid #0284c7;border-radius:10px;padding:20px;margin:20px 0}
      .crow{padding:10px 0;border-bottom:1px solid #f1f5f9}
      .crow:last-child{border-bottom:none}
      .clabel{font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:1px}
      .cval{font-size:16px;font-weight:700;color:#1e293b;background:#f8fafc;padding:3px 8px;border-radius:4px;display:inline-block;margin-top:3px}
      .cta{text-align:center;margin:24px 0}
      .cta a{background:linear-gradient(135deg,#0369a1,#0284c7);color:#fff;padding:14px 40px;text-decoration:none;border-radius:8px;font-size:16px;font-weight:700;display:inline-block}
      .expire{background:#fff7ed;border-left:4px solid #f97316;padding:14px;border-radius:0 8px 8px 0;margin:16px 0;font-size:14px}
      .steps{background:#fff;border-radius:8px;padding:16px 20px;margin:16px 0;border:1px solid #e2e8f0}
      .step{display:flex;align-items:flex-start;gap:12px;padding:7px 0}
      .snum{background:#0284c7;color:#fff;min-width:24px;height:24px;border-radius:50%;text-align:center;font-size:12px;font-weight:700;line-height:24px}
      .foot{text-align:center;margin-top:20px;color:#94a3b8;font-size:12px}
    </style></head><body>
    <div class="wrap">
      <div class="hdr">
        <h1 style="margin:0 0 8px;font-size:26px">CareBrew Healthcare</h1>
        <div class="badge">Insurance Portal</div>
        <p style="margin:8px 0 0;opacity:.85;font-size:14px">Invitation from CareBrew Super Admin</p>
      </div>
      <div class="body">
        <h2 style="margin-top:0">Hello ${firstName}!</h2>
        <p>You have been invited to join the CareBrew Insurance Portal. Click the button below to complete your registration and set up your profile.</p>
        <div class="info">
          <h3 style="margin:0 0 12px;color:#0369a1;font-size:12px;text-transform:uppercase;letter-spacing:1px">Invitation Details</h3>
          <div class="crow"><div class="clabel">Email</div><div class="cval">${email}</div></div>
        </div>
        <div class="cta">
          <a href="${registrationLink}">Complete Your Registration</a>
        </div>
        <div class="expire"><strong>This invitation expires in 7 days.</strong><br>If the link has expired, please contact your CareBrew administrator for a new invitation.</div>
        <div class="steps">
          <strong style="font-size:14px">What You'll Need:</strong>
          <div class="step"><div class="snum">1</div><div>Personal information and contact details</div></div>
          <div class="step"><div class="snum">2</div><div>Role and department information</div></div>
          <div class="step"><div class="snum">3</div><div>Create a secure password for your account</div></div>
        </div>
        <p style="font-size:13px;color:#64748b">If you didn't expect this invitation, you can safely ignore this email.</p>
        <p>Questions? Contact CareBrew support.<br><br>Best regards,<br><strong>The CareBrew Super Admin Team</strong></p>
      </div>
      <div class="foot">
        <p>&copy; ${new Date().getFullYear()} CareBrew Healthcare Platform. All rights reserved.</p>
        <p>Automated invitation — please do not reply.</p>
      </div>
    </div></body></html>`;

    const text = `Hello ${firstName}!\n\nYou have been invited to join the CareBrew Insurance Portal.\n\nComplete your registration here: ${registrationLink}\n\nThis invitation expires in 7 days.\n\nBest regards,\nCareBrew Super Admin Team`;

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
