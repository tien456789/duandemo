/* eslint-disable prettier/prettier */
import nodemailer from 'nodemailer';

export interface EmailOptions {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async sendEmail(options: EmailOptions): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: process.env.SMTP_FROM || '"CSKH.CHAT Support" <noreply@example.com>',
        to: options.to,
        subject: options.subject,
        text: options.text,
        html: options.html,
      });
    } catch (error) {
      console.error('Error sending email:', error);
      throw new Error('Failed to send email');
    }
  }

  async sendVerificationCode(email: string, code: string, type: string): Promise<void> {
    const subject = this.getSubjectByType(type);
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Mã xác minh của bạn</h2>
        <p>Xin chào,</p>
        <p>Đây là mã xác minh của bạn:</p>
        <div style="background-color: #f0f0f0; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; margin: 20px 0;">
          ${code}
        </div>
        <p>Mã này sẽ hết hạn sau 15 phút.</p>
        <p>Nếu bạn không yêu cầu mã này, vui lòng bỏ qua email này.</p>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
        <p style="color: #888; font-size: 12px;">Email này được gửi tự động, vui lòng không trả lời.</p>
      </div>
    `;

    await this.sendEmail({
      to: email,
      subject,
      html,
    });
  }

  async sendPasswordResetEmail(email: string, code: string): Promise<void> {
    await this.sendVerificationCode(email, code, 'PASSWORD_RESET');
  }

  async sendEmailChangeVerification(email: string, code: string): Promise<void> {
    await this.sendVerificationCode(email, code, 'EMAIL_CHANGE');
  }

  async sendEmailVerification(email: string, code: string): Promise<void> {
    await this.sendVerificationCode(email, code, 'EMAIL_VERIFICATION');
  }

  private getSubjectByType(type: string): string {
    switch (type) {
      case 'PASSWORD_RESET':
        return 'Đặt lại mật khẩu - Mã xác minh';
      case 'EMAIL_CHANGE':
        return 'Thay đổi email - Mã xác minh';
      case 'EMAIL_VERIFICATION':
        return 'Xác minh email - Mã xác minh';
      default:
        return 'Mã xác minh';
    }
  }

  // Generate random 6-digit code
  generateVerificationCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }
}

export default new EmailService();

