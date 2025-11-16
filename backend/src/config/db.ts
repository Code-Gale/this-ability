import mongoose from 'mongoose';
import { env } from './env';

export async function connectDB() {
  try {
    await mongoose.connect(env.MONGO_URI);
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection error', err);
    // Do not exit in scaffold/dev mode; allow server to boot for health and static endpoints
    throw err;
  }
}
