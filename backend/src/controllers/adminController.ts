import { Request, Response } from 'express';
import { Campaign } from '../models/Campaign';
import { User } from '../models/User';
import { Donation } from '../models/Donation';
import { Post } from '../models/Post';
import sanitizeHtml from 'sanitize-html';
import { ModerationEvent } from '../models/ModerationEvent';

export async function summary(_req: Request, res: Response) {
  const [campaigns, pendingCampaigns, users, donations, posts, moderationEvents] = await Promise.all([
    Campaign.countDocuments({}),
    Campaign.countDocuments({ status: 'pending' }),
    User.countDocuments({}),
    Donation.countDocuments({}),
    Post.countDocuments({}),
    ModerationEvent.countDocuments({}),
  ]);
  res.json({ campaigns, pendingCampaigns, users, donations, posts, moderationEvents });
}

export async function approveCampaign(req: Request, res: Response) {
  const { id } = req.params;
  const doc = await Campaign.findByIdAndUpdate(id, { status: 'approved' }, { new: true });
  if (!doc) return res.status(404).json({ message: 'Campaign not found' });
  await ModerationEvent.create({ actorId: (req as any).user.id, actorRole: (req as any).user.role, targetCampaignId: id, action: 'approve_campaign' });
  res.json(doc);
}

export async function rejectCampaign(req: Request, res: Response) {
  const { id } = req.params;
  const doc = await Campaign.findByIdAndUpdate(id, { status: 'rejected' }, { new: true });
  if (!doc) return res.status(404).json({ message: 'Campaign not found' });
  await ModerationEvent.create({ actorId: (req as any).user.id, actorRole: (req as any).user.role, targetCampaignId: id, action: 'reject_campaign' });
  res.json(doc);
}

export async function listPendingCampaigns(req: Request, res: Response) {
  const { page = '1', limit = '20', search = '' } = req.query as Record<string,string>;
  const p = Math.max(parseInt(page,10)||1,1);
  const l = Math.min(Math.max(parseInt(limit,10)||20,1),100);
  const filter: any = { status: 'pending' };
  if (search) filter.title = { $regex: search, $options: 'i' };
  const [items, total] = await Promise.all([
    Campaign.find(filter).sort({ createdAt: -1 }).skip((p-1)*l).limit(l).lean(),
    Campaign.countDocuments(filter)
  ]);
  res.json({ items, page: p, limit: l, total });
}

export async function listUsers(req: Request, res: Response) {
  const { page = '1', limit = '50', search = '' } = req.query as Record<string,string>;
  const p = Math.max(parseInt(page,10)||1,1);
  const l = Math.min(Math.max(parseInt(limit,10)||50,1),200);
  const filter: any = {};
  if (search) filter.$or = [
    { name: { $regex: search, $options: 'i' } },
    { email: { $regex: search, $options: 'i' } }
  ];
  const [items, total] = await Promise.all([
    User.find(filter).select('name email role createdAt').sort({ createdAt: -1 }).skip((p-1)*l).limit(l).lean(),
    User.countDocuments(filter)
  ]);
  res.json({ items, page: p, limit: l, total });
}

export async function updateUserRole(req: Request, res: Response) {
  const { id } = req.params;
  const { role } = req.body || {};
  if (!['admin', 'contributor', 'donor'].includes(role)) return res.status(400).json({ message: 'Invalid role' });
  const user = await User.findByIdAndUpdate(id, { role }, { new: true }).select('name email role');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ user });
}

export async function listPosts(req: Request, res: Response) {
  const { page = '1', limit = '60', search = '' } = req.query as Record<string,string>;
  const p = Math.max(parseInt(page,10)||1,1);
  const l = Math.min(Math.max(parseInt(limit,10)||60,1),300);
  const filter: any = {};
  if (search) filter.title = { $regex: search, $options: 'i' };
  const [items, total] = await Promise.all([
    Post.find(filter).select('title slug category createdAt').sort({ createdAt: -1 }).skip((p-1)*l).limit(l).lean(),
    Post.countDocuments(filter)
  ]);
  res.json({ items, page: p, limit: l, total });
}

export async function listModerationEvents(req: Request, res: Response) {
  const { page = '1', limit = '50' } = req.query as Record<string,string>;
  const p = Math.max(parseInt(page,10)||1,1);
  const l = Math.min(Math.max(parseInt(limit,10)||50,1),200);
  const [items, total] = await Promise.all([
    ModerationEvent.find({}).sort({ createdAt: -1 }).skip((p-1)*l).limit(l).lean(),
    ModerationEvent.countDocuments({})
  ]);
  res.json({ items, page: p, limit: l, total });
}

export async function createPost(req: Request, res: Response) {
  const { title, excerpt, category, content } = req.body || {};
  if (!title || !excerpt || !category) return res.status(400).json({ message: 'title, excerpt, category required' });
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0,80);
  const exists = await Post.findOne({ slug });
  if (exists) return res.status(409).json({ message: 'Post with similar title exists' });
  const cleanContent = sanitizeHtml(content || '', { allowedTags: [], allowedAttributes: {} });
  const post = await Post.create({ title, excerpt, category, content: cleanContent, slug });
  res.status(201).json({ post });
}

export async function updatePost(req: Request, res: Response) {
  const { id } = req.params;
  const { title, excerpt, category, content } = req.body || {};
  const post = await Post.findById(id);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  if (title) post.title = title;
  if (excerpt) post.excerpt = excerpt;
  if (category) post.category = category;
  if (content !== undefined) post.content = sanitizeHtml(content, { allowedTags: [], allowedAttributes: {} });
  await post.save();
  res.json({ post });
}

export async function deletePost(req: Request, res: Response) {
  const { id } = req.params;
  const deleted = await Post.findByIdAndDelete(id);
  if (!deleted) return res.status(404).json({ message: 'Post not found' });
  res.json({ ok: true });
}
