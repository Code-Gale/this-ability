"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listPosts = listPosts;
exports.getPostBySlug = getPostBySlug;
exports.createPost = createPost;
const Post_1 = require("../models/Post");
const slugify_1 = require("../utils/slugify");
async function listPosts(req, res) {
    const page = Math.max(1, parseInt(req.query.page || '1', 10));
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit || '12', 10)));
    const skip = (page - 1) * limit;
    const category = req.query.category || undefined;
    const where = category ? { category } : {};
    const [items, total] = await Promise.all([
        Post_1.Post.find(where).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
        Post_1.Post.countDocuments(where),
    ]);
    res.json({ page, limit, total, items });
}
async function getPostBySlug(req, res) {
    const { slug } = req.params;
    const post = await Post_1.Post.findOne({ slug }).lean();
    if (!post)
        return res.status(404).json({ message: 'Post not found' });
    res.json(post);
}
async function createPost(req, res) {
    const { title, excerpt, content, category } = req.body || {};
    if (!title || !excerpt || !content || !category) {
        return res.status(400).json({ message: 'title, excerpt, content, category are required' });
    }
    const slug = (0, slugify_1.slugify)(title);
    const existing = await Post_1.Post.findOne({ slug });
    if (existing)
        return res.status(409).json({ message: 'Post with similar title exists' });
    const doc = await Post_1.Post.create({ title, slug, excerpt, content, category });
    res.status(201).json(doc);
}
