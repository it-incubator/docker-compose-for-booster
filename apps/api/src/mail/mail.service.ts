import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, type Transporter } from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transport: Transporter;

  constructor(private readonly config: ConfigService) {
    this.transport = createTransport({
      host: config.get('SMTP_HOST', 'localhost'),
      port: Number(config.get('SMTP_PORT', 1025)),
      secure: false,
    });
  }

  /** Never throws: a mail failure must not break the delete itself. */
  async sendBoardDeleted(boardTitle: string, tasksCount: number): Promise<void> {
    try {
      await this.transport.sendMail({
        from: this.config.get('MAIL_FROM', 'taskmanager@example.com'),
        to: this.config.get('MAIL_TO', 'owner@example.com'),
        subject: `Board deleted: ${boardTitle}`,
        text: `Board "${boardTitle}" was deleted together with ${tasksCount} task(s).`,
      });
    } catch (error) {
      this.logger.error(`Failed to send board-deleted mail: ${String(error)}`);
    }
  }
}
