"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const db_1 = require("../config/db");
const Campaign_1 = require("../models/Campaign");
const Post_1 = require("../models/Post");
const User_1 = require("../models/User");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const slugify_1 = require("../utils/slugify");
async function run() {
    await (0, db_1.connectDB)();
    // Create a demo user (or fetch existing)
    // Seed an admin user (idempotent). Uses a deterministic password for local dev.
    const adminEmail = 'admin@this-ability.local';
    const adminPasswordPlain = 'AdminPass123!';
    let admin = await User_1.User.findOne({ email: adminEmail });
    if (!admin) {
        const passwordHash = await bcryptjs_1.default.hash(adminPasswordPlain, 10);
        admin = await User_1.User.create({ name: 'Admin User', email: adminEmail, passwordHash, role: 'admin' });
        console.log(`Seeded admin user: ${adminEmail} / ${adminPasswordPlain}`);
    }
    else if (admin.role !== 'admin') {
        admin.role = 'admin';
        await admin.save();
        console.log(`Elevated existing user to admin: ${adminEmail}`);
    }
    // Demo contributor/donor user (for general testing)
    let user = await User_1.User.findOne({ email: 'demo@this-ability.local' });
    if (!user) {
        const demoPasswordHash = await bcryptjs_1.default.hash('DemoPass123!', 10);
        user = await User_1.User.create({ name: 'Demo User', email: 'demo@this-ability.local', passwordHash: demoPasswordHash, role: 'contributor' });
        console.log('Seeded demo contributor: demo@this-ability.local / DemoPass123!');
    }
    // Seed campaigns
    const campaignSeeds = [
        { title: 'Braille Learning Kits for Schools', story: 'Equip classrooms with braille materials and training.', goal: 8000 },
        { title: 'Accessible Ramps for Community Centers', story: 'Build ramps and improve mobility access in public spaces.', goal: 12000 },
        { title: 'Assistive Tech for Job Seekers', story: 'Provide tools and coaching to unlock meaningful employment.', goal: 5000 },
    ];
    for (const c of campaignSeeds) {
        const slug = (0, slugify_1.slugify)(c.title);
        const exists = await Campaign_1.Campaign.findOne({ slug });
        if (!exists)
            await Campaign_1.Campaign.create({ ...c, slug, owner: user._id, status: 'approved', raised: Math.floor(c.goal * 0.35) });
    }
    // Seed posts
    const postSeeds = [
        { title: 'Understanding Visual Impairment', excerpt: 'Key insights and everyday accessibility tips.', category: 'visual', content: 'Long-form content coming soon.' },
        { title: 'Inclusive Tech for Mobility', excerpt: 'Tools and tweaks that expand freedom of movement.', category: 'physical', content: 'Long-form content coming soon.' },
        { title: 'Breaking Stigma Around Mental Health', excerpt: 'Language, community, and care.', category: 'mental', content: 'Long-form content coming soon.' },
    ];
    for (const p of postSeeds) {
        const slug = (0, slugify_1.slugify)(p.title);
        const exists = await Post_1.Post.findOne({ slug });
        if (!exists)
            await Post_1.Post.create({ ...p, slug });
    }
    console.log('Seed completed');
    await mongoose_1.default.disconnect();
}
run().catch((e) => { console.error(e); process.exit(1); });
