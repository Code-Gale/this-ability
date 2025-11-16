"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.postUpdateSchema = exports.postCreateSchema = exports.campaignUpdateSchema = exports.campaignCreateSchema = void 0;
const zod_1 = require("zod");
const uploadPath = zod_1.z.string().regex(/^\/uploads\//);
exports.campaignCreateSchema = zod_1.z.object({
    title: zod_1.z.string().min(3).max(150),
    story: zod_1.z.string().min(10),
    goal: zod_1.z.number().int().min(100).max(100000000),
    images: zod_1.z.array(zod_1.z.union([zod_1.z.string().url(), uploadPath])).optional().default([]),
    tags: zod_1.z.array(zod_1.z.string().min(2).max(30)).optional().default([]),
    featured: zod_1.z.boolean().optional().default(false)
});
exports.campaignUpdateSchema = zod_1.z.object({
    title: zod_1.z.string().min(3).max(150).optional(),
    story: zod_1.z.string().min(10).optional(),
    goal: zod_1.z.number().int().min(100).max(100000000).optional(),
    images: zod_1.z.array(zod_1.z.union([zod_1.z.string().url(), uploadPath])).optional(),
    tags: zod_1.z.array(zod_1.z.string().min(2).max(30)).optional(),
    featured: zod_1.z.boolean().optional(),
    status: zod_1.z.enum(['pending', 'approved', 'rejected', 'completed']).optional()
});
exports.postCreateSchema = zod_1.z.object({
    title: zod_1.z.string().min(3).max(150),
    excerpt: zod_1.z.string().min(10).max(300),
    category: zod_1.z.enum(['physical', 'visual', 'hearing', 'cognitive', 'mental']),
    content: zod_1.z.string().min(10)
});
exports.postUpdateSchema = zod_1.z.object({
    title: zod_1.z.string().min(3).max(150).optional(),
    excerpt: zod_1.z.string().min(10).max(300).optional(),
    category: zod_1.z.enum(['physical', 'visual', 'hearing', 'cognitive', 'mental']).optional(),
    content: zod_1.z.string().min(10).optional()
});
