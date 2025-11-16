import mongoose, { Schema, Document } from 'mongoose';

export interface IPost extends Document {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: 'physical' | 'visual' | 'hearing' | 'cognitive' | 'mental';
  createdAt: Date;
}

const PostSchema = new Schema<IPost>({
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  excerpt: { type: String, required: true },
  content: { type: String, required: true },
  category: { type: String, enum: ['physical','visual','hearing','cognitive','mental'], required: true },
}, { timestamps: { createdAt: true, updatedAt: true } });

export const Post = mongoose.model<IPost>('Post', PostSchema);
