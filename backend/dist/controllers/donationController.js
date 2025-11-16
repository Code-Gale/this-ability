"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initDonation = initDonation;
exports.paystackWebhook = paystackWebhook;
exports.listDonations = listDonations;
exports.getDonationByReference = getDonationByReference;
const Donation_1 = require("../models/Donation");
const Transaction_1 = require("../models/Transaction");
const paystack_1 = require("../utils/paystack");
const crypto_1 = __importDefault(require("crypto"));
const env_1 = require("../config/env");
const Campaign_1 = require("../models/Campaign");
async function initDonation(req, res) {
    const { campaignId } = req.params;
    const { amount, email, anonymous } = req.body || {};
    if (!amount || !email)
        return res.status(400).json({ message: 'amount and email are required' });
    // Create donation row first
    const donation = await Donation_1.Donation.create({ campaign: campaignId, amount, anonymous: !!anonymous });
    try {
        const init = await (0, paystack_1.initializeTransaction)(amount * 100, email); // kobo
        const reference = init?.data?.reference || `ref_${donation._id}`;
        await Transaction_1.Transaction.create({ donation: donation._id, provider: 'paystack', reference, status: 'pending', raw: init });
        return res.status(201).json({ authorization_url: init?.data?.authorization_url, reference });
    }
    catch (e) {
        return res.status(500).json({ message: 'Failed to initialize payment', error: e?.response?.data || e?.message });
    }
}
// Paystack webhook - confirm transaction and update records
async function paystackWebhook(req, res) {
    const signature = req.headers['x-paystack-signature'];
    const raw = req.rawBody;
    if (!signature || !raw)
        return res.status(400).json({ message: 'Missing signature or body' });
    const hash = crypto_1.default.createHmac('sha512', env_1.env.PAYSTACK_SECRET_KEY).update(raw).digest('hex');
    if (hash !== signature)
        return res.status(401).json({ message: 'Invalid signature' });
    const event = JSON.parse(raw);
    const status = event?.data?.status;
    const reference = event?.data?.reference;
    if (!reference)
        return res.status(400).json({ message: 'Missing reference' });
    const txn = await Transaction_1.Transaction.findOne({ reference });
    if (!txn)
        return res.status(404).json({ message: 'Transaction not found' });
    // Idempotent updates
    if (txn.status === 'success')
        return res.json({ ok: true });
    if (status === 'success') {
        txn.status = 'success';
        txn.raw = event;
        await txn.save();
        const donation = await Donation_1.Donation.findById(txn.donation);
        if (donation) {
            // Increment campaign raised
            await Campaign_1.Campaign.findByIdAndUpdate(donation.campaign, { $inc: { raised: donation.amount } });
        }
    }
    else if (status === 'failed') {
        txn.status = 'failed';
        txn.raw = event;
        await txn.save();
    }
    res.json({ ok: true });
}
// GET /donations?campaignId=...&limit=...
async function listDonations(req, res) {
    const { campaignId, limit = 10 } = req.query;
    const q = {};
    if (campaignId)
        q.campaign = campaignId;
    const n = Math.min(50, Math.max(1, parseInt(String(limit), 10) || 10));
    const items = await Donation_1.Donation.find(q)
        .populate('campaign', 'title slug')
        .sort({ createdAt: -1 })
        .limit(n)
        .lean();
    const ids = items.map((d) => d._id);
    const txns = await Transaction_1.Transaction.find({ donation: { $in: ids } }).lean();
    const txMap = new Map();
    txns.forEach(tx => txMap.set(String(tx.donation), { reference: tx.reference, status: tx.status }));
    const withTx = items.map((d) => ({
        ...d,
        transaction: txMap.get(String(d._id)) || null,
    }));
    res.json({ items: withTx });
}
// GET /donations/reference/:reference -> find transaction and return donation + campaign mapping
async function getDonationByReference(req, res) {
    const { reference } = req.params;
    if (!reference)
        return res.status(400).json({ message: 'reference is required' });
    const txn = await Transaction_1.Transaction.findOne({ reference }).lean();
    if (!txn)
        return res.status(404).json({ message: 'Transaction not found' });
    const donation = await Donation_1.Donation.findById(txn.donation).lean();
    if (!donation)
        return res.status(404).json({ message: 'Donation not found' });
    res.json({ donation, transaction: { reference: txn.reference, status: txn.status }, campaignId: donation.campaign });
}
