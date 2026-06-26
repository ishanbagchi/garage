import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { PrismaService } from '../prisma.service';
import { StorageService } from '../storage/storage.service';
import { OCR_QUEUE, OcrJobData } from './ocr.processor';

export interface ConfirmDto {
  docNumber?: string;
  issueDate?: string;
  expiryDate?: string;
  issuingAuthority?: string;
  extractedData?: Record<string, unknown>;
  // RC vehicle fields the user may correct in the modal
  vehicleMake?: string;
  vehicleModel?: string;
  vehicleYear?: number;
  vehicleFuelType?: string;
  vehicleOwnerName?: string;
}

@Injectable()
export class DocumentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    @InjectQueue(OCR_QUEUE) private readonly ocrQueue: Queue,
  ) {}

  async findAll(userId: string, vehicleId: string) {
    await this.assertOwnership(userId, vehicleId);
    const docs = await this.prisma.document.findMany({
      where: { vehicleId },
      orderBy: { uploadedAt: 'desc' },
    });
    return Promise.all(docs.map((d) => this.withSignedUrl(d)));
  }

  async upload(
    userId: string,
    vehicleId: string,
    file: Express.Multer.File,
    docType: string,
  ) {
    await this.assertOwnership(userId, vehicleId);

    const fileKey = await this.storage.upload(file.buffer, file.originalname, file.mimetype);

    const doc = await this.prisma.document.create({
      data: {
        vehicleId,
        type: docType as any,
        fileKey,
        mimeType: file.mimetype,
        ocrStatus: 'pending',
      },
    });

    const jobData: OcrJobData = {
      documentId: doc.id,
      fileKey,
      mimeType: file.mimetype,
      docType,
    };
    await this.ocrQueue.add(jobData, { attempts: 3, backoff: { type: 'exponential', delay: 5000 } });

    return this.withSignedUrl(doc);
  }

  async confirm(userId: string, documentId: string, dto: ConfirmDto) {
    const doc = await this.prisma.document.findUnique({
      where: { id: documentId },
      include: { vehicle: true },
    });
    if (!doc) throw new NotFoundException();
    if (doc.vehicle.userId !== userId) throw new ForbiddenException();

    const updated = await this.prisma.document.update({
      where: { id: documentId },
      data: {
        docNumber: dto.docNumber ?? doc.docNumber,
        issueDate: dto.issueDate ? new Date(dto.issueDate) : doc.issueDate,
        expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : doc.expiryDate,
        issuingAuthority: dto.issuingAuthority ?? doc.issuingAuthority,
        extractedData: dto.extractedData !== undefined
          ? (dto.extractedData as Prisma.InputJsonValue)
          : (doc.extractedData ?? Prisma.JsonNull),
        confirmed: true,
      },
    });

    if (doc.type === 'RC') {
      const vehiclePatch: Record<string, unknown> = {};
      if (dto.vehicleMake !== undefined) vehiclePatch['make'] = dto.vehicleMake || null;
      if (dto.vehicleModel !== undefined) vehiclePatch['model'] = dto.vehicleModel || null;
      if (dto.vehicleYear !== undefined) vehiclePatch['year'] = dto.vehicleYear || null;
      if (dto.vehicleFuelType !== undefined) vehiclePatch['fuelType'] = dto.vehicleFuelType || null;
      if (dto.vehicleOwnerName !== undefined) vehiclePatch['ownerName'] = dto.vehicleOwnerName || null;
      if (Object.keys(vehiclePatch).length > 0) {
        await this.prisma.vehicle.update({ where: { id: doc.vehicleId }, data: vehiclePatch });
      }
    }

    return this.withSignedUrl(updated);
  }

  async delete(userId: string, documentId: string) {
    const doc = await this.prisma.document.findUnique({
      where: { id: documentId },
      include: { vehicle: true },
    });
    if (!doc) throw new NotFoundException();
    if (doc.vehicle.userId !== userId) throw new ForbiddenException();
    await this.prisma.document.delete({ where: { id: documentId } });
    await this.storage.delete(doc.fileKey);
  }

  private async withSignedUrl(doc: any) {
    const url = await this.storage.getSignedUrl(doc.fileKey);
    return { ...doc, fileUrl: url };
  }

  private async assertOwnership(userId: string, vehicleId: string) {
    const vehicle = await this.prisma.vehicle.findUnique({ where: { id: vehicleId } });
    if (!vehicle || vehicle.userId !== userId) throw new ForbiddenException();
  }
}
