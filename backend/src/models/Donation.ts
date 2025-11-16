import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IDonation extends Document {
  campaign: Types.ObjectId;
  donor?: Types.ObjectId;
  amount: number;
  anonymous: boolean;
  createdAt: Date;
}

const DonationSchema = new Schema<IDonation>({
  campaign: { type: Schema.Types.ObjectId, ref: 'Campaign', required: true },
  donor: { type: Schema.Types.ObjectId, ref: 'User' },
  amount: { type: Number, required: true },
  anonymous: { type: Boolean, default: false },
}, { timestamps: { createdAt: true, updatedAt: true } });

export const Donation = mongoose.model<IDonation>('Donation', DonationSchema);
