"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const postController_1 = require("../controllers/postController");
const router = (0, express_1.Router)();
// GET /posts
router.get('/', postController_1.listPosts);
// GET /posts/:slug
router.get('/:slug', postController_1.getPostBySlug);
// POST /posts
router.post('/', postController_1.createPost);
exports.default = router;
