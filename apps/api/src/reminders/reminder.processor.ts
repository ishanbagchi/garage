import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { PrismaService } from '../prisma.service';
import { EmailService } from './email.service';

export interface ReminderJobData {
  documentId: string;
  daysBefore: number;
}

const DOC_TYPE_LABEL: Record<string, string> = {
  LICENSE: 'Driving License',
  RC: 'Registration Certificate',
  INSURANCE: 'Insurance Policy',
  PUC: 'PUC Certificate',
};

@Processor('reminder-jobs')
export class ReminderProcessor {
  private readonly logger = new Logger(ReminderProcessor.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly email: EmailService,
  ) {}

  @Process()
  async handle(job: Job<ReminderJobData>): Promise<void> {
    const { documentId, daysBefore } = job.data;

    const doc = await this.prisma.document.findUnique({
      where: { id: documentId },
      include: {
        vehicle: { include: { user: true } },
        reminderLogs: { where: { daysBefore } },
      },
    });

    if (!doc || !doc.expiryDate) return;
    if (doc.reminderLogs.length > 0) {
      this.logger.log(`Reminder already sent for doc ${documentId} at ${daysBefore}d — skipping`);
      return;
    }

    const vehicleName = [doc.vehicle.make, doc.vehicle.model, doc.vehicle.regNumber]
      .filter(Boolean)
      .join(' ') || doc.vehicle.regNumber;

    await this.email.sendRenewalReminder({
      to: doc.vehicle.user.email,
      userName: doc.vehicle.user.name,
      vehicleName,
      docType: DOC_TYPE_LABEL[doc.type] ?? doc.type,
      expiryDate: doc.expiryDate,
      daysLeft: daysBefore,
    });

    await this.prisma.reminderLog.create({
      data: { documentId, daysBefore },
    });

    this.logger.log(`Sent ${daysBefore}d reminder for doc ${documentId} to ${doc.vehicle.user.email}`);
  }
}
