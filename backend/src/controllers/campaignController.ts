import { Request, Response } from 'express';
import { Campaign } from '../models/Campaign';
import sanitizeHtml from 'sanitize-html';
import { AuthRequest } from '../middleware/auth';
import { slugify } from '../utils/slugify';

export async function listCampaigns(req: Request, res: Response) {
  const page = Math.max(1, parseInt((req.query.page as string) || '1', 10));
  const limit = Math.min(50, Math.max(1, parseInt((req.query.limit as string) || '12', 10)));
  const skip = (page - 1) * limit;
  const status = (req.query.status as string | undefined);
  const q = (req.query.q as string | undefined) || '';
  const filter: Record<string, any> = {};
  // Default for public is approved; allow status=all to include all
  if (status && status !== 'all') filter.status = status; else if (!status) filter.status = 'approved';
  if (q) filter.title = { $regex: q, $options: 'i' };

  const [items, total] = await Promise.all([
    Campaign.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Campaign.countDocuments(filter),
  ]);
  res.json({ page, limit, total, items });
}

export async function getCampaignBySlug(req: Request, res: Response) {
  const { slug } = req.params;
  const campaign = await Campaign.findOne({ slug }).lean();
  if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
  res.json(campaign);
}

export async function getCampaignById(req: Request, res: Response) {
  const { id } = req.params;
  const campaign = await Campaign.findById(id).lean();
  if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
  res.json(campaign);
}

export async function createCampaign(req: AuthRequest, res: Response) {
  const { title, story, goal, images = [], tags = [], featured = false } = req.body || {};
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
  if (!title || !story || !goal) {
    return res.status(400).json({ message: 'title, story, goal are required' });
  }
  const slug = slugify(title);
  const existing = await Campaign.findOne({ slug });
  if (existing) return res.status(409).json({ message: 'Campaign with similar title exists' });
  const cleanStory = sanitizeHtml(story, { allowedTags: [], allowedAttributes: {} });
  const doc = await Campaign.create({ title, slug, story: cleanStory, goal, owner: req.user.id, images, tags, featured, status: 'pending' });
  res.status(201).json(doc);
}

export async function updateCampaign(req: AuthRequest, res: Response) {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
  const { id } = req.params;
  const campaign = await Campaign.findById(id);
  if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
  const { title, story, goal, images, tags, featured, status } = req.body || {};
  if (title) {
    campaign.title = title;
    campaign.slug = slugify(title);
  }
  if (story !== undefined) campaign.story = sanitizeHtml(story, { allowedTags: [], allowedAttributes: {} });
  if (goal !== undefined) campaign.goal = goal;
  if (images !== undefined) campaign.images = images;
  if (tags !== undefined) campaign.tags = tags;
  if (featured !== undefined) campaign.featured = !!featured;
  if (status && ['pending','approved','rejected','completed'].includes(status) && req.user.role === 'admin') campaign.status = status;
  await campaign.save();
  res.json(campaign);
}

export async function deleteCampaign(req: AuthRequest, res: Response) {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
  const { id } = req.params;
  const campaign = await Campaign.findById(id);
  if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
  // Allow admin to delete; optionally allow owner to delete if still pending
  const isOwner = String(campaign.owner) === req.user.id;
  const canOwnerDelete = isOwner && campaign.status === 'pending';
  if (req.user.role !== 'admin' && !canOwnerDelete) return res.status(403).json({ message: 'Forbidden' });
  await campaign.deleteOne();
  res.json({ ok: true });
}
