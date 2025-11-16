"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const env_1 = require("../config/env");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const mongoose_1 = __importDefault(require("mongoose"));
const express_1 = __importDefault(require("express"));
const campaigns_1 = __importDefault(require("../routes/campaigns"));
const errorHandler_1 = require("../middleware/errorHandler");
const cors_1 = __importDefault(require("cors"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const helmet_1 = __importDefault(require("helmet"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const compression_1 = __importDefault(require("compression"));
const pino_http_1 = __importDefault(require("pino-http"));
// Lightweight app instance for tests
const app = (0, express_1.default)();
app.use((0, cors_1.default)({ origin: true, credentials: true }));
app.use((0, helmet_1.default)());
app.use((0, compression_1.default)());
app.use((0, express_rate_limit_1.default)({ windowMs: 60000, max: 50 }));
app.use((0, pino_http_1.default)());
app.use(express_1.default.json());
app.use((0, cookie_parser_1.default)());
app.use('/api/campaigns', campaigns_1.default);
app.use(errorHandler_1.errorHandler);
function authHeader(role = 'admin') {
    const token = jsonwebtoken_1.default.sign({ id: new mongoose_1.default.Types.ObjectId().toString(), role }, env_1.env.JWT_SECRET, { expiresIn: '15m' });
    return `Bearer ${token}`;
}
describe('Campaign API', () => {
    beforeAll(async () => {
        await mongoose_1.default.connect(env_1.env.MONGO_URI);
    });
    afterAll(async () => {
        await mongoose_1.default.connection.close();
    });
    test('reject unauthenticated create', async () => {
        const res = await (0, supertest_1.default)(app).post('/api/campaigns').send({ title: 'Test', story: 'Story long enough', goal: 500 });
        expect(res.status).toBe(401);
    });
    test('create campaign ok', async () => {
        const res = await (0, supertest_1.default)(app)
            .post('/api/campaigns')
            .set('Authorization', authHeader('contributor'))
            .send({ title: 'Accessible Ramps', story: 'Need funds to build ramps at school campus', goal: 5000 });
        expect(res.status).toBe(201);
        expect(res.body.slug).toBeDefined();
    });
    test('validation error short story', async () => {
        const res = await (0, supertest_1.default)(app)
            .post('/api/campaigns')
            .set('Authorization', authHeader())
            .send({ title: 'Bad', story: 'short', goal: 500 });
        expect(res.status).toBe(400);
        expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });
});
