import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
// Use dynamic require to avoid type dependency at compile time if package isn't installed yet
// eslint-disable-next-line @typescript-eslint/no-var-requires
const Minio = require('minio');
type MinioClient = any;
import { env } from '../config/env';

export type StoredResult = {
  // For local: relative path like /uploads/abc.jpg; For MinIO: absolute URL if MINIO_PUBLIC_URL set, else presigned URL
  urlOrPath: string;
};

function uniqueName(originalName: string) {
  const ext = path.extname(originalName) || '.bin';
  const base = crypto.randomBytes(6).toString('hex');
  return `${Date.now()}-${base}${ext}`;
}

// Local disk storage implementation
type UploadedFile = { buffer: Buffer; originalname: string; size: number; mimetype?: string };

async function storeLocal(file: UploadedFile): Promise<StoredResult> {
  const uploadDir = path.resolve(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
  const filename = uniqueName(file.originalname);
  const filepath = path.join(uploadDir, filename);
  await fs.promises.writeFile(filepath, file.buffer);
  return { urlOrPath: `/uploads/${filename}` };
}

let minioClient: MinioClient | null = null;
let bucketEnsured = false;

function getMinio(): MinioClient {
  if (!minioClient) {
    minioClient = new Minio.Client({
      endPoint: env.MINIO_ENDPOINT,
      port: env.MINIO_PORT,
      useSSL: env.MINIO_USE_SSL,
      accessKey: env.MINIO_ACCESS_KEY,
      secretKey: env.MINIO_SECRET_KEY,
    });
  }
  return minioClient;
}

async function ensureBucket(client: MinioClient, bucket: string) {
  if (bucketEnsured) return;
  const exists = await client.bucketExists(bucket).catch(() => false);
  if (!exists) {
    await client.makeBucket(bucket, '').catch((e: unknown) => {
      // If another process created it concurrently, ignore error
      const err: any = e as any;
      if (String(err?.code || err?.message || err).toLowerCase().includes('exist')) return;
      throw e;
    });
  }
  bucketEnsured = true;
}

// MinIO storage implementation
async function storeMinio(file: UploadedFile): Promise<StoredResult> {
  const client = getMinio();
  await ensureBucket(client, env.MINIO_BUCKET);
  const objectName = uniqueName(file.originalname);
  const meta: Record<string, string> = {};
  if (file.mimetype) meta['Content-Type'] = file.mimetype;
  await client.putObject(env.MINIO_BUCKET, objectName, file.buffer, file.size, meta);

  if (env.MINIO_PUBLIC_URL) {
    const base = env.MINIO_PUBLIC_URL.replace(/\/$/, '');
    // Path-style public URL by default
    const url = `${base}/${env.MINIO_BUCKET}/${objectName}`;
    return { urlOrPath: url };
  }
  // Fallback to a presigned URL valid for 7 days
  const sevenDays = 7 * 24 * 60 * 60; // seconds
  const url = await client.presignedGetObject(env.MINIO_BUCKET, objectName, sevenDays);
  return { urlOrPath: url };
}

export async function storeUploadedFile(file: UploadedFile): Promise<StoredResult> {
  if (env.STORAGE_DRIVER === 'minio') {
    return storeMinio(file);
  }
  return storeLocal(file);
}
