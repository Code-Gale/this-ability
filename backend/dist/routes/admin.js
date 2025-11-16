"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const adminController_1 = require("../controllers/adminController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// GET /admin/summary
router.get('/summary', auth_1.requireAuth, auth_1.requireAdmin, adminController_1.summary);
// POST /admin/campaigns/:id/approve
router.post('/campaigns/:id/approve', auth_1.requireAuth, auth_1.requireAdmin, adminController_1.approveCampaign);
// POST /admin/campaigns/:id/reject
router.post('/campaigns/:id/reject', auth_1.requireAuth, auth_1.requireAdmin, adminController_1.rejectCampaign);
// GET /admin/campaigns/pending
router.get('/campaigns/pending', auth_1.requireAuth, auth_1.requireAdmin, adminController_1.listPendingCampaigns);
// Users management
router.get('/users', auth_1.requireAuth, auth_1.requireAdmin, adminController_1.listUsers);
router.patch('/users/:id/role', auth_1.requireAuth, auth_1.requireAdmin, adminController_1.updateUserRole);
// Posts management
router.get('/posts', auth_1.requireAuth, auth_1.requireAdmin, adminController_1.listPosts);
router.post('/posts', auth_1.requireAuth, auth_1.requireAdmin, adminController_1.createPost);
router.patch('/posts/:id', auth_1.requireAuth, auth_1.requireAdmin, adminController_1.updatePost);
router.delete('/posts/:id', auth_1.requireAuth, auth_1.requireAdmin, adminController_1.deletePost);
// Moderation events
router.get('/moderation/events', auth_1.requireAuth, auth_1.requireAdmin, adminController_1.listModerationEvents);
exports.default = router;
