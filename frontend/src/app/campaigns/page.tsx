"use client";

import Link from 'next/link';
import PageHero from '../../components/PageHero';
import { FadeIn } from '../../components/motion';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';

export default function CampaignsIndexPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['campaigns', { status: 'approved', limit: 12 }],
    queryFn: () => api.listCampaigns({ status: 'approved', limit: 12 }),
  });
  const items = data?.items || [];

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 space-y-10">
      <PageHero
        title="All Campaigns"
        subtitle="Discover and support active fundraisers. Your contribution powers assistive tools, services, and independence."
        tag="Give"
        imageUrl="https://images.unsplash.com/photo-1520975922284-7b1a3ff90fb0?q=80&w=1200&auto=format&fit=crop"
      />
      <FadeIn>
        <div className="grid gap-6 md:grid-cols-3" aria-label="Campaign list" aria-live="polite">
          {(isLoading ? Array.from({ length: 6 }) : items).map((c: any, i: number) => {
            const pct = isLoading ? 0 : Math.min(100, Math.round(((c?.raised || 0) / (c?.goal || 1)) * 100));
            const slug = isLoading ? '#' : c.slug;
            return (
              <Link
                key={i}
                href={isLoading ? '#' : `/campaigns/${slug}`}
                className="block border rounded-2xl bg-white p-4 shadow-sm focus:outline-none focus:ring-2 focus:ring-abilityBlue/50"
              >
                <div
                  className="h-28 rounded-xl bg-gray-100 mb-3"
                  style={{
                    backgroundImage: `url(${(c?.images?.[0] || c?.cover || 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?q=80&w=800&auto=format&fit=crop')})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }}
                  aria-hidden
                />
                <h2 className="font-semibold mb-2">{isLoading ? 'Loading…' : c.title}</h2>
                <p className="text-xs text-gray-600 mb-2">{isLoading ? ' ' : (c.story?.slice(0, 80) + (c.story?.length > 80 ? '…' : ''))}</p>
                <div className="h-2 bg-gray-200 rounded mb-2">
                  <div className="h-full bg-abilityPurple rounded" style={{ width: `${pct}%` }} />
                </div>
                {!isLoading && (
                  <p className="text-[10px] text-gray-500">Raised ${c.raised?.toLocaleString()} of ${c.goal?.toLocaleString()}</p>
                )}
              </Link>
            );
          })}
        </div>
      </FadeIn>
    </div>
  );
}
