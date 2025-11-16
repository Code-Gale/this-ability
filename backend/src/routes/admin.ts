import { Router } from 'express';
import { summary, approveCampaign, rejectCampaign, listPendingCampaigns, listUsers, updateUserRole, listPosts, createPost, updatePost, deletePost, listModerationEvents } from '../controllers/adminController';
import { requireAuth, requireAdmin } from '../middleware/auth';

const router = Router();

// GET /admin/summary
router.get('/summary', requireAuth, requireAdmin, summary);

// POST /admin/campaigns/:id/approve
router.post('/campaigns/:id/approve', requireAuth, requireAdmin, approveCampaign);
// POST /admin/campaigns/:id/reject
router.post('/campaigns/:id/reject', requireAuth, requireAdmin, rejectCampaign);

// GET /admin/campaigns/pending
router.get('/campaigns/pending', requireAuth, requireAdmin, listPendingCampaigns);

// Users management
router.get('/users', requireAuth, requireAdmin, listUsers);
router.patch('/users/:id/role', requireAuth, requireAdmin, updateUserRole);

// Posts management
router.get('/posts', requireAuth, requireAdmin, listPosts);
router.post('/posts', requireAuth, requireAdmin, createPost);
router.patch('/posts/:id', requireAuth, requireAdmin, updatePost);
router.delete('/posts/:id', requireAuth, requireAdmin, deletePost);

// Moderation events
router.get('/moderation/events', requireAuth, requireAdmin, listModerationEvents);

export default router;
