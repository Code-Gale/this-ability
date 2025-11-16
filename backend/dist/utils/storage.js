"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.storeUploadedFile = storeUploadedFile;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const crypto_1 = __importDefault(require("crypto"));
// Use dynamic require to avoid type dependency at compile time if package isn't installed yet
// eslint-disable-next-line @typescript-eslint/no-var-requires
const Minio = require('minio');
const env_1 = require("../config/env");
function uniqueName(originalName) {
    const ext = path_1.default.extname(originalName) || '.bin';
    const base = crypto_1.default.randomBytes(6).toString('hex');
    return `${Date.now()}-${base}${ext}`;
}
async function storeLocal(file) {
    const uploadDir = path_1.default.resolve(process.cwd(), 'uploads');
    if (!fs_1.default.existsSync(uploadDir))
        fs_1.default.mkdirSync(uploadDir, { recursive: true });
    const filename = uniqueName(file.originalname);
    const filepath = path_1.default.join(uploadDir, filename);
    await fs_1.default.promises.writeFile(filepath, file.buffer);
    return { urlOrPath: `/uploads/${filename}` };
}
let minioClient = null;
let bucketEnsured = false;
function getMinio() {
    if (!minioClient) {
        minioClient = new Minio.Client({
            endPoint: env_1.env.MINIO_ENDPOINT,
            port: env_1.env.MINIO_PORT,
            useSSL: env_1.env.MINIO_USE_SSL,
            accessKey: env_1.env.MINIO_ACCESS_KEY,
            secretKey: env_1.env.MINIO_SECRET_KEY,
        });
    }
    return minioClient;
}
async function ensureBucket(client, bucket) {
    if (bucketEnsured)
        return;
    const exists = await client.bucketExists(bucket).catch(() => false);
    if (!exists) {
        await client.makeBucket(bucket, '').catch((e) => {
            // If another process created it concurrently, ignore error
            const err = e;
            if (String(err?.code || err?.message || err).toLowerCase().includes('exist'))
                return;
            throw e;
        });
    }
    bucketEnsured = true;
}
// MinIO storage implementation
async function storeMinio(file) {
    const client = getMinio();
    await ensureBucket(client, env_1.env.MINIO_BUCKET);
    const objectName = uniqueName(file.originalname);
    const meta = {};
    if (file.mimetype)
        meta['Content-Type'] = file.mimetype;
    await client.putObject(env_1.env.MINIO_BUCKET, objectName, file.buffer, file.size, meta);
    if (env_1.env.MINIO_PUBLIC_URL) {
        const base = env_1.env.MINIO_PUBLIC_URL.replace(/\/$/, '');
        // Path-style public URL by default
        const url = `${base}/${env_1.env.MINIO_BUCKET}/${objectName}`;
        return { urlOrPath: url };
    }
    // Fallback to a presigned URL valid for 7 days
    const sevenDays = 7 * 24 * 60 * 60; // seconds
    const url = await client.presignedGetObject(env_1.env.MINIO_BUCKET, objectName, sevenDays);
    return { urlOrPath: url };
}
async function storeUploadedFile(file) {
    if (env_1.env.STORAGE_DRIVER === 'minio') {
        return storeMinio(file);
    }
    return storeLocal(file);
}
