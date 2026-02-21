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

  async sendHospitalInvitationEmail(
    adminEmail: string,
    firstName: string,
    hospitalName: string,
    loginEmail: string,
    password: string,
  ): Promise<boolean> {
    const portalUrl =
      this.configService.get('HOSPITAL_PORTAL_URL') ||
      'https://hospital-admin.carebrew.com';
    const subject = `You're Invited to CareBrew – Hospital Admin Portal`;
    const html = `<!DOCTYPE html><html><head><style>
      body{font-family:Arial,sans-serif;line-height:1.6;color:#333;margin:0}
      .wrap{max-width:600px;margin:0 auto;padding:20px}
      .hdr{background:linear-gradient(135deg,#1e40af,#1d4ed8);color:#fff;padding:30px;text-align:center;border-radius:12px 12px 0 0}
      .badge{background:rgba(255,255,255,.2);padding:5px 14px;border-radius:20px;font-size:13px;font-weight:700;display:inline-block;margin:6px 0}
      .body{background:#f8fafc;padding:30px;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 12px 12px}
      .creds{background:#fff;border:2px solid #3b82f6;border-radius:10px;padding:20px;margin:20px 0}
      .crow{padding:10px 0;border-bottom:1px solid #f1f5f9}
      .crow:last-child{border-bottom:none}
      .clabel{font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:1px}
      .cval{font-size:16px;font-weight:700;color:#1e293b;font-family:monospace;background:#f8fafc;padding:3px 8px;border-radius:4px;display:inline-block;margin-top:3px}
      .purl{background:#f0fdf4;border:2px solid #22c55e;border-radius:10px;padding:16px;margin:16px 0;text-align:center}
      .purl a{color:#16a34a;font-weight:700;font-size:16px}
      .pend{background:#fff7ed;border-left:4px solid #f97316;padding:14px;border-radius:0 8px 8px 0;margin:16px 0;font-size:14px}
      .steps{background:#fff;border-radius:8px;padding:16px 20px;margin:16px 0;border:1px solid #e2e8f0}
      .step{display:flex;align-items:flex-start;gap:12px;padding:7px 0}
      .snum{background:#3b82f6;color:#fff;min-width:24px;height:24px;border-radius:50%;text-align:center;font-size:12px;font-weight:700;line-height:24px}
      .warn{background:#fefce8;border-left:4px solid #eab308;padding:12px 16px;border-radius:0 8px 8px 0;margin:16px 0;font-size:13px}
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
        <p>Your hospital <strong>${hospitalName}</strong> has been registered on CareBrew. Use the credentials below to access the <strong>Hospital Admin Portal</strong>.</p>
        <div class="creds">
          <h3 style="margin:0 0 12px;color:#1e40af;font-size:12px;text-transform:uppercase;letter-spacing:1px">Your Login Credentials</h3>
          <div class="crow"><div class="clabel">Login Email</div><div class="cval">${loginEmail}</div></div>
          <div class="crow"><div class="clabel">Temporary Password</div><div class="cval">${password}</div></div>
        </div>
        <div class="purl">
          <p style="margin:0 0 6px;font-size:11px;color:#64748b;text-transform:uppercase;letter-spacing:1px">Hospital Admin Portal</p>
          <a href="${portalUrl}">${portalUrl}</a>
        </div>
        <div class="pend"><strong>Account Status: Pending Approval</strong><br>Your account awaits Super Admin review. You'll receive a confirmation email once activated.</div>
        <div class="steps">
          <strong style="font-size:14px">Next Steps After Approval:</strong>
          <div class="step"><div class="snum">1</div><div>Visit the Hospital Admin Portal using the URL above</div></div>
          <div class="step"><div class="snum">2</div><div>Log in with your email and temporary password</div></div>
          <div class="step"><div class="snum">3</div><div>Change your password immediately</div></div>
          <div class="step"><div class="snum">4</div><div>Complete your hospital profile and add medical staff</div></div>
        </div>
        <div class="warn"><strong>Security Notice:</strong> Change your password on first login. Keep credentials confidential.</div>
        <p>Questions? Contact CareBrew support.<br><br>Best regards,<br><strong>The CareBrew Super Admin Team</strong></p>
      </div>
      <div class="foot">
        <p>&copy; ${new Date().getFullYear()} CareBrew Healthcare Platform. All rights reserved.</p>
        <p>Automated invitation — please do not reply.</p>
      </div>
    </div></body></html>`;

    const text = `Hello ${firstName}!\n\nYour hospital ${hospitalName} is registered on CareBrew.\n\nLogin Email: ${loginEmail}\nTemporary Password: ${password}\nPortal URL: ${portalUrl}\n\nYour account is PENDING APPROVAL. You'll get a confirmation email once activated.\n\nNext Steps (after approval):\n1. Visit the portal URL above\n2. Log in with your credentials\n3. Change your password immediately\n4. Complete your hospital profile\n\nBest regards,\nCareBrew Super Admin Team`;

    return this.sendEmail({ to: adminEmail, subject, html, text });
  }

  async sendDoctorInvitationEmail(
    doctorEmail: string,
    firstName: string,
    specialization: string,
    loginEmail: string,
    password: string,
  ): Promise<boolean> {
    const portalUrl =
      this.configService.get('DOCTOR_PORTAL_URL') ||
      'https://doctor.carebrew.com';
    const subject = `You're Invited to CareBrew – Doctor Portal`;
    const html = `<!DOCTYPE html><html><head><style>
      body{font-family:Arial,sans-serif;line-height:1.6;color:#333;margin:0}
      .wrap{max-width:600px;margin:0 auto;padding:20px}
      .hdr{background:linear-gradient(135deg,#065f46,#047857);color:#fff;padding:30px;text-align:center;border-radius:12px 12px 0 0}
      .badge{background:rgba(255,255,255,.2);padding:5px 14px;border-radius:20px;font-size:13px;font-weight:700;display:inline-block;margin:6px 0}
      .body{background:#f8fafc;padding:30px;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 12px 12px}
      .creds{background:#fff;border:2px solid #10b981;border-radius:10px;padding:20px;margin:20px 0}
      .crow{padding:10px 0;border-bottom:1px solid #f1f5f9}
      .crow:last-child{border-bottom:none}
      .clabel{font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:1px}
      .cval{font-size:16px;font-weight:700;color:#1e293b;font-family:monospace;background:#f8fafc;padding:3px 8px;border-radius:4px;display:inline-block;margin-top:3px}
      .purl{background:#f0fdf4;border:2px solid #22c55e;border-radius:10px;padding:16px;margin:16px 0;text-align:center}
      .purl a{color:#16a34a;font-weight:700;font-size:16px}
      .pend{background:#fff7ed;border-left:4px solid #f97316;padding:14px;border-radius:0 8px 8px 0;margin:16px 0;font-size:14px}
      .steps{background:#fff;border-radius:8px;padding:16px 20px;margin:16px 0;border:1px solid #e2e8f0}
      .step{display:flex;align-items:flex-start;gap:12px;padding:7px 0}
      .snum{background:#10b981;color:#fff;min-width:24px;height:24px;border-radius:50%;text-align:center;font-size:12px;font-weight:700;line-height:24px}
      .warn{background:#fefce8;border-left:4px solid #eab308;padding:12px 16px;border-radius:0 8px 8px 0;margin:16px 0;font-size:13px}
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
        <p>You have been registered as a <strong>${specialization || 'Medical Professional'}</strong> on CareBrew. Use the credentials below to access the <strong>Doctor Portal</strong>.</p>
        <div class="creds">
          <h3 style="margin:0 0 12px;color:#065f46;font-size:12px;text-transform:uppercase;letter-spacing:1px">Your Login Credentials</h3>
          <div class="crow"><div class="clabel">Login Email</div><div class="cval">${loginEmail}</div></div>
          <div class="crow"><div class="clabel">Temporary Password</div><div class="cval">${password}</div></div>
        </div>
        <div class="purl">
          <p style="margin:0 0 6px;font-size:11px;color:#64748b;text-transform:uppercase;letter-spacing:1px">Doctor Portal</p>
          <a href="${portalUrl}">${portalUrl}</a>
        </div>
        <div class="pend"><strong>Account Status: Pending Approval</strong><br>Your account awaits Super Admin review. You'll receive a confirmation email once activated.</div>
        <div class="steps">
          <strong style="font-size:14px">Next Steps After Approval:</strong>
          <div class="step"><div class="snum">1</div><div>Visit the Doctor Portal using the URL above</div></div>
          <div class="step"><div class="snum">2</div><div>Log in with your email and temporary password</div></div>
          <div class="step"><div class="snum">3</div><div>Change your password immediately</div></div>
          <div class="step"><div class="snum">4</div><div>Complete your profile and set your availability</div></div>
        </div>
        <div class="warn"><strong>Security Notice:</strong> Change your password on first login. Keep credentials confidential.</div>
        <p>Questions? Contact CareBrew support.<br><br>Best regards,<br><strong>The CareBrew Super Admin Team</strong></p>
      </div>
      <div class="foot">
        <p>&copy; ${new Date().getFullYear()} CareBrew Healthcare Platform. All rights reserved.</p>
        <p>Automated invitation — please do not reply.</p>
      </div>
    </div></body></html>`;

    const text = `Hello Dr. ${firstName}!\n\nYou have been registered as a ${specialization || 'Medical Professional'} on CareBrew.\n\nLogin Email: ${loginEmail}\nTemporary Password: ${password}\nPortal URL: ${portalUrl}\n\nYour account is PENDING APPROVAL.\n\nBest regards,\nCareBrew Super Admin Team`;

    return this.sendEmail({ to: doctorEmail, subject, html, text });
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
