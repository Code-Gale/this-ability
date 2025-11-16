import request from 'supertest';
import { env } from '../config/env';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { Campaign } from '../models/Campaign';
import express from 'express';
import campaignRoutes from '../routes/campaigns';
import { errorHandler } from '../middleware/errorHandler';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import compression from 'compression';
import pinoHttp from 'pino-http';

// Lightweight app instance for tests
const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(helmet());
app.use(compression());
app.use(rateLimit({ windowMs: 60_000, max: 50 }));
app.use(pinoHttp());
app.use(express.json());
app.use(cookieParser());
app.use('/api/campaigns', campaignRoutes);
app.use(errorHandler);

function authHeader(role: string = 'admin') {
  const token = jwt.sign({ id: new mongoose.Types.ObjectId().toString(), role }, env.JWT_SECRET, { expiresIn: '15m' });
  return `Bearer ${token}`;
}

describe('Campaign API', () => {
  beforeAll(async () => {
    await mongoose.connect(env.MONGO_URI);
  });
  afterAll(async () => {
    await mongoose.connection.close();
  });
  test('reject unauthenticated create', async () => {
    const res = await request(app).post('/api/campaigns').send({ title: 'Test', story: 'Story long enough', goal: 500 });
    expect(res.status).toBe(401);
  });
  test('create campaign ok', async () => {
    const res = await request(app)
      .post('/api/campaigns')
      .set('Authorization', authHeader('contributor'))
      .send({ title: 'Accessible Ramps', story: 'Need funds to build ramps at school campus', goal: 5000 });
    expect(res.status).toBe(201);
    expect(res.body.slug).toBeDefined();
  });
  test('validation error short story', async () => {
    const res = await request(app)
      .post('/api/campaigns')
      .set('Authorization', authHeader())
      .send({ title: 'Bad', story: 'short', goal: 500 });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
