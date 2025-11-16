"use client";

import PageHero from '../../../components/PageHero';
import { FadeIn } from '../../../components/motion';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../lib/api';

interface AwarenessDetailProps { params: { slug: string } }

export default function AwarenessDetailPage({ params }: AwarenessDetailProps) {
  const { data: post, isLoading, error } = useQuery({
    queryKey: ['post', params.slug],
    queryFn: () => api.getPost(params.slug),
  });
  const title = post?.title || params.slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

  if (error) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-12">
        <p className="text-red-600">Failed to load article.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 space-y-10">
      <PageHero
        title={title}
        subtitle={post?.excerpt || 'An in-depth look at challenges, tools, and inclusive practices that uplift everyday life.'}
        tag="Article"
        imageUrl="https://images.unsplash.com/photo-1520975922284-7b1a3ff90fb0?q=80&w=1200&auto=format&fit=crop"
      />

      <div className="mx-auto max-w-3xl space-y-6">
        <FadeIn>
          <p className="text-gray-800 leading-relaxed whitespace-pre-line">
            {isLoading ? 'Loading…' : (post?.content || 'No content available.')}
          </p>
        </FadeIn>
        <FadeIn delay={0.06}>
          <div className="rounded-2xl overflow-hidden h-72 bg-gray-100" style={{backgroundImage:'url(https://images.unsplash.com/photo-1542831371-29b0f74f9713?q=80&w=1200&auto=format&fit=crop)', backgroundSize:'cover', backgroundPosition:'center'}} aria-hidden />
        </FadeIn>
        <FadeIn delay={0.12}>
          <h2 className="text-xl font-semibold">Key Takeaways</h2>
          <ul className="list-disc pl-6 text-sm text-gray-700 space-y-1">
            <li>Accessibility is a spectrum—ask, don’t assume.</li>
            <li>Assistive tech can be low-cost and high-impact.</li>
            <li>Language matters; center people, not conditions.</li>
          </ul>
        </FadeIn>
      </div>

      <section aria-label="Related Articles" className="mt-4">
        <FadeIn>
          <h2 className="text-xl font-semibold mb-4">Related Articles</h2>
        </FadeIn>
        <div className="grid gap-4 md:grid-cols-3">
          {[1,2,3].map((i)=> (
            <FadeIn key={i} delay={i*0.05}>
              <div className="rounded-xl border bg-white p-4 shadow-sm">Topic {i}</div>
            </FadeIn>
          ))}
        </div>
      </section>
    </div>
  );
}
