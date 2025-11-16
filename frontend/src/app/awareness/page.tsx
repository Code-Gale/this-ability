"use client";

import React from 'react';
import Link from 'next/link';
import PageHero from '../../components/PageHero';
import { FadeIn } from '../../components/motion';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';

export default function AwarenessIndexPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['posts', { limit: 12 }],
    queryFn: () => api.listPosts({ limit: 12 }),
  });
  const posts = data?.items || [];

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 space-y-10">
      <PageHero
        title="Awareness Hub"
        subtitle="Stories, guides, and resources on inclusive living and design. Learn, share, and champion accessibility."
        tag="Learn"
        imageUrl="https://images.unsplash.com/photo-1517771181-6c2f1e6bb6d5?q=80&w=1200&auto=format&fit=crop"
      />
      <FadeIn>
        {error && <p className="text-red-600">Failed to load articles.</p>}
        <div className="grid gap-6 md:grid-cols-3" aria-label="Articles list" aria-live="polite">
          {(isLoading ? Array.from({ length: 6 }) : posts).map((p: any, i: number) => (
            <Link
              key={i}
              href={isLoading ? '#' : `/awareness/${p.slug}`}
              className="block border rounded-2xl bg-white p-4 shadow-sm focus:outline-none focus:ring-2 focus:ring-abilityBlue/50"
              aria-labelledby={`post-${i}`}
            >
              <div
                className="h-28 rounded-xl bg-gray-100 mb-3"
                style={{
                  backgroundImage: p?.cover
                    ? `url(${p.cover})`
                    : 'url(https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=800&auto=format&fit=crop)',
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
                aria-hidden
              />
              <h2 id={`post-${i}`} className="font-semibold mb-2">{isLoading ? 'Loading…' : p.title}</h2>
              <p className="text-xs text-gray-600">{isLoading ? ' ' : (p.excerpt || 'Learn how to create more inclusive spaces and understanding.')}</p>
            </Link>
          ))}
        </div>
      </FadeIn>
    </div>
  );
}
