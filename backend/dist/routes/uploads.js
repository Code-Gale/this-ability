"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const auth_1 = require("../middleware/auth");
const storage_1 = require("../utils/storage");
const router = (0, express_1.Router)();
const uploadDir = path_1.default.resolve(process.cwd(), 'uploads');
if (!fs_1.default.existsSync(uploadDir))
    fs_1.default.mkdirSync(uploadDir);
// Use in-memory storage so we can route to either local disk or MinIO
const upload = (0, multer_1.default)({ storage: multer_1.default.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });
// POST /uploads/campaign-image
router.post('/campaign-image', auth_1.requireAuth, upload.single('image'), async (req, res) => {
    try {
        const anyReq = req;
        const file = anyReq.file;
        if (!file)
            return res.status(400).json({ error: { code: 'NO_FILE', message: 'No file uploaded' } });
        const { urlOrPath } = await (0, storage_1.storeUploadedFile)(file);
        // If the storage returned a relative path (local), convert to absolute URL
        const proto = req.headers['x-forwarded-proto'] || req.protocol;
        const host = req.get('host');
        const absolute = urlOrPath.startsWith('http') || !host ? urlOrPath : `${proto}://${host}${urlOrPath}`;
        res.status(201).json({ url: absolute });
    }
    catch (e) {
        console.error('Upload error:', e);
        res.status(500).json({ error: { code: 'UPLOAD_FAILED', message: 'Failed to upload file' } });
    }
});
exports.default = router;
