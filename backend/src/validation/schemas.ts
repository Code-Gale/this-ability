import { z } from 'zod';

const uploadPath = z.string().regex(/^\/uploads\//);

export const campaignCreateSchema = z.object({
  title: z.string().min(3).max(150),
  story: z.string().min(10),
  goal: z.number().int().min(100).max(100000000),
  images: z.array(z.union([z.string().url(), uploadPath])).optional().default([]),
  tags: z.array(z.string().min(2).max(30)).optional().default([]),
  featured: z.boolean().optional().default(false)
});

export const campaignUpdateSchema = z.object({
  title: z.string().min(3).max(150).optional(),
  story: z.string().min(10).optional(),
  goal: z.number().int().min(100).max(100000000).optional(),
  images: z.array(z.union([z.string().url(), uploadPath])).optional(),
  tags: z.array(z.string().min(2).max(30)).optional(),
  featured: z.boolean().optional(),
  status: z.enum(['pending','approved','rejected','completed']).optional()
});

export const postCreateSchema = z.object({
  title: z.string().min(3).max(150),
  excerpt: z.string().min(10).max(300),
  category: z.enum(['physical','visual','hearing','cognitive','mental']),
  content: z.string().min(10)
});

export const postUpdateSchema = z.object({
  title: z.string().min(3).max(150).optional(),
  excerpt: z.string().min(10).max(300).optional(),
  category: z.enum(['physical','visual','hearing','cognitive','mental']).optional(),
  content: z.string().min(10).optional()
});
