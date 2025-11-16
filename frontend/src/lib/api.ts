import { Campaign, Post } from './types';

const BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:5000/api';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const url = path.startsWith('http') ? path : `${BASE}${path}`;
  const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
  // Preserve any provided headers, and only add Authorization if not already set
  const providedHeaders = (init?.headers || {}) as Record<string, string>;
  const hasAuth = Object.keys(providedHeaders).some(k => k.toLowerCase() === 'authorization');
  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token && !hasAuth ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers || {}),
    },
    cache: 'no-store',
    credentials: 'include'
  });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

export const api = {
  listCampaigns: (qs: Record<string, any> = {}) => {
    const query = new URLSearchParams(qs as any).toString();
    return request<{ page: number; limit: number; total: number; items: Campaign[] }>(`/campaigns${query ? `?${query}` : ''}`);
  },
  getCampaign: (slug: string) => request<Campaign>(`/campaigns/${slug}`),
  getCampaignById: (id: string) => request<Campaign>(`/campaigns/id/${id}`),
  createCampaign: (data: { title: string; story: string; goal: number; images?: string[]; tags?: string[]; featured?: boolean }) =>
    request<any>(`/campaigns`, { method: 'POST', body: JSON.stringify(data) }),
  updateCampaign: (id: string, data: Partial<{ title: string; story: string; goal: number; images: string[]; tags: string[]; featured: boolean; status: string }>) =>
    request<any>(`/campaigns/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteCampaign: (id: string) => request<{ ok: boolean }>(`/campaigns/${id}`, { method: 'DELETE' }),
  uploadCampaignImage: async (file: File) => {
    const form = new FormData();
    form.append('image', file);
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    const res = await fetch(`${BASE}/uploads/campaign-image`, {
      method: 'POST',
      body: form,
      credentials: 'include',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    if (!res.ok) throw new Error(`Upload failed ${res.status}`);
    return res.json() as Promise<{ url: string }>; 
  },
  initDonation: (campaignId: string, body: { amount: number; email: string; anonymous?: boolean }) =>
    request<{ authorization_url?: string; reference: string }>(`/donations/${campaignId}`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  listDonations: (qs: Record<string, any> = {}) => {
    const query = new URLSearchParams(qs as any).toString();
    return request<{ items: Array<{ amount: number; anonymous: boolean; createdAt: string }> }>(`/donations${query ? `?${query}` : ''}`);
  },
  getDonationByReference: (reference: string) => request<{ donation: any; transaction: { reference: string; status: string }; campaignId: string }>(`/donations/reference/${reference}`),
  listPosts: (qs: Record<string, any> = {}) => {
    const query = new URLSearchParams(qs as any).toString();
    return request<{ page: number; limit: number; total: number; items: Post[] }>(`/posts${query ? `?${query}` : ''}`);
  },
  getPost: (slug: string) => request<Post>(`/posts/${slug}`),
  login: (email: string, password: string) => request<{ accessToken: string; user: { id: string; name: string; email: string; role: string } }>(`/auth/login`, {
    method: 'POST',
    body: JSON.stringify({ email, password })
  }),
  register: (name: string, email: string, password: string) => request<{ accessToken: string; user: { id: string; name: string; email: string; role: string } }>(`/auth/register`, {
    method: 'POST',
    body: JSON.stringify({ name, email, password })
  }),
  me: (accessToken: string) => request<{ user: { id: string; name: string; email: string; role: string } }>(`/auth/me`, {
    headers: { Authorization: `Bearer ${accessToken}` }
  }),
  refresh: () => request<{ accessToken: string }>(`/auth/refresh`, { method: 'POST' }),
  logout: () => request<{ ok: boolean }>(`/auth/logout`, { method: 'POST' }),
  // Admin endpoints
  adminSummary: (token: string) => request<{ campaigns: number; pendingCampaigns: number; users: number; donations: number; posts: number }>(`/admin/summary`, { headers: { Authorization: `Bearer ${token}` } }),
  adminPendingCampaigns: (token: string, qs: Record<string, any> = {}) => {
    const query = new URLSearchParams(qs as any).toString();
    return request<{ items: any[]; page: number; limit: number; total: number }>(`/admin/campaigns/pending${query?`?${query}`:''}`, { headers: { Authorization: `Bearer ${token}` } });
  },
  adminApproveCampaign: (token: string, id: string) => request<any>(`/admin/campaigns/${id}/approve`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } }),
  adminRejectCampaign: (token: string, id: string) => request<any>(`/admin/campaigns/${id}/reject`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } }),
  adminUsers: (token: string, qs: Record<string, any> = {}) => {
    const query = new URLSearchParams(qs as any).toString();
    return request<{ items: Array<{ _id: string; name: string; email: string; role: string }>; page: number; limit: number; total: number }>(`/admin/users${query?`?${query}`:''}`, { headers: { Authorization: `Bearer ${token}` } });
  },
  adminUpdateUserRole: (token: string, id: string, role: string) => request<{ user: { _id: string; name: string; email: string; role: string } }>(`/admin/users/${id}/role`, { method: 'PATCH', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify({ role }) }),
  adminPosts: (token: string, qs: Record<string, any> = {}) => {
    const query = new URLSearchParams(qs as any).toString();
    return request<{ items: Array<{ _id: string; title: string; slug: string; category: string }>; page: number; limit: number; total: number }>(`/admin/posts${query?`?${query}`:''}`, { headers: { Authorization: `Bearer ${token}` } });
  },
  adminCreatePost: (token: string, data: any) => request<{ post: any }>(`/admin/posts`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(data) }),
  adminUpdatePost: (token: string, id: string, data: any) => request<{ post: any }>(`/admin/posts/${id}`, { method: 'PATCH', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(data) }),
  adminDeletePost: (token: string, id: string) => request<{ ok: boolean }>(`/admin/posts/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }),
  adminModerationEvents: (token: string, qs: Record<string, any> = {}) => {
    const query = new URLSearchParams(qs as any).toString();
    return request<{ items: any[]; page: number; limit: number; total: number }>(`/admin/moderation/events${query?`?${query}`:''}`, { headers: { Authorization: `Bearer ${token}` } });
  },
};
