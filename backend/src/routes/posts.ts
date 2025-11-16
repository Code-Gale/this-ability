import { Router } from 'express';
import { listPosts, getPostBySlug, createPost } from '../controllers/postController';

const router = Router();

// GET /posts
router.get('/', listPosts);

// GET /posts/:slug
router.get('/:slug', getPostBySlug);

// POST /posts
router.post('/', createPost);

export default router;
