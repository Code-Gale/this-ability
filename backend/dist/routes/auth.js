"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authController_1 = require("../controllers/authController");
const router = (0, express_1.Router)();
// POST /auth/register
router.post('/register', authController_1.register);
// POST /auth/login
router.post('/login', authController_1.login);
// POST /auth/refresh
router.post('/refresh', authController_1.refreshToken);
// POST /auth/logout
router.post('/logout', authController_1.logout);
// GET /auth/me
router.get('/me', authController_1.me);
// POST /auth/password/reset/request
router.post('/password/reset/request', authController_1.requestPasswordReset);
// POST /auth/password/reset
router.post('/password/reset', authController_1.resetPassword);
exports.default = router;
