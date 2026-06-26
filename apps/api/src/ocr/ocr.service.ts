import { Injectable, Logger } from '@nestjs/common';
import Anthropic from '@anthropic-ai/sdk';
import { PDFParse } from 'pdf-parse';

export interface RcExtractedData {
  ownerName: string | null;
  make: string | null;
  model: string | null;
  year: number | null;
  fuelType: string | null;
  chassisNumber: string | null;
  engineNumber: string | null;
  vehicleClass: string | null;
}

export interface InsuranceExtractedData {
  policyType: string | null;
  idv: number | null;
  ncb: string | null;
}

export interface LicenseExtractedData {
  holderName: string | null;
  categories: string[] | null;
}

export type ExtractedData =
  | RcExtractedData
  | InsuranceExtractedData
  | LicenseExtractedData
  | Record<string, never>;

export interface ExtractedFields {
  docNumber: string | null;
  issueDate: string | null;
  expiryDate: string | null;
  issuingAuthority: string | null;
  extractedData: ExtractedData;
}

const PROMPTS: Record<string, string> = {
  RC: `You are extracting structured data from an Indian vehicle Registration Certificate (RC).

Extract the following and return ONLY valid JSON with these exact keys:
{
  "docNumber": "registration number (e.g. MH12AB1234), or null",
  "issueDate": "registration date as YYYY-MM-DD, or null",
  "expiryDate": "registration validity/expiry date as YYYY-MM-DD, or null",
  "issuingAuthority": "RTO name/code, or null",
  "ownerName": "registered owner full name, or null",
  "make": "manufacturer/make (e.g. Royal Enfield, Honda, Bajaj), or null",
  "model": "model name (e.g. Meteor 350, Activa 6G, Pulsar NS200), or null",
  "year": "manufacturing year as a number (e.g. 2022), or null",
  "fuelType": "fuel type (Petrol, Diesel, Electric, CNG), or null",
  "chassisNumber": "chassis number, or null",
  "engineNumber": "engine number, or null",
  "vehicleClass": "vehicle class (e.g. M-Cycle/Scooter, LMV), or null"
}

Rules:
- Return null for any field you cannot confidently extract
- Convert all dates to YYYY-MM-DD format
- Do not guess or invent values
- Return only the JSON object, no prose`,

  INSURANCE: `You are extracting structured data from an Indian vehicle Insurance Policy document.

Extract the following and return ONLY valid JSON with these exact keys:
{
  "docNumber": "policy number, or null",
  "issueDate": "policy start/issue date as YYYY-MM-DD, or null",
  "expiryDate": "policy expiry date as YYYY-MM-DD, or null",
  "issuingAuthority": "insurance company name (e.g. HDFC Ergo, New India Assurance), or null",
  "policyType": "policy type: Comprehensive, Third-Party, or Own-Damage, or null",
  "idv": "Insured Declared Value as a number (no currency symbol), or null",
  "ncb": "No Claim Bonus percentage as a string (e.g. '20%'), or null"
}

Rules:
- Return null for any field you cannot confidently extract
- Convert all dates to YYYY-MM-DD format
- Do not guess or invent values
- Return only the JSON object, no prose`,

  PUC: `You are extracting structured data from an Indian vehicle Pollution Under Control (PUC) Certificate.

Extract the following and return ONLY valid JSON with these exact keys:
{
  "docNumber": "certificate number, or null",
  "issueDate": "test/issue date as YYYY-MM-DD, or null",
  "expiryDate": "validity/expiry date as YYYY-MM-DD, or null",
  "issuingAuthority": "testing center name or code, or null"
}

Rules:
- Return null for any field you cannot confidently extract
- Convert all dates to YYYY-MM-DD format
- Do not guess or invent values
- Return only the JSON object, no prose`,

  LICENSE: `You are extracting structured data from an Indian Driving License.

Extract the following and return ONLY valid JSON with these exact keys:
{
  "docNumber": "license number (e.g. DL-1420110012345), or null",
  "issueDate": "issue date as YYYY-MM-DD, or null",
  "expiryDate": "non-transport validity expiry date as YYYY-MM-DD, or null",
  "issuingAuthority": "issuing RTO name or code, or null",
  "holderName": "license holder full name, or null",
  "categories": "array of vehicle categories (e.g. ['LMV', 'MCWG', 'MCWOG']), or null"
}

Rules:
- Return null for any field you cannot confidently extract
- Convert all dates to YYYY-MM-DD format
- Do not guess or invent values
- Return only the JSON object, no prose`,
};

const EXTRACTED_DATA_KEYS: Record<string, string[]> = {
  RC: ['ownerName', 'make', 'model', 'year', 'fuelType', 'chassisNumber', 'engineNumber', 'vehicleClass'],
  INSURANCE: ['policyType', 'idv', 'ncb'],
  PUC: [],
  LICENSE: ['holderName', 'categories'],
};

const BASE_KEYS = ['docNumber', 'issueDate', 'expiryDate', 'issuingAuthority'];

@Injectable()
export class OcrService {
  private readonly logger = new Logger(OcrService.name);
  private readonly client: Anthropic | null;

  readonly isAvailable: boolean;

  constructor() {
    if (process.env.ANTHROPIC_API_KEY) {
      this.client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
      this.isAvailable = true;
    } else {
      this.client = null;
      this.isAvailable = false;
      this.logger.warn('ANTHROPIC_API_KEY not set — OCR disabled');
    }
  }

  async extractFields(
    buffer: Buffer,
    mimeType: string,
    docType: string,
  ): Promise<ExtractedFields> {
    const empty: ExtractedFields = {
      docNumber: null,
      issueDate: null,
      expiryDate: null,
      issuingAuthority: null,
      extractedData: {},
    };

    if (!this.client) return empty;

    const prompt = PROMPTS[docType] ?? PROMPTS['RC'];
    const isImage = mimeType.startsWith('image/');
    const mediaType = isImage
      ? (mimeType as 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif')
      : 'image/jpeg';

    try {
      let content: Anthropic.MessageParam['content'];

      if (isImage) {
        content = [
          {
            type: 'image',
            source: { type: 'base64', media_type: mediaType, data: buffer.toString('base64') },
          },
          { type: 'text', text: prompt },
        ];
      } else {
        const parser = new PDFParse({ data: buffer });
        const parsed = await parser.getText();
        const pdfText = parsed.text.trim();
        content = [{ type: 'text', text: `${prompt}\n\nDocument text:\n${pdfText}` }];
      }

      const msg = await this.client.messages.create({
        model: 'claude-opus-4-8',
        max_tokens: 512,
        messages: [{ role: 'user', content }],
      });

      const text = (msg.content[0] as { type: 'text'; text: string }).text.trim();
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error('No JSON in response');
      const raw = JSON.parse(jsonMatch[0]) as Record<string, unknown>;

      const extraKeys = EXTRACTED_DATA_KEYS[docType] ?? [];
      const extractedData: Record<string, unknown> = {};
      for (const key of extraKeys) {
        if (key in raw) extractedData[key] = raw[key];
      }

      return {
        docNumber: (raw['docNumber'] as string | null) ?? null,
        issueDate: (raw['issueDate'] as string | null) ?? null,
        expiryDate: (raw['expiryDate'] as string | null) ?? null,
        issuingAuthority: (raw['issuingAuthority'] as string | null) ?? null,
        extractedData: extractedData as ExtractedData,
      };
    } catch (err) {
      this.logger.error('OCR extraction failed', err);
      return empty;
    }
  }
}
