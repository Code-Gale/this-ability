// Paystack integration stub
import axios from 'axios';
import { env } from '../config/env';

const PAYSTACK_BASE = 'https://api.paystack.co';

export async function initializeTransaction(amount: number, email: string) {
  // convert to kobo (if using NGN) or adapt for USD if different currency logic added later
  const data = { amount, email };
  const res = await axios.post(`${PAYSTACK_BASE}/transaction/initialize`, data, {
    headers: { Authorization: `Bearer ${env.PAYSTACK_SECRET_KEY}` }
  });
  return res.data;
}
