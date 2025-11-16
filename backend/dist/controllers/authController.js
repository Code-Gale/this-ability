"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = register;
exports.login = login;
exports.refreshToken = refreshToken;
exports.logout = logout;
exports.me = me;
exports.requestPasswordReset = requestPasswordReset;
exports.resetPassword = resetPassword;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_1 = require("../models/User");
const env_1 = require("../config/env");
const crypto_1 = __importDefault(require("crypto"));
const PasswordResetToken_1 = require("../models/PasswordResetToken");
const RefreshToken_1 = require("../models/RefreshToken");
async function register(req, res) {
    const { name, email, password, role } = req.body || {};
    if (!name || !email || !password)
        return res.status(400).json({ message: 'name, email, password are required' });
    const existing = await User_1.User.findOne({ email });
    if (existing)
        return res.status(409).json({ message: 'Email already registered' });
    // Prevent privilege escalation: ignore provided role unless explicitly allowed
    const allowedRole = ['admin'].includes(role) ? 'donor' : (role || 'donor');
    const passwordHash = await bcryptjs_1.default.hash(password, 12);
    const user = await User_1.User.create({ name, email, passwordHash, role: allowedRole });
    const accessToken = jsonwebtoken_1.default.sign({ id: user._id.toString(), role: user.role }, env_1.env.JWT_SECRET, { expiresIn: '15m' });
    const refresh = await issueRefreshToken(user._id.toString());
    setRefreshCookie(res, refresh.token);
    res.status(201).json({ accessToken, user: scrubUser(user) });
}
async function login(req, res) {
    const { email, password } = req.body || {};
    if (!email || !password)
        return res.status(400).json({ message: 'email and password are required' });
    const user = await User_1.User.findOne({ email });
    if (!user)
        return res.status(401).json({ message: 'Invalid credentials' });
    const ok = await bcryptjs_1.default.compare(password, user.passwordHash);
    if (!ok)
        return res.status(401).json({ message: 'Invalid credentials' });
    const accessToken = jsonwebtoken_1.default.sign({ id: user._id.toString(), role: user.role }, env_1.env.JWT_SECRET, { expiresIn: '15m' });
    const refresh = await issueRefreshToken(user._id.toString());
    setRefreshCookie(res, refresh.token);
    res.json({ accessToken, user: scrubUser(user) });
}
async function refreshToken(req, res) {
    const token = req.cookies?.refreshToken;
    if (!token)
        return res.status(401).json({ message: 'Missing refresh token' });
    const stored = await RefreshToken_1.RefreshToken.findOne({ token, revoked: false });
    if (!stored)
        return res.status(401).json({ message: 'Invalid refresh token' });
    if (stored.expiresAt.getTime() < Date.now())
        return res.status(401).json({ message: 'Expired refresh token' });
    const accessToken = jsonwebtoken_1.default.sign({ id: stored.userId, role: stored.role }, env_1.env.JWT_SECRET, { expiresIn: '15m' });
    res.json({ accessToken });
}
async function logout(req, res) {
    const token = req.cookies?.refreshToken;
    if (token) {
        await RefreshToken_1.RefreshToken.updateOne({ token }, { $set: { revoked: true, revokedAt: new Date() } });
        res.clearCookie('refreshToken');
    }
    res.json({ ok: true });
}
async function me(req, res) {
    const auth = extractBearer(req);
    if (!auth)
        return res.status(401).json({ message: 'Missing access token' });
    try {
        const payload = jsonwebtoken_1.default.verify(auth, env_1.env.JWT_SECRET);
        const user = await User_1.User.findById(payload.id).lean();
        if (!user)
            return res.status(404).json({ message: 'User not found' });
        res.json({ user: scrubUser(user) });
    }
    catch {
        return res.status(401).json({ message: 'Invalid token' });
    }
}
async function requestPasswordReset(req, res) {
    const { email } = req.body || {};
    if (!email)
        return res.status(400).json({ message: 'email is required' });
    const user = await User_1.User.findOne({ email });
    if (!user)
        return res.status(200).json({ message: 'If the account exists, a reset email was sent.' });
    const rawToken = crypto_1.default.randomBytes(32).toString('hex');
    const hash = await bcryptjs_1.default.hash(rawToken, 12);
    await PasswordResetToken_1.PasswordResetToken.create({ userId: user._id.toString(), tokenHash: hash, expiresAt: new Date(Date.now() + 1000 * 60 * 30) });
    // In real system send email. Here we log for dev.
    console.log(`Password reset for ${email}: token=${rawToken}`);
    res.json({ message: 'Reset link generated' });
}
async function resetPassword(req, res) {
    const { email, token, newPassword } = req.body || {};
    if (!email || !token || !newPassword)
        return res.status(400).json({ message: 'email, token, newPassword required' });
    const user = await User_1.User.findOne({ email });
    if (!user)
        return res.status(400).json({ message: 'Invalid reset request' });
    const record = await PasswordResetToken_1.PasswordResetToken.findOne({ userId: user._id.toString() });
    if (!record || record.expiresAt.getTime() < Date.now())
        return res.status(400).json({ message: 'Expired token' });
    const ok = await bcryptjs_1.default.compare(token, record.tokenHash);
    if (!ok)
        return res.status(400).json({ message: 'Invalid token' });
    user.passwordHash = await bcryptjs_1.default.hash(newPassword, 12);
    await user.save();
    await PasswordResetToken_1.PasswordResetToken.deleteMany({ userId: user._id.toString() });
    res.json({ message: 'Password updated' });
}
function scrubUser(user) {
    return { id: user._id, name: user.name, email: user.email, role: user.role };
}
function extractBearer(req) {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer '))
        return null;
    return header.slice(7);
}
async function issueRefreshToken(userId) {
    const user = await User_1.User.findById(userId).lean();
    const token = crypto_1.default.randomBytes(40).toString('hex');
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7); // 7 days
    const doc = await RefreshToken_1.RefreshToken.create({ userId, role: user?.role || 'donor', token, expiresAt, revoked: false });
    return doc;
}
function setRefreshCookie(res, token) {
    res.cookie('refreshToken', token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: false,
        path: '/',
        maxAge: 1000 * 60 * 60 * 24 * 7,
    });
}
