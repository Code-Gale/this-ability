import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: 'admin' | 'contributor' | 'donor';
  createdAt: Date;
}

const UserSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['admin', 'contributor', 'donor'], default: 'donor' },
}, { timestamps: { createdAt: true, updatedAt: true } });

export const User = mongoose.model<IUser>('User', UserSchema);
