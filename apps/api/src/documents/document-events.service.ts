import { Injectable } from '@nestjs/common';
import { Subject } from 'rxjs';

export interface OcrStatusEvent {
  ocrStatus: 'done' | 'failed';
  docNumber: string | null;
  issueDate: string | null;
  expiryDate: string | null;
  issuingAuthority: string | null;
  extractedData: object | null;
}

@Injectable()
export class DocumentEventsService {
  private readonly subjects = new Map<string, Subject<OcrStatusEvent>>();

  getOrCreate(documentId: string): Subject<OcrStatusEvent> {
    if (!this.subjects.has(documentId)) {
      this.subjects.set(documentId, new Subject<OcrStatusEvent>());
    }
    return this.subjects.get(documentId)!;
  }

  emit(documentId: string, event: OcrStatusEvent) {
    const subject = this.subjects.get(documentId);
    if (subject) {
      subject.next(event);
      subject.complete();
      this.subjects.delete(documentId);
    }
  }
}
