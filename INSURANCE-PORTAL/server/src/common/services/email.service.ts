import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter;

  constructor(private readonly configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('SMTP_HOST', 'smtp.gmail.com'),
      port: this.configService.get<number>('SMTP_PORT', 587),
      secure: false, // true for 465, false for other ports
      auth: {
        user: this.configService.get<string>('SMTP_USER'),
        pass: this.configService.get<string>('SMTP_PASSWORD'),
      },
    });
  }

  async sendMail(to: string, subject: string, html: string): Promise<boolean> {
    try {
      const info = await this.transporter.sendMail({
        from: this.configService.get<string>('FROM_EMAIL', 'insurance@carebrew.com'),
        to,
        subject,
        html,
      });

      this.logger.log(`Email sent to ${to}: ${info.messageId}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to send email to ${to}:`, error.message);
      return false;
    }
  }

  async sendClaimApproved(claim: any, user: any): Promise<boolean> {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #4CAF50; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
            .content { background-color: #f9f9f9; padding: 20px; border-radius: 0 0 5px 5px; }
            .amount { font-size: 24px; font-weight: bold; color: #4CAF50; margin: 10px 0; }
            .footer { margin-top: 20px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 12px; color: #777; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Claim Approved</h1>
            </div>
            <div class="content">
              <p>Dear ${user.firstName} ${user.lastName},</p>
              <p>We are pleased to inform you that your claim has been approved.</p>

              <h3>Claim Details:</h3>
              <ul>
                <li><strong>Claim Number:</strong> ${claim.claimNumber}</li>
                <li><strong>Patient Name:</strong> ${claim.patientName}</li>
                <li><strong>Procedure:</strong> ${claim.procedure}</li>
                <li><strong>Claimed Amount:</strong> $${parseFloat(claim.claimedAmount).toFixed(2)}</li>
              </ul>

              <div class="amount">
                Approved Amount: $${parseFloat(claim.approvedAmount || claim.claimedAmount).toFixed(2)}
              </div>

              <p>Payment will be processed shortly and you will receive a confirmation email once completed.</p>

              <p>If you have any questions, please contact our support team.</p>

              <p>Best regards,<br>CareBrew Insurance Team</p>
            </div>
            <div class="footer">
              <p>This is an automated email. Please do not reply to this message.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    return await this.sendMail(user.email, `Claim Approved - ${claim.claimNumber}`, html);
  }

  async sendClaimRejected(claim: any, user: any): Promise<boolean> {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #f44336; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
            .content { background-color: #f9f9f9; padding: 20px; border-radius: 0 0 5px 5px; }
            .reason { background-color: #fff3cd; padding: 15px; border-left: 4px solid #ffc107; margin: 15px 0; }
            .footer { margin-top: 20px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 12px; color: #777; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Claim Rejected</h1>
            </div>
            <div class="content">
              <p>Dear ${user.firstName} ${user.lastName},</p>
              <p>We regret to inform you that your claim has been rejected.</p>

              <h3>Claim Details:</h3>
              <ul>
                <li><strong>Claim Number:</strong> ${claim.claimNumber}</li>
                <li><strong>Patient Name:</strong> ${claim.patientName}</li>
                <li><strong>Procedure:</strong> ${claim.procedure}</li>
                <li><strong>Claimed Amount:</strong> $${parseFloat(claim.claimedAmount).toFixed(2)}</li>
              </ul>

              <div class="reason">
                <h4>Rejection Reason:</h4>
                <p>${claim.rejectionReason || 'Not specified'}</p>
              </div>

              <p>If you believe this decision was made in error or if you have additional documentation to support your claim, please contact our claims department for further assistance.</p>

              <p>Best regards,<br>CareBrew Insurance Team</p>
            </div>
            <div class="footer">
              <p>This is an automated email. Please do not reply to this message.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    return await this.sendMail(user.email, `Claim Rejected - ${claim.claimNumber}`, html);
  }

  async sendFraudAlert(alert: any, reviewers: any[]): Promise<boolean> {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #ff5722; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
            .content { background-color: #f9f9f9; padding: 20px; border-radius: 0 0 5px 5px; }
            .alert { background-color: #ffebee; padding: 15px; border-left: 4px solid #f44336; margin: 15px 0; }
            .score { font-size: 24px; font-weight: bold; color: #ff5722; margin: 10px 0; }
            .footer { margin-top: 20px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 12px; color: #777; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>⚠️ Fraud Alert - ${alert.riskLevel?.toUpperCase()}</h1>
            </div>
            <div class="content">
              <p>A claim has been flagged for potential fraud.</p>

              <div class="alert">
                <h3>Alert Details:</h3>
                <ul>
                  <li><strong>Claim Number:</strong> ${alert.claim?.claimNumber || 'N/A'}</li>
                  <li><strong>Risk Level:</strong> ${alert.riskLevel?.toUpperCase()}</li>
                  <li><strong>Detection Type:</strong> ${alert.detectionType}</li>
                  <li><strong>Detected At:</strong> ${new Date(alert.detectedAt).toLocaleString()}</li>
                </ul>

                <div class="score">
                  Risk Score: ${alert.riskScore}/100
                </div>
              </div>

              <h4>Detection Reasons:</h4>
              <p>${alert.reason || 'Multiple fraud indicators detected'}</p>

              <p><strong>Action Required:</strong> This claim requires immediate investigation. Please review the claim details in the system and take appropriate action.</p>

              <p>Best regards,<br>CareBrew Insurance Fraud Detection System</p>
            </div>
            <div class="footer">
              <p>This is an automated fraud alert. Please investigate immediately.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    const promises = reviewers.map((reviewer) =>
      this.sendMail(reviewer.email, `🚨 Fraud Alert - ${alert.riskLevel?.toUpperCase()}`, html),
    );

    try {
      await Promise.all(promises);
      return true;
    } catch (error) {
      this.logger.error('Failed to send fraud alert emails:', error.message);
      return false;
    }
  }

  async sendPaymentProcessed(payment: any, user: any): Promise<boolean> {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #2196F3; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
            .content { background-color: #f9f9f9; padding: 20px; border-radius: 0 0 5px 5px; }
            .amount { font-size: 28px; font-weight: bold; color: #2196F3; margin: 15px 0; text-align: center; }
            .receipt { background-color: white; padding: 15px; border: 1px solid #ddd; margin: 15px 0; }
            .footer { margin-top: 20px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 12px; color: #777; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Payment Processed</h1>
            </div>
            <div class="content">
              <p>Dear ${user.firstName} ${user.lastName},</p>
              <p>Your payment has been successfully processed.</p>

              <div class="amount">
                $${parseFloat(payment.amount).toFixed(2)}
              </div>

              <div class="receipt">
                <h3>Payment Receipt</h3>
                <ul style="list-style: none; padding: 0;">
                  <li><strong>Payment Number:</strong> ${payment.paymentNumber}</li>
                  <li><strong>Claim Number:</strong> ${payment.claim?.claimNumber || 'N/A'}</li>
                  <li><strong>Payment Method:</strong> ${payment.method?.toUpperCase()}</li>
                  <li><strong>Status:</strong> ${payment.status?.toUpperCase()}</li>
                  <li><strong>Processed Date:</strong> ${new Date(payment.processedAt || new Date()).toLocaleDateString()}</li>
                  ${payment.transactionId ? `<li><strong>Transaction ID:</strong> ${payment.transactionId}</li>` : ''}
                </ul>
              </div>

              <p>The payment has been sent to the designated recipient. Please allow 3-5 business days for the funds to be reflected in the account.</p>

              <p>If you have any questions or concerns regarding this payment, please contact our payment support team.</p>

              <p>Best regards,<br>CareBrew Insurance Payment Team</p>
            </div>
            <div class="footer">
              <p>This is an automated email. Please do not reply to this message.</p>
              <p>Keep this email for your records.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    return await this.sendMail(user.email, `Payment Processed - ${payment.paymentNumber}`, html);
  }

  async sendPreAuthApproved(preAuth: any, user: any): Promise<boolean> {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #009688; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
            .content { background-color: #f9f9f9; padding: 20px; border-radius: 0 0 5px 5px; }
            .auth-number { font-size: 28px; font-weight: bold; color: #009688; margin: 15px 0; text-align: center; background: white; padding: 15px; border-radius: 5px; }
            .validity { background-color: #e8f5e9; padding: 15px; border-left: 4px solid #4caf50; margin: 15px 0; }
            .footer { margin-top: 20px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 12px; color: #777; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Pre-Authorization Approved</h1>
            </div>
            <div class="content">
              <p>Dear ${user.firstName} ${user.lastName},</p>
              <p>Your pre-authorization request has been approved.</p>

              <div class="auth-number">
                Authorization #: ${preAuth.authorizationNumber}
              </div>

              <h3>Authorization Details:</h3>
              <ul>
                <li><strong>Patient Name:</strong> ${preAuth.patientName}</li>
                <li><strong>Procedure:</strong> ${preAuth.requestedProcedure}</li>
                <li><strong>Estimated Cost:</strong> $${parseFloat(preAuth.estimatedCost).toFixed(2)}</li>
                <li><strong>Approved Amount:</strong> $${parseFloat(preAuth.approvedAmount || preAuth.estimatedCost).toFixed(2)}</li>
              </ul>

              <div class="validity">
                <h4>Validity Period:</h4>
                <p><strong>Valid From:</strong> ${new Date(preAuth.validFrom || new Date()).toLocaleDateString()}</p>
                <p><strong>Valid Until:</strong> ${new Date(preAuth.validUntil || new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)).toLocaleDateString()}</p>
              </div>

              <p><strong>Important:</strong> Please provide this authorization number to your healthcare provider before receiving the treatment. This authorization is valid only for the specified procedure and within the validity period.</p>

              <p>If you have any questions, please contact our pre-authorization team.</p>

              <p>Best regards,<br>CareBrew Insurance Pre-Authorization Team</p>
            </div>
            <div class="footer">
              <p>This is an automated email. Please do not reply to this message.</p>
              <p>Please keep this authorization for your records.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    return await this.sendMail(user.email, `Pre-Authorization Approved - ${preAuth.authorizationNumber}`, html);
  }
}
