import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { JwtModule } from '@nestjs/jwt';
import { DocumentsController } from './documents.controller';
import { DocumentsService } from './documents.service';
import { OcrProcessor, OCR_QUEUE } from './ocr.processor';
import { DocumentEventsService } from './document-events.service';

@Module({
  imports: [
    BullModule.registerQueue({ name: OCR_QUEUE }),
    JwtModule.register({ secret: process.env.JWT_SECRET || 'changeme' }),
  ],
  controllers: [DocumentsController],
  providers: [DocumentsService, OcrProcessor, DocumentEventsService],
})
export class DocumentsModule {}
