"use client";
import { FadeIn, ScaleOnHover } from './motion';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';

export default function CampaignCarousel() {
  const { data, isLoading } = useQuery({
    queryKey: ['campaigns', { limit: 6, status: 'approved' }],
    queryFn: () => api.listCampaigns({ limit: 6, status: 'approved' }),
  });
  const items = data?.items || [];
  return (
    <section aria-label="Featured Campaigns" className="mx-auto max-w-7xl px-6">
      <FadeIn>
        <h2 className="text-2xl font-semibold mb-4">Featured Campaigns</h2>
      </FadeIn>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-live="polite">
        {(isLoading ? Array.from({ length: 3 }) : items).map((c: any, i: number) => {
          const pct = isLoading ? 0 : Math.min(100, Math.round(((c?.raised || 0) / (c?.goal || 1)) * 100));
          const slug = isLoading ? '#' : c.slug;
          return (
            <FadeIn key={i} delay={i * 0.08}>
              <ScaleOnHover>
                <Link href={isLoading ? '#' : `/campaigns/${slug}`} className="block rounded-2xl focus:outline-none focus:ring-2 focus:ring-abilityBlue/50">
                  <article className="rounded-2xl border bg-white p-4 shadow-sm overflow-hidden">
                    <div className="h-40 rounded-xl mb-3 bg-gray-100 overflow-hidden">
                      {(() => {
                        const img = c?.images?.[0] || c?.cover || 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?q=80&w=800&auto=format&fit=crop';
                        return <div className="h-full w-full bg-cover bg-center" style={{ backgroundImage: `url(${img})` }} />;
                      })()}
                    </div>
                    <h3 className="font-semibold mb-2 line-clamp-1">{isLoading ? 'Loading…' : c.title}</h3>
                    <div className="h-2 bg-gray-200 rounded mb-2">
                      <div className="h-full bg-gradient-to-r from-abilityPurple to-abilityBlue rounded transition-all" style={{ width: `${pct}%` }} />
                    </div>
                    <p className="text-xs text-gray-600">{isLoading ? ' ' : <>Raised ${c.raised.toLocaleString()} of ${c.goal.toLocaleString()} · {pct}%</>}</p>
                  </article>
                </Link>
              </ScaleOnHover>
            </FadeIn>
          );
        })}
      </div>
    </section>
  );
}
