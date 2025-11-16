import { Router } from 'express';
import { listCampaigns, getCampaignBySlug, createCampaign, getCampaignById, updateCampaign, deleteCampaign } from '../controllers/campaignController';
import { requireAuth, requireAdmin } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { campaignCreateSchema, campaignUpdateSchema } from '../validation/schemas';

const router = Router();

// GET /campaigns
router.get('/', listCampaigns);

// GET /campaigns/:slug
router.get('/:slug', getCampaignBySlug);

// GET /campaigns/id/:id
router.get('/id/:id', getCampaignById);

// POST /campaigns (authenticated contributor/admin)
router.post('/', requireAuth, validate(campaignCreateSchema), createCampaign);

// PATCH /campaigns/:id (admin or owner if still pending)
router.patch('/:id', requireAuth, validate(campaignUpdateSchema), updateCampaign);

// DELETE /campaigns/:id (admin; or owner if still pending)
router.delete('/:id', requireAuth, deleteCampaign);

export default router;
