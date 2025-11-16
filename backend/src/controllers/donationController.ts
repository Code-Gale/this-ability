import { Request, Response } from 'express';
import { Donation } from '../models/Donation';
import { Transaction } from '../models/Transaction';
import { initializeTransaction } from '../utils/paystack';
import crypto from 'crypto';
import { env } from '../config/env';
import { Campaign } from '../models/Campaign';

export async function initDonation(req: Request, res: Response) {
  const { campaignId } = req.params;
  const { amount, email, anonymous } = req.body || {};
  if (!amount || !email) return res.status(400).json({ message: 'amount and email are required' });

  // Create donation row first
  const donation = await Donation.create({ campaign: campaignId, amount, anonymous: !!anonymous });

  try {
    const init = await initializeTransaction(amount * 100, email); // kobo
    const reference = init?.data?.reference || `ref_${donation._id}`;
    await Transaction.create({ donation: donation._id, provider: 'paystack', reference, status: 'pending', raw: init });
    return res.status(201).json({ authorization_url: init?.data?.authorization_url, reference });
  } catch (e: any) {
    return res.status(500).json({ message: 'Failed to initialize payment', error: e?.response?.data || e?.message });
  }
}

// Paystack webhook - confirm transaction and update records
export async function paystackWebhook(req: Request, res: Response) {
  const signature = req.headers['x-paystack-signature'] as string | undefined;
  const raw = (req as any).rawBody as string;
  if (!signature || !raw) return res.status(400).json({ message: 'Missing signature or body' });
  const hash = crypto.createHmac('sha512', env.PAYSTACK_SECRET_KEY).update(raw).digest('hex');
  if (hash !== signature) return res.status(401).json({ message: 'Invalid signature' });

  const event = JSON.parse(raw);
  const status = event?.data?.status;
  const reference = event?.data?.reference;
  if (!reference) return res.status(400).json({ message: 'Missing reference' });

  const txn = await Transaction.findOne({ reference });
  if (!txn) return res.status(404).json({ message: 'Transaction not found' });

  // Idempotent updates
  if (txn.status === 'success') return res.json({ ok: true });

  if (status === 'success') {
    txn.status = 'success';
    txn.raw = event;
    await txn.save();
    const donation = await Donation.findById(txn.donation);
    if (donation) {
      // Increment campaign raised
      await Campaign.findByIdAndUpdate(donation.campaign, { $inc: { raised: donation.amount } });
    }
  } else if (status === 'failed') {
    txn.status = 'failed';
    txn.raw = event;
    await txn.save();
  }
  res.json({ ok: true });
}

// GET /donations?campaignId=...&limit=...
export async function listDonations(req: Request, res: Response) {
  const { campaignId, limit = 10 } = req.query as { campaignId?: string; limit?: any };
  const q: any = {};
  if (campaignId) q.campaign = campaignId;
  const n = Math.min(50, Math.max(1, parseInt(String(limit), 10) || 10));
  const items = await Donation.find(q)
    .populate('campaign', 'title slug')
    .sort({ createdAt: -1 })
    .limit(n)
    .lean();
  const ids = items.map((d: any) => d._id);
  const txns = await Transaction.find({ donation: { $in: ids } }).lean();
  const txMap = new Map<string, any>();
  txns.forEach(tx => txMap.set(String(tx.donation), { reference: tx.reference, status: tx.status }));
  const withTx = items.map((d: any) => ({
    ...d,
    transaction: txMap.get(String(d._id)) || null,
  }));
  res.json({ items: withTx });
}

// GET /donations/reference/:reference -> find transaction and return donation + campaign mapping
export async function getDonationByReference(req: Request, res: Response) {
  const { reference } = req.params as { reference: string };
  if (!reference) return res.status(400).json({ message: 'reference is required' });
  const txn = await Transaction.findOne({ reference }).lean();
  if (!txn) return res.status(404).json({ message: 'Transaction not found' });
  const donation = await Donation.findById(txn.donation).lean();
  if (!donation) return res.status(404).json({ message: 'Donation not found' });
  res.json({ donation, transaction: { reference: txn.reference, status: txn.status }, campaignId: donation.campaign });
}
