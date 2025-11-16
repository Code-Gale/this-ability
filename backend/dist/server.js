"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const path_1 = __importDefault(require("path"));
const cors_1 = __importDefault(require("cors"));
const morgan_1 = __importDefault(require("morgan"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
// Helmet sometimes fails to load under ts-node-dev on Windows; fallback to dynamic require.
// eslint-disable-next-line @typescript-eslint/no-var-requires
let helmet;
try {
    helmet = require('helmet');
}
catch {
    console.warn('helmet module not found; security headers disabled');
}
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const compression_1 = __importDefault(require("compression"));
const pino_http_1 = __importDefault(require("pino-http"));
const db_1 = require("./config/db");
const env_1 = require("./config/env");
const auth_1 = __importDefault(require("./routes/auth"));
const campaigns_1 = __importDefault(require("./routes/campaigns"));
const posts_1 = __importDefault(require("./routes/posts"));
const donations_1 = __importDefault(require("./routes/donations"));
const admin_1 = __importDefault(require("./routes/admin"));
const uploads_1 = __importDefault(require("./routes/uploads"));
const errorHandler_1 = require("./middleware/errorHandler");
const app = (0, express_1.default)();
// CORS whitelist (dev-tolerant): allow if origin is undefined (server-side), exact match, or starts with any allowed origin
const allowedOrigins = new Set(env_1.env.CORS_ORIGINS);
app.use((0, cors_1.default)({
    origin: (origin, cb) => {
        if (!origin)
            return cb(null, true); // SSR or curl
        if (allowedOrigins.has(origin))
            return cb(null, true);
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
                }
                catch { }
            }
        }
        catch { }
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
    }
    catch (e) {
        console.warn('Failed to initialize helmet:', e);
    }
}
// Compression
app.use((0, compression_1.default)());
// Rate limiting (generic; can tune per route later)
const limiter = (0, express_rate_limit_1.default)({ windowMs: 15 * 60 * 1000, max: 300 });
app.use(limiter);
// Structured HTTP logging
app.use((0, pino_http_1.default)());
// capture raw body for webhook verification
app.use(express_1.default.json({ verify: (req, _res, buf) => { req.rawBody = buf?.toString(); } }));
app.use((0, cookie_parser_1.default)());
app.use((0, morgan_1.default)('dev'));
app.get('/health', (_req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
});
// Mount API routes under /api
app.use('/api/auth', auth_1.default);
app.use('/api/campaigns', campaigns_1.default);
app.use('/api/posts', posts_1.default);
app.use('/api/donations', donations_1.default);
app.use('/api/admin', admin_1.default);
app.use('/api/uploads', uploads_1.default);
// Serve uploaded files statically
// Serve uploaded files statically with CORP=\"cross-origin\" so frontend (different origin) can embed images
app.use('/uploads', (req, res, next) => {
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    next();
}, express_1.default.static(path_1.default.resolve(process.cwd(), 'uploads')));
// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route not found' } });
});
// Error handler (last)
app.use(errorHandler_1.errorHandler);
async function start() {
    try {
        await (0, db_1.connectDB)();
    }
    catch (e) {
        console.warn('Continuing without DB connection (dev scaffold). Some endpoints may fail.');
    }
    app.listen(env_1.env.PORT, () => {
        console.log(`Backend listening on port ${env_1.env.PORT} (storage: ${env_1.env.STORAGE_DRIVER})`);
    });
}
start();
