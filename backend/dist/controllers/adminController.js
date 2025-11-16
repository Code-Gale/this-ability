"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.summary = summary;
exports.approveCampaign = approveCampaign;
exports.rejectCampaign = rejectCampaign;
exports.listPendingCampaigns = listPendingCampaigns;
exports.listUsers = listUsers;
exports.updateUserRole = updateUserRole;
exports.listPosts = listPosts;
exports.listModerationEvents = listModerationEvents;
exports.createPost = createPost;
exports.updatePost = updatePost;
exports.deletePost = deletePost;
const Campaign_1 = require("../models/Campaign");
const User_1 = require("../models/User");
const Donation_1 = require("../models/Donation");
const Post_1 = require("../models/Post");
const sanitize_html_1 = __importDefault(require("sanitize-html"));
const ModerationEvent_1 = require("../models/ModerationEvent");
async function summary(_req, res) {
    const [campaigns, pendingCampaigns, users, donations, posts, moderationEvents] = await Promise.all([
        Campaign_1.Campaign.countDocuments({}),
        Campaign_1.Campaign.countDocuments({ status: 'pending' }),
        User_1.User.countDocuments({}),
        Donation_1.Donation.countDocuments({}),
        Post_1.Post.countDocuments({}),
        ModerationEvent_1.ModerationEvent.countDocuments({}),
    ]);
    res.json({ campaigns, pendingCampaigns, users, donations, posts, moderationEvents });
}
async function approveCampaign(req, res) {
    const { id } = req.params;
    const doc = await Campaign_1.Campaign.findByIdAndUpdate(id, { status: 'approved' }, { new: true });
    if (!doc)
        return res.status(404).json({ message: 'Campaign not found' });
    await ModerationEvent_1.ModerationEvent.create({ actorId: req.user.id, actorRole: req.user.role, targetCampaignId: id, action: 'approve_campaign' });
    res.json(doc);
}
async function rejectCampaign(req, res) {
    const { id } = req.params;
    const doc = await Campaign_1.Campaign.findByIdAndUpdate(id, { status: 'rejected' }, { new: true });
    if (!doc)
        return res.status(404).json({ message: 'Campaign not found' });
    await ModerationEvent_1.ModerationEvent.create({ actorId: req.user.id, actorRole: req.user.role, targetCampaignId: id, action: 'reject_campaign' });
    res.json(doc);
}
async function listPendingCampaigns(req, res) {
    const { page = '1', limit = '20', search = '' } = req.query;
    const p = Math.max(parseInt(page, 10) || 1, 1);
    const l = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
    const filter = { status: 'pending' };
    if (search)
        filter.title = { $regex: search, $options: 'i' };
    const [items, total] = await Promise.all([
        Campaign_1.Campaign.find(filter).sort({ createdAt: -1 }).skip((p - 1) * l).limit(l).lean(),
        Campaign_1.Campaign.countDocuments(filter)
    ]);
    res.json({ items, page: p, limit: l, total });
}
async function listUsers(req, res) {
    const { page = '1', limit = '50', search = '' } = req.query;
    const p = Math.max(parseInt(page, 10) || 1, 1);
    const l = Math.min(Math.max(parseInt(limit, 10) || 50, 1), 200);
    const filter = {};
    if (search)
        filter.$or = [
            { name: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } }
        ];
    const [items, total] = await Promise.all([
        User_1.User.find(filter).select('name email role createdAt').sort({ createdAt: -1 }).skip((p - 1) * l).limit(l).lean(),
        User_1.User.countDocuments(filter)
    ]);
    res.json({ items, page: p, limit: l, total });
}
async function updateUserRole(req, res) {
    const { id } = req.params;
    const { role } = req.body || {};
    if (!['admin', 'contributor', 'donor'].includes(role))
        return res.status(400).json({ message: 'Invalid role' });
    const user = await User_1.User.findByIdAndUpdate(id, { role }, { new: true }).select('name email role');
    if (!user)
        return res.status(404).json({ message: 'User not found' });
    res.json({ user });
}
async function listPosts(req, res) {
    const { page = '1', limit = '60', search = '' } = req.query;
    const p = Math.max(parseInt(page, 10) || 1, 1);
    const l = Math.min(Math.max(parseInt(limit, 10) || 60, 1), 300);
    const filter = {};
    if (search)
        filter.title = { $regex: search, $options: 'i' };
    const [items, total] = await Promise.all([
        Post_1.Post.find(filter).select('title slug category createdAt').sort({ createdAt: -1 }).skip((p - 1) * l).limit(l).lean(),
        Post_1.Post.countDocuments(filter)
    ]);
    res.json({ items, page: p, limit: l, total });
}
async function listModerationEvents(req, res) {
    const { page = '1', limit = '50' } = req.query;
    const p = Math.max(parseInt(page, 10) || 1, 1);
    const l = Math.min(Math.max(parseInt(limit, 10) || 50, 1), 200);
    const [items, total] = await Promise.all([
        ModerationEvent_1.ModerationEvent.find({}).sort({ createdAt: -1 }).skip((p - 1) * l).limit(l).lean(),
        ModerationEvent_1.ModerationEvent.countDocuments({})
    ]);
    res.json({ items, page: p, limit: l, total });
}
async function createPost(req, res) {
    const { title, excerpt, category, content } = req.body || {};
    if (!title || !excerpt || !category)
        return res.status(400).json({ message: 'title, excerpt, category required' });
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
    const exists = await Post_1.Post.findOne({ slug });
    if (exists)
        return res.status(409).json({ message: 'Post with similar title exists' });
    const cleanContent = (0, sanitize_html_1.default)(content || '', { allowedTags: [], allowedAttributes: {} });
    const post = await Post_1.Post.create({ title, excerpt, category, content: cleanContent, slug });
    res.status(201).json({ post });
}
async function updatePost(req, res) {
    const { id } = req.params;
    const { title, excerpt, category, content } = req.body || {};
    const post = await Post_1.Post.findById(id);
    if (!post)
        return res.status(404).json({ message: 'Post not found' });
    if (title)
        post.title = title;
    if (excerpt)
        post.excerpt = excerpt;
    if (category)
        post.category = category;
    if (content !== undefined)
        post.content = (0, sanitize_html_1.default)(content, { allowedTags: [], allowedAttributes: {} });
    await post.save();
    res.json({ post });
}
async function deletePost(req, res) {
    const { id } = req.params;
    const deleted = await Post_1.Post.findByIdAndDelete(id);
    if (!deleted)
        return res.status(404).json({ message: 'Post not found' });
    res.json({ ok: true });
}
