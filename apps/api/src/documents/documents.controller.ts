import {
  Controller, Get, Post, Patch, Delete,
  Param, Body, UseGuards, UseInterceptors, UploadedFile,
  BadRequestException, Req, Sse, MessageEvent,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { Observable, map, timeout, catchError, EMPTY } from 'rxjs';
import { DocumentsService, ConfirmDto } from './documents.service';
import { DocumentEventsService } from './document-events.service';
import { JwtGuard } from '../auth/jwt.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtService } from '@nestjs/jwt';

const ALLOWED_TYPES = ['LICENSE', 'RC', 'INSURANCE', 'PUC'];
const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

@Controller()
export class DocumentsController {
  constructor(
    private readonly documentsService: DocumentsService,
    private readonly documentEvents: DocumentEventsService,
    private readonly jwtService: JwtService,
  ) {}

  @UseGuards(JwtGuard)
  @Get('vehicles/:vehicleId/documents')
  findAll(@CurrentUser() user: { id: string }, @Param('vehicleId') vehicleId: string) {
    return this.documentsService.findAll(user.id, vehicleId);
  }

  @UseGuards(JwtGuard)
  @Post('vehicles/:vehicleId/documents')
  @UseInterceptors(FileInterceptor('file', { storage: memoryStorage() }))
  upload(
    @CurrentUser() user: { id: string },
    @Param('vehicleId') vehicleId: string,
    @UploadedFile() file: Express.Multer.File,
    @Body('type') type: string,
  ) {
    if (!file) throw new BadRequestException('file is required');
    if (!ALLOWED_MIME.includes(file.mimetype)) {
      throw new BadRequestException('Only JPEG, PNG, WebP, or PDF files are accepted');
    }
    if (!ALLOWED_TYPES.includes(type)) {
      throw new BadRequestException(`type must be one of: ${ALLOWED_TYPES.join(', ')}`);
    }
    return this.documentsService.upload(user.id, vehicleId, file, type);
  }

  @UseGuards(JwtGuard)
  @Patch('documents/:id')
  confirm(
    @CurrentUser() user: { id: string },
    @Param('id') id: string,
    @Body() dto: ConfirmDto,
  ) {
    return this.documentsService.confirm(user.id, id, dto);
  }

  @UseGuards(JwtGuard)
  @Delete('documents/:id')
  delete(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.documentsService.delete(user.id, id);
  }

  @Sse('documents/:id/status')
  statusStream(@Param('id') id: string, @Req() req: { query: Record<string, string> }): Observable<MessageEvent> {
    const token = req.query['token'];
    try {
      this.jwtService.verify(token, { secret: process.env.JWT_SECRET || 'changeme' });
    } catch {
      throw new BadRequestException('invalid token');
    }

    const subject = this.documentEvents.getOrCreate(id);
    return subject.pipe(
      map((data) => ({ data }) as MessageEvent),
      // close the stream after 2 minutes if the job never completes
      timeout(120_000),
      catchError(() => EMPTY),
    );
  }
}
