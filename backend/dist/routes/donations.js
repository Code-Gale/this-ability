"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const donationController_1 = require("../controllers/donationController");
const router = (0, express_1.Router)();
// POST /donations/:campaignId
router.post('/:campaignId', donationController_1.initDonation);
// POST /donations/webhook/paystack
router.post('/webhook/paystack', donationController_1.paystackWebhook);
// GET /donations
router.get('/', donationController_1.listDonations);
// GET /donations/reference/:reference
router.get('/reference/:reference', donationController_1.getDonationByReference);
exports.default = router;
