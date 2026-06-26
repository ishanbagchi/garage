import { InjectQueue } from '@nestjs/bull';
import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Queue } from 'bull';
import { PrismaService } from '../prisma.service';
import { ReminderJobData } from './reminder.processor';

const THRESHOLDS = [30, 15, 3];

@Injectable()
export class ReminderScheduler {
  private readonly logger = new Logger(ReminderScheduler.name);

  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue('reminder-jobs') private readonly queue: Queue<ReminderJobData>,
  ) {}

  // Runs daily at 08:00 IST (02:30 UTC)
  @Cron('30 2 * * *')
  async checkExpiringDocuments(): Promise<void> {
    this.logger.log('Running renewal reminder check');

    const now = new Date();
    const in30 = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const docs = await this.prisma.document.findMany({
      where: {
        confirmed: true,
        expiryDate: { gte: now, lte: in30 },
      },
      include: { reminderLogs: true },
    });

    let enqueued = 0;
    for (const doc of docs) {
      if (!doc.expiryDate) continue;
      const msLeft = doc.expiryDate.getTime() - now.getTime();
      const daysLeft = Math.ceil(msLeft / (1000 * 60 * 60 * 24));
      const sentThresholds = new Set(doc.reminderLogs.map((r) => r.daysBefore));

      for (const threshold of THRESHOLDS) {
        if (daysLeft <= threshold && !sentThresholds.has(threshold)) {
          await this.queue.add({ documentId: doc.id, daysBefore: threshold });
          enqueued++;
        }
      }
    }

    this.logger.log(`Enqueued ${enqueued} reminder job(s)`);
  }
}
