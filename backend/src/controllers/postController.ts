import { Request, Response } from 'express';
import { Post } from '../models/Post';
import { slugify } from '../utils/slugify';

export async function listPosts(req: Request, res: Response) {
  const page = Math.max(1, parseInt((req.query.page as string) || '1', 10));
  const limit = Math.min(50, Math.max(1, parseInt((req.query.limit as string) || '12', 10)));
  const skip = (page - 1) * limit;
  const category = (req.query.category as string) || undefined;

  const where = category ? { category } : {} as any;
  const [items, total] = await Promise.all([
    Post.find(where).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Post.countDocuments(where),
  ]);
  res.json({ page, limit, total, items });
}

export async function getPostBySlug(req: Request, res: Response) {
  const { slug } = req.params;
  const post = await Post.findOne({ slug }).lean();
  if (!post) return res.status(404).json({ message: 'Post not found' });
  res.json(post);
}

export async function createPost(req: Request, res: Response) {
  const { title, excerpt, content, category } = req.body || {};
  if (!title || !excerpt || !content || !category) {
    return res.status(400).json({ message: 'title, excerpt, content, category are required' });
  }
  const slug = slugify(title);
  const existing = await Post.findOne({ slug });
  if (existing) return res.status(409).json({ message: 'Post with similar title exists' });
  const doc = await Post.create({ title, slug, excerpt, content, category });
  res.status(201).json(doc);
}
