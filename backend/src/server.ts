import express, { Request, Response } from 'express';
import path from 'path';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
// Helmet sometimes fails to load under ts-node-dev on Windows; fallback to dynamic require.
// eslint-disable-next-line @typescript-eslint/no-var-requires
let helmet: any;
try { helmet = require('helmet'); } catch { console.warn('helmet module not found; security headers disabled'); }
import rateLimit from 'express-rate-limit';
import compression from 'compression';
import pinoHttp from 'pino-http';
import { connectDB } from './config/db';
import { env } from './config/env';
import authRoutes from './routes/auth';
import campaignRoutes from './routes/campaigns';
import postRoutes from './routes/posts';
import donationRoutes from './routes/donations';
import adminRoutes from './routes/admin';
import uploadRoutes from './routes/uploads';
import { errorHandler } from './middleware/errorHandler';

const app = express();
// CORS whitelist (dev-tolerant): allow if origin is undefined (server-side), exact match, or starts with any allowed origin
const allowedOrigins = new Set(env.CORS_ORIGINS);
app.use(cors({
  origin: (origin, cb) => {
    if (!origin) return cb(null, true); // SSR or curl
    if (allowedOrigins.has(origin)) return cb(null, true);
    // Dev-friendly: allow any port for localhost/127.0.0.1 when base includes those hosts
    try {
      const o = new URL(origin);
      for (const base of allowedOrigins) {
        try {
          const b = new URL(base);
          const sameProto = b.protocol === o.protocol;
          const sameHost = b.hostname === o.hostname;
          // If base host is localhost or 127.0.0.1, allow any port
          if (sameProto && sameHost && (b.hostname === 'localhost' || b.hostname === '127.0.0.1')) {
            return cb(null, true);
          }
        } catch {}
      }
    } catch {}
    console.warn(`CORS blocked origin: ${origin}`);
    return cb(null, false);
  },
  credentials: true
}));
// Security headers (if helmet available)
if (helmet) {
  try {
    const middleware = helmet.default ? helmet.default() : helmet();
    app.use(middleware);
  } catch (e) {
    console.warn('Failed to initialize helmet:', e);
  }
}
// Compression
app.use(compression());
// Rate limiting (generic; can tune per route later)
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 300 });
app.use(limiter);
// Structured HTTP logging
app.use(pinoHttp());
// capture raw body for webhook verification
app.use(express.json({ verify: (req: any, _res, buf) => { req.rawBody = buf?.toString(); } }));
app.use(cookieParser());
app.use(morgan('dev'));

app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Mount API routes under /api
app.use('/api/auth', authRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/donations', donationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/uploads', uploadRoutes);
// Serve uploaded files statically
// Serve uploaded files statically with CORP=\"cross-origin\" so frontend (different origin) can embed images
app.use('/uploads', (req, res, next) => {
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  next();
}, express.static(path.resolve(process.cwd(), 'uploads')));
// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route not found' } });
});

// Error handler (last)
app.use(errorHandler);

async function start() {
  try {
    await connectDB();
  } catch (e) {
    console.warn('Continuing without DB connection (dev scaffold). Some endpoints may fail.');
  }
  app.listen(env.PORT, () => {
    console.log(`Backend listening on port ${env.PORT} (storage: ${env.STORAGE_DRIVER})`);
  });
}

start();
