import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;
  private logger = new Logger(MailService.name);

  constructor(private config: ConfigService) {
    const user = this.config.get<string>('GMAIL_USER');
    const pass = this.config.get<string>('GMAIL_APP_PASSWORD');

    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
      secure: true,
      tls: {
        rejectUnauthorized: false,
      },
    });
  }

  async sendVerificationEmail(email: string, username: string, token: string) {
    const baseUrl = this.config.get<string>('APP_BASE_URL') || 'http://localhost:3000';
    const verifyUrl = `${baseUrl}/user/verify-email/${encodeURIComponent(username)}/${token}`;

    const mailOptions: nodemailer.SendMailOptions = {
      from: this.config.get<string>('MAIL_FROM'),
      to: email,
      subject: 'Hesabınızı doğrulayın',
      text: `Doğrulamak için şu bağlantıya tıklayın: ${verifyUrl}`,
      html: `
        <p>Merhaba ${username},</p>
        <p>Hesabınızı doğrulamak için aşağıdaki bağlantıya tıklayın:</p>
        <p><a href="${verifyUrl}">${verifyUrl}</a></p>
        <p>Eğer bu kaydı siz oluşturmadıysanız bu e-postayı yok sayın.</p>
      `,
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      this.logger.log(`Verification email sent: ${info.messageId}`);
      return info;
    } catch (error) {
      this.logger.error('Failed to send verification email', error);
      throw error;
    }
  }
}
