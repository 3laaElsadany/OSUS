import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
const nodemailer = require('nodemailer');

@Injectable()
export class EmailService {
  private transporter;
  constructor(private readonly configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: this.configService.get('EMAIL_USER'),
        pass: this.configService.get('EMAIL_PASS'),
      },
    });
  }

  async sendEmail({ email }, subject, html): Promise<boolean> {
    try {
      const mailOptions = {
        from: this.configService.get('EMAIL_USER'),
        to: email,
        subject,
        html,
      };
      const info = await this.transporter.sendMail(mailOptions);
      console.log('Email sent successfully:', info.response);
      return true;
    } catch (error) {
      console.error('Error sending email:', error);
      throw false;
    }
  }
}
