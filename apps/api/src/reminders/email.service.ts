import { Injectable, Logger } from '@nestjs/common';
import { Resend } from 'resend';

export interface RenewalReminderPayload {
  to: string;
  userName: string | null;
  vehicleName: string;
  docType: string;
  expiryDate: Date;
  daysLeft: number;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly resend = new Resend(process.env.RESEND_API_KEY);
  private readonly from = process.env.FROM_EMAIL ?? 'onboarding@resend.dev';

  async sendRenewalReminder(payload: RenewalReminderPayload): Promise<void> {
    const { to, userName, vehicleName, docType, expiryDate, daysLeft } = payload;
    const formattedDate = expiryDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    const greeting = userName ? `Hi ${userName}` : 'Hi there';
    const urgency = daysLeft <= 3 ? 'urgent' : daysLeft <= 15 ? 'soon' : 'upcoming';

    const { error } = await this.resend.emails.send({
      from: this.from,
      to,
      subject: `[Garage] ${docType} for ${vehicleName} expires in ${daysLeft} day${daysLeft === 1 ? '' : 's'}`,
      html: `
        <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; color: #111;">
          <h2 style="margin-bottom: 4px;">Document renewal reminder</h2>
          <p style="color: #555; margin-top: 0;">${urgency === 'urgent' ? '🔴 Action required' : urgency === 'soon' ? '🟡 Renew soon' : '🟢 Heads up'}</p>
          <p>${greeting},</p>
          <p>
            Your <strong>${docType}</strong> for <strong>${vehicleName}</strong> expires on
            <strong>${formattedDate}</strong> — that's <strong>${daysLeft} day${daysLeft === 1 ? '' : 's'} away</strong>.
          </p>
          <p>Log in to Garage to update the document once renewed.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 24px 0;" />
          <p style="font-size: 12px; color: #999;">You're receiving this because you have an active vehicle in Garage.</p>
        </div>
      `,
    });

    if (error) {
      this.logger.error(`Failed to send reminder to ${to}: ${JSON.stringify(error)}`);
      throw new Error(`Resend error: ${error.message}`);
    }
  }
}
