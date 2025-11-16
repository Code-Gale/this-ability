"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initializeTransaction = initializeTransaction;
// Paystack integration stub
const axios_1 = __importDefault(require("axios"));
const env_1 = require("../config/env");
const PAYSTACK_BASE = 'https://api.paystack.co';
async function initializeTransaction(amount, email) {
    // convert to kobo (if using NGN) or adapt for USD if different currency logic added later
    const data = { amount, email };
    const res = await axios_1.default.post(`${PAYSTACK_BASE}/transaction/initialize`, data, {
        headers: { Authorization: `Bearer ${env_1.env.PAYSTACK_SECRET_KEY}` }
    });
    return res.data;
}
