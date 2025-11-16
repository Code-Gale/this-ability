// Shared frontend types (initial skeleton)
export interface User {
  _id?: string;
  name: string;
  email: string;
  role: 'admin' | 'contributor' | 'donor';
  createdAt?: string;
}

export interface Campaign {
  _id?: string;
  title: string;
  slug: string;
  story: string;
  goal: number;
  raised: number;
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  ownerId: string;
  images?: string[];
  tags?: string[];
  featured?: boolean;
  cover?: string;
  createdAt?: string;
}

export interface Post {
  _id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: 'physical' | 'visual' | 'hearing' | 'cognitive' | 'mental';
  createdAt?: string;
}

export interface Donation {
  _id?: string;
  campaignId: string;
  amount: number;
  donorId?: string;
  anonymous?: boolean;
  createdAt?: string;
}
