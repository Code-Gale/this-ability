"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const campaignController_1 = require("../controllers/campaignController");
const auth_1 = require("../middleware/auth");
const validate_1 = require("../middleware/validate");
const schemas_1 = require("../validation/schemas");
const router = (0, express_1.Router)();
// GET /campaigns
router.get('/', campaignController_1.listCampaigns);
// GET /campaigns/:slug
router.get('/:slug', campaignController_1.getCampaignBySlug);
// GET /campaigns/id/:id
router.get('/id/:id', campaignController_1.getCampaignById);
// POST /campaigns (authenticated contributor/admin)
router.post('/', auth_1.requireAuth, (0, validate_1.validate)(schemas_1.campaignCreateSchema), campaignController_1.createCampaign);
// PATCH /campaigns/:id (admin or owner if still pending)
router.patch('/:id', auth_1.requireAuth, (0, validate_1.validate)(schemas_1.campaignUpdateSchema), campaignController_1.updateCampaign);
// DELETE /campaigns/:id (admin; or owner if still pending)
router.delete('/:id', auth_1.requireAuth, campaignController_1.deleteCampaign);
exports.default = router;
