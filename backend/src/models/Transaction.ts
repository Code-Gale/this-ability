import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ITransaction extends Document {
  donation: Types.ObjectId;
  provider: 'paystack';
  reference: string;
  status: 'pending' | 'success' | 'failed';
  raw?: any;
  createdAt: Date;
}

const TransactionSchema = new Schema<ITransaction>({
  donation: { type: Schema.Types.ObjectId, ref: 'Donation', required: true },
  provider: { type: String, enum: ['paystack'], required: true },
  reference: { type: String, required: true },
  status: { type: String, enum: ['pending','success','failed'], default: 'pending' },
  raw: { type: Schema.Types.Mixed },
}, { timestamps: { createdAt: true, updatedAt: true } });

export const Transaction = mongoose.model<ITransaction>('Transaction', TransactionSchema);
