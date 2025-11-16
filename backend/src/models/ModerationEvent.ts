import mongoose, { Schema, Document } from 'mongoose';

export interface IModerationEvent extends Document {
  actorId: string;
  actorRole: string;
  targetCampaignId?: string;
  action: 'approve_campaign' | 'reject_campaign';
  createdAt: Date;
}

const ModerationEventSchema = new Schema<IModerationEvent>({
  actorId: { type: String, required: true },
  actorRole: { type: String, required: true },
  targetCampaignId: { type: String },
  action: { type: String, enum: ['approve_campaign', 'reject_campaign'], required: true },
}, { timestamps: { createdAt: true, updatedAt: false } });

export const ModerationEvent = mongoose.model<IModerationEvent>('ModerationEvent', ModerationEventSchema);
