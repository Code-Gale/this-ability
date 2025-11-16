"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
dotenv_1.default.config({ path: path_1.default.resolve(process.cwd(), '.env') });
exports.env = {
    PORT: process.env.PORT || '5000',
    MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/this_ability',
    JWT_SECRET: process.env.JWT_SECRET || 'dev_secret_change_me',
    PAYSTACK_SECRET_KEY: process.env.PAYSTACK_SECRET_KEY || '',
    CORS_ORIGINS: (process.env.CORS_ORIGINS || 'http://localhost:3000').split(',').map(o => o.trim()),
    // Upload/storage configuration
    STORAGE_DRIVER: (process.env.STORAGE_DRIVER || process.env.UPLOADS_STORAGE || 'local'),
    MINIO_ENDPOINT: process.env.MINIO_ENDPOINT || 'localhost',
    MINIO_PORT: process.env.MINIO_PORT ? Number(process.env.MINIO_PORT) : 9000,
    MINIO_USE_SSL: (process.env.MINIO_USE_SSL || 'false').toLowerCase() === 'true',
    MINIO_ACCESS_KEY: process.env.MINIO_ACCESS_KEY || '',
    MINIO_SECRET_KEY: process.env.MINIO_SECRET_KEY || '',
    MINIO_BUCKET: process.env.MINIO_BUCKET || 'this-ability',
    // Optional base URL for public objects, e.g. http://localhost:9000 or https://cdn.example.com
    MINIO_PUBLIC_URL: process.env.MINIO_PUBLIC_URL || '',
};
