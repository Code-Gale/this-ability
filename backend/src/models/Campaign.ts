import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ICampaign extends Document {
  title: string;
  slug: string;
  story: string;
  goal: number;
  raised: number;
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  owner: Types.ObjectId;
  images: string[];
  tags: string[];
  featured: boolean;
  createdAt: Date;
}

const CampaignSchema = new Schema<ICampaign>({
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  story: { type: String, required: true },
  goal: { type: Number, required: true },
  raised: { type: Number, default: 0 },
  status: { type: String, enum: ['pending','approved','rejected','completed'], default: 'pending' },
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  images: { type: [String], default: [] },
  tags: { type: [String], default: [] },
  featured: { type: Boolean, default: false },
}, { timestamps: { createdAt: true, updatedAt: true } });

export const Campaign = mongoose.model<ICampaign>('Campaign', CampaignSchema);
