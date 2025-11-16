import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';
import { env } from '../config/env';
import crypto from 'crypto';
import { PasswordResetToken } from '../models/PasswordResetToken';
import { RefreshToken } from '../models/RefreshToken';

export async function register(req: Request, res: Response) {
  const { name, email, password, role } = req.body || {};
  if (!name || !email || !password) return res.status(400).json({ message: 'name, email, password are required' });
  const existing = await User.findOne({ email });
  if (existing) return res.status(409).json({ message: 'Email already registered' });
  // Prevent privilege escalation: ignore provided role unless explicitly allowed
  const allowedRole = ['admin'].includes(role) ? 'donor' : (role || 'donor');
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, passwordHash, role: allowedRole });
  const accessToken = jwt.sign({ id: user._id.toString(), role: user.role }, env.JWT_SECRET, { expiresIn: '15m' });
  const refresh = await issueRefreshToken(user._id.toString());
  setRefreshCookie(res, refresh.token);
  res.status(201).json({ accessToken, user: scrubUser(user) });
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ message: 'email and password are required' });
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
  const accessToken = jwt.sign({ id: user._id.toString(), role: user.role }, env.JWT_SECRET, { expiresIn: '15m' });
  const refresh = await issueRefreshToken(user._id.toString());
  setRefreshCookie(res, refresh.token);
  res.json({ accessToken, user: scrubUser(user) });
}

export async function refreshToken(req: Request, res: Response) {
  const token = req.cookies?.refreshToken;
  if (!token) return res.status(401).json({ message: 'Missing refresh token' });
  const stored = await RefreshToken.findOne({ token, revoked: false });
  if (!stored) return res.status(401).json({ message: 'Invalid refresh token' });
  if (stored.expiresAt.getTime() < Date.now()) return res.status(401).json({ message: 'Expired refresh token' });
  const accessToken = jwt.sign({ id: stored.userId, role: stored.role }, env.JWT_SECRET, { expiresIn: '15m' });
  res.json({ accessToken });
}

export async function logout(req: Request, res: Response) {
  const token = req.cookies?.refreshToken;
  if (token) {
    await RefreshToken.updateOne({ token }, { $set: { revoked: true, revokedAt: new Date() } });
    res.clearCookie('refreshToken');
  }
  res.json({ ok: true });
}

export async function me(req: Request, res: Response) {
  const auth = extractBearer(req);
  if (!auth) return res.status(401).json({ message: 'Missing access token' });
  try {
    const payload: any = jwt.verify(auth, env.JWT_SECRET);
    const user = await User.findById(payload.id).lean();
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user: scrubUser(user) });
  } catch {
    return res.status(401).json({ message: 'Invalid token' });
  }
}

export async function requestPasswordReset(req: Request, res: Response) {
  const { email } = req.body || {};
  if (!email) return res.status(400).json({ message: 'email is required' });
  const user = await User.findOne({ email });
  if (!user) return res.status(200).json({ message: 'If the account exists, a reset email was sent.' });
  const rawToken = crypto.randomBytes(32).toString('hex');
  const hash = await bcrypt.hash(rawToken, 12);
  await PasswordResetToken.create({ userId: user._id.toString(), tokenHash: hash, expiresAt: new Date(Date.now() + 1000 * 60 * 30) });
  // In real system send email. Here we log for dev.
  console.log(`Password reset for ${email}: token=${rawToken}`);
  res.json({ message: 'Reset link generated' });
}

export async function resetPassword(req: Request, res: Response) {
  const { email, token, newPassword } = req.body || {};
  if (!email || !token || !newPassword) return res.status(400).json({ message: 'email, token, newPassword required' });
  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ message: 'Invalid reset request' });
  const record = await PasswordResetToken.findOne({ userId: user._id.toString() });
  if (!record || record.expiresAt.getTime() < Date.now()) return res.status(400).json({ message: 'Expired token' });
  const ok = await bcrypt.compare(token, record.tokenHash);
  if (!ok) return res.status(400).json({ message: 'Invalid token' });
  user.passwordHash = await bcrypt.hash(newPassword, 12);
  await user.save();
  await PasswordResetToken.deleteMany({ userId: user._id.toString() });
  res.json({ message: 'Password updated' });
}

function scrubUser(user: any) {
  return { id: user._id, name: user.name, email: user.email, role: user.role };
}

function extractBearer(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7);
}

async function issueRefreshToken(userId: string) {
  const user = await User.findById(userId).lean();
  const token = crypto.randomBytes(40).toString('hex');
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7); // 7 days
  const doc = await RefreshToken.create({ userId, role: user?.role || 'donor', token, expiresAt, revoked: false });
  return doc;
}

function setRefreshCookie(res: Response, token: string) {
  res.cookie('refreshToken', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    path: '/',
    maxAge: 1000 * 60 * 60 * 24 * 7,
  });
}
