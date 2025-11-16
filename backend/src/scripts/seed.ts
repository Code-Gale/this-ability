import mongoose from 'mongoose';
import { connectDB } from '../config/db';
import { Campaign } from '../models/Campaign';
import { Post } from '../models/Post';
import { User } from '../models/User';
import bcrypt from 'bcryptjs';
import { slugify } from '../utils/slugify';

async function run() {
  await connectDB();

  // Create a demo user (or fetch existing)
  // Seed an admin user (idempotent). Uses a deterministic password for local dev.
  const adminEmail = 'admin@this-ability.local';
  const adminPasswordPlain = 'AdminPass123!';
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    const passwordHash = await bcrypt.hash(adminPasswordPlain, 10);
    admin = await User.create({ name: 'Admin User', email: adminEmail, passwordHash, role: 'admin' });
    console.log(`Seeded admin user: ${adminEmail} / ${adminPasswordPlain}`);
  } else if (admin.role !== 'admin') {
    admin.role = 'admin';
    await admin.save();
    console.log(`Elevated existing user to admin: ${adminEmail}`);
  }

  // Demo contributor/donor user (for general testing)
  let user = await User.findOne({ email: 'demo@this-ability.local' });
  if (!user) {
    const demoPasswordHash = await bcrypt.hash('DemoPass123!', 10);
    user = await User.create({ name: 'Demo User', email: 'demo@this-ability.local', passwordHash: demoPasswordHash, role: 'contributor' });
    console.log('Seeded demo contributor: demo@this-ability.local / DemoPass123!');
  }

  // Seed campaigns
  const campaignSeeds = [
    { title: 'Braille Learning Kits for Schools', story: 'Equip classrooms with braille materials and training.', goal: 8000 },
    { title: 'Accessible Ramps for Community Centers', story: 'Build ramps and improve mobility access in public spaces.', goal: 12000 },
    { title: 'Assistive Tech for Job Seekers', story: 'Provide tools and coaching to unlock meaningful employment.', goal: 5000 },
  ];
  for (const c of campaignSeeds) {
    const slug = slugify(c.title);
    const exists = await Campaign.findOne({ slug });
  if (!exists) await Campaign.create({ ...c, slug, owner: user._id, status: 'approved', raised: Math.floor(c.goal * 0.35) });
  }

  // Seed posts
  const postSeeds = [
    { title: 'Understanding Visual Impairment', excerpt: 'Key insights and everyday accessibility tips.', category: 'visual' as const, content: 'Long-form content coming soon.' },
    { title: 'Inclusive Tech for Mobility', excerpt: 'Tools and tweaks that expand freedom of movement.', category: 'physical' as const, content: 'Long-form content coming soon.' },
    { title: 'Breaking Stigma Around Mental Health', excerpt: 'Language, community, and care.', category: 'mental' as const, content: 'Long-form content coming soon.' },
  ];
  for (const p of postSeeds) {
    const slug = slugify(p.title);
    const exists = await Post.findOne({ slug });
    if (!exists) await Post.create({ ...p, slug });
  }

  console.log('Seed completed');
  await mongoose.disconnect();
}

run().catch((e) => { console.error(e); process.exit(1); });
