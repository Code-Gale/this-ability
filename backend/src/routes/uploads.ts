import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { requireAuth } from '../middleware/auth';
import { storeUploadedFile } from '../utils/storage';

const router = Router();
const uploadDir = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

// Use in-memory storage so we can route to either local disk or MinIO
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

// POST /uploads/campaign-image
router.post('/campaign-image', requireAuth, upload.single('image'), async (req, res) => {
  try {
    const anyReq = req as any;
    const file = anyReq.file as { buffer: Buffer; originalname: string; size: number; mimetype?: string } | undefined;
    if (!file) return res.status(400).json({ error: { code: 'NO_FILE', message: 'No file uploaded' } });
    const { urlOrPath } = await storeUploadedFile(file);
    // If the storage returned a relative path (local), convert to absolute URL
    const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol;
    const host = req.get('host');
    const absolute = urlOrPath.startsWith('http') || !host ? urlOrPath : `${proto}://${host}${urlOrPath}`;
    res.status(201).json({ url: absolute });
  } catch (e: any) {
    console.error('Upload error:', e);
    res.status(500).json({ error: { code: 'UPLOAD_FAILED', message: 'Failed to upload file' } });
  }
});

export default router;
