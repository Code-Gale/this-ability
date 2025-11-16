import { Router } from 'express';
import { initDonation, paystackWebhook, listDonations, getDonationByReference } from '../controllers/donationController';

const router = Router();

// POST /donations/:campaignId
router.post('/:campaignId', initDonation);

// POST /donations/webhook/paystack
router.post('/webhook/paystack', paystackWebhook);

// GET /donations
router.get('/', listDonations);

// GET /donations/reference/:reference
router.get('/reference/:reference', getDonationByReference);

export default router;
