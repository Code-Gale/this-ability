"use client";
"use client";
import { FadeIn, ScaleOnHover } from './motion';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';

export default function AwarenessHighlights() {
  const { data, isLoading } = useQuery({
    queryKey: ['posts', { limit: 6 }],
    queryFn: () => api.listPosts({ limit: 6 }),
  });
  const posts = data?.items || [];
  return (
    <section aria-label="Awareness Highlights" className="mx-auto max-w-7xl px-6">
      <FadeIn>
        <h2 className="text-2xl font-semibold mb-4">Awareness Highlights</h2>
      </FadeIn>
      <div className="grid gap-6 md:grid-cols-3">
        {(isLoading ? Array.from({ length: 3 }) : posts).map((raw: any, i: number) => {
          const p = isLoading ? null : raw;
          return (
            <FadeIn key={p?.slug ? p.slug : `loading-${i}`} delay={i * 0.08}>
              <ScaleOnHover>
                <Link
                  href={p?.slug ? `/awareness/${p.slug}` : '#'}
                  className="block rounded-2xl border bg-white p-4 shadow-sm overflow-hidden focus:outline-none focus:ring-2 focus:ring-abilityBlue/50"
                >
                  <article>
                    <div className="h-28 rounded-xl mb-3 overflow-hidden">
                      <div
                        className="h-full w-full bg-cover bg-center bg-gray-100 animate-pulse"
                        style={{
                          backgroundImage: p?.cover ? `url(${p.cover})` : 'none',
                        }}
                      />
                    </div>
                    <h3 className="font-medium mb-2 line-clamp-2">
                      {p?.title || (isLoading ? 'Loading…' : 'Untitled')}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {p?.excerpt || (isLoading ? ' ' : 'Learn how to create more inclusive spaces and understanding.')}
                    </p>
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
