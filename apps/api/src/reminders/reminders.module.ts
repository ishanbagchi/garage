import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';
import { EmailService } from './email.service';
import { ReminderProcessor } from './reminder.processor';
import { ReminderScheduler } from './reminder.scheduler';

@Module({
  imports: [
    BullModule.registerQueue({ name: 'reminder-jobs' }),
  ],
  providers: [ReminderScheduler, ReminderProcessor, EmailService],
})
export class RemindersModule {}
