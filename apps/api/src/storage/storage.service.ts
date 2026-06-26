import { Injectable, Logger } from '@nestjs/common';
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly s3: S3Client | null;
  private readonly bucket: string | null;
  private readonly localDir: string;

  constructor() {
    this.localDir = path.join(process.cwd(), 'uploads');

    if (process.env.S3_ENDPOINT && process.env.S3_ACCESS_KEY_ID && process.env.S3_SECRET_ACCESS_KEY) {
      this.s3 = new S3Client({
        region: process.env.S3_REGION || 'auto',
        endpoint: process.env.S3_ENDPOINT,
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID,
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
        },
      });
      this.bucket = process.env.S3_BUCKET!;
      this.logger.log('Using S3/R2 storage');
    } else {
      this.s3 = null;
      this.bucket = null;
      fs.mkdirSync(this.localDir, { recursive: true });
      this.logger.log(`Using local storage at ${this.localDir}`);
    }
  }

  async upload(buffer: Buffer, originalName: string, mimeType: string): Promise<string> {
    const ext = path.extname(originalName);
    const key = `documents/${crypto.randomUUID()}${ext}`;

    if (this.s3 && this.bucket) {
      await this.s3.send(new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: buffer,
        ContentType: mimeType,
      }));
      return key;
    }

    const localPath = path.join(this.localDir, path.basename(key));
    fs.writeFileSync(localPath, buffer);
    return `local:${path.basename(key)}`;
  }

  async getSignedUrl(fileKey: string): Promise<string> {
    if (fileKey.startsWith('local:')) {
      const filename = fileKey.slice(6);
      return `/uploads/${filename}`;
    }

    if (!this.s3 || !this.bucket) throw new Error('S3 not configured');
    const cmd = new GetObjectCommand({ Bucket: this.bucket, Key: fileKey });
    return getSignedUrl(this.s3, cmd, { expiresIn: 3600 });
  }

  async delete(fileKey: string): Promise<void> {
    if (fileKey.startsWith('local:')) {
      const filename = fileKey.slice(6);
      const localPath = path.join(this.localDir, filename);
      if (fs.existsSync(localPath)) fs.unlinkSync(localPath);
      return;
    }

    if (!this.s3 || !this.bucket) return;
    await this.s3.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: fileKey }));
  }

  async getBuffer(fileKey: string): Promise<Buffer> {
    if (fileKey.startsWith('local:')) {
      const filename = fileKey.slice(6);
      return fs.readFileSync(path.join(this.localDir, filename));
    }

    if (!this.s3 || !this.bucket) throw new Error('S3 not configured');
    const res = await this.s3.send(new GetObjectCommand({ Bucket: this.bucket, Key: fileKey }));
    const chunks: Uint8Array[] = [];
    for await (const chunk of res.Body as AsyncIterable<Uint8Array>) {
      chunks.push(chunk);
    }
    return Buffer.concat(chunks);
  }
}
