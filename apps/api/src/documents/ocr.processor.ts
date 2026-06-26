import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { PrismaService } from '../prisma.service';
import { StorageService } from '../storage/storage.service';
import { OcrService, RcExtractedData } from '../ocr/ocr.service';
import { DocumentEventsService } from './document-events.service';

export const OCR_QUEUE = 'ocr';

export interface OcrJobData {
  documentId: string;
  fileKey: string;
  mimeType: string;
  docType: string;
}

@Processor(OCR_QUEUE)
export class OcrProcessor {
  private readonly logger = new Logger(OcrProcessor.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    private readonly ocr: OcrService,
    private readonly events: DocumentEventsService,
  ) {}

  @Process()
  async handle(job: Job<OcrJobData>) {
    const { documentId, fileKey, mimeType, docType } = job.data;

    if (!this.ocr.isAvailable) {
      await this.prisma.document.update({
        where: { id: documentId },
        data: { ocrStatus: 'done' },
      });
      this.events.emit(documentId, { ocrStatus: 'done', docNumber: null, issueDate: null, expiryDate: null, issuingAuthority: null, extractedData: null });
      return;
    }

    this.logger.log(`Processing OCR for document ${documentId}`);

    try {
      const buffer = await this.storage.getBuffer(fileKey);
      const fields = await this.ocr.extractFields(buffer, mimeType, docType);

      const doc = await this.prisma.document.update({
        where: { id: documentId },
        data: {
          docNumber: fields.docNumber,
          issueDate: fields.issueDate ? new Date(fields.issueDate) : null,
          expiryDate: fields.expiryDate ? new Date(fields.expiryDate) : null,
          issuingAuthority: fields.issuingAuthority,
          extractedData: fields.extractedData as object,
          ocrStatus: 'done',
        },
        include: { vehicle: true },
      });

      if (docType === 'RC') {
        await this.backfillVehicleFromRc(doc.vehicleId, fields.extractedData as RcExtractedData);
      }

      this.events.emit(documentId, {
        ocrStatus: 'done',
        docNumber: doc.docNumber,
        issueDate: doc.issueDate?.toISOString() ?? null,
        expiryDate: doc.expiryDate?.toISOString() ?? null,
        issuingAuthority: doc.issuingAuthority,
        extractedData: doc.extractedData as object | null,
      });
      this.logger.log(`OCR complete for document ${documentId}`);
    } catch (err) {
      this.logger.error(`OCR failed for document ${documentId}`, err);
      await this.prisma.document.update({
        where: { id: documentId },
        data: { ocrStatus: 'failed' },
      });
      this.events.emit(documentId, { ocrStatus: 'failed', docNumber: null, issueDate: null, expiryDate: null, issuingAuthority: null, extractedData: null });
    }
  }

  private async backfillVehicleFromRc(vehicleId: string, data: RcExtractedData) {
    const vehicle = await this.prisma.vehicle.findUnique({ where: { id: vehicleId } });
    if (!vehicle) return;

    const patch: Record<string, unknown> = {};
    if (!vehicle.make && data.make) patch['make'] = data.make;
    if (!vehicle.model && data.model) patch['model'] = data.model;
    if (!vehicle.year && data.year) patch['year'] = data.year;
    if (!vehicle.fuelType && data.fuelType) patch['fuelType'] = data.fuelType;
    if (!(vehicle as any).ownerName && data.ownerName) patch['ownerName'] = data.ownerName;

    if (Object.keys(patch).length > 0) {
      await this.prisma.vehicle.update({ where: { id: vehicleId }, data: patch });
      this.logger.log(`Auto-filled vehicle ${vehicleId} from RC: ${JSON.stringify(patch)}`);
    }
  }
}
