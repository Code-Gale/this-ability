"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listCampaigns = listCampaigns;
exports.getCampaignBySlug = getCampaignBySlug;
exports.getCampaignById = getCampaignById;
exports.createCampaign = createCampaign;
exports.updateCampaign = updateCampaign;
exports.deleteCampaign = deleteCampaign;
const Campaign_1 = require("../models/Campaign");
const sanitize_html_1 = __importDefault(require("sanitize-html"));
const slugify_1 = require("../utils/slugify");
async function listCampaigns(req, res) {
    const page = Math.max(1, parseInt(req.query.page || '1', 10));
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit || '12', 10)));
    const skip = (page - 1) * limit;
    const status = req.query.status;
    const q = req.query.q || '';
    const filter = {};
    // Default for public is approved; allow status=all to include all
    if (status && status !== 'all')
        filter.status = status;
    else if (!status)
        filter.status = 'approved';
    if (q)
        filter.title = { $regex: q, $options: 'i' };
    const [items, total] = await Promise.all([
        Campaign_1.Campaign.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
        Campaign_1.Campaign.countDocuments(filter),
    ]);
    res.json({ page, limit, total, items });
}
async function getCampaignBySlug(req, res) {
    const { slug } = req.params;
    const campaign = await Campaign_1.Campaign.findOne({ slug }).lean();
    if (!campaign)
        return res.status(404).json({ message: 'Campaign not found' });
    res.json(campaign);
}
async function getCampaignById(req, res) {
    const { id } = req.params;
    const campaign = await Campaign_1.Campaign.findById(id).lean();
    if (!campaign)
        return res.status(404).json({ message: 'Campaign not found' });
    res.json(campaign);
}
async function createCampaign(req, res) {
    const { title, story, goal, images = [], tags = [], featured = false } = req.body || {};
    if (!req.user)
        return res.status(401).json({ message: 'Unauthorized' });
    if (!title || !story || !goal) {
        return res.status(400).json({ message: 'title, story, goal are required' });
    }
    const slug = (0, slugify_1.slugify)(title);
    const existing = await Campaign_1.Campaign.findOne({ slug });
    if (existing)
        return res.status(409).json({ message: 'Campaign with similar title exists' });
    const cleanStory = (0, sanitize_html_1.default)(story, { allowedTags: [], allowedAttributes: {} });
    const doc = await Campaign_1.Campaign.create({ title, slug, story: cleanStory, goal, owner: req.user.id, images, tags, featured, status: 'pending' });
    res.status(201).json(doc);
}
async function updateCampaign(req, res) {
    if (!req.user)
        return res.status(401).json({ message: 'Unauthorized' });
    const { id } = req.params;
    const campaign = await Campaign_1.Campaign.findById(id);
    if (!campaign)
        return res.status(404).json({ message: 'Campaign not found' });
    const { title, story, goal, images, tags, featured, status } = req.body || {};
    if (title) {
        campaign.title = title;
        campaign.slug = (0, slugify_1.slugify)(title);
    }
    if (story !== undefined)
        campaign.story = (0, sanitize_html_1.default)(story, { allowedTags: [], allowedAttributes: {} });
    if (goal !== undefined)
        campaign.goal = goal;
    if (images !== undefined)
        campaign.images = images;
    if (tags !== undefined)
        campaign.tags = tags;
    if (featured !== undefined)
        campaign.featured = !!featured;
    if (status && ['pending', 'approved', 'rejected', 'completed'].includes(status) && req.user.role === 'admin')
        campaign.status = status;
    await campaign.save();
    res.json(campaign);
}
async function deleteCampaign(req, res) {
    if (!req.user)
        return res.status(401).json({ message: 'Unauthorized' });
    const { id } = req.params;
    const campaign = await Campaign_1.Campaign.findById(id);
    if (!campaign)
        return res.status(404).json({ message: 'Campaign not found' });
    // Allow admin to delete; optionally allow owner to delete if still pending
    const isOwner = String(campaign.owner) === req.user.id;
    const canOwnerDelete = isOwner && campaign.status === 'pending';
    if (req.user.role !== 'admin' && !canOwnerDelete)
        return res.status(403).json({ message: 'Forbidden' });
    await campaign.deleteOne();
    res.json({ ok: true });
}
