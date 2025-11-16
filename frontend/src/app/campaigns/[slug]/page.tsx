"use client";

import PageHero from '../../../components/PageHero';
import { marked } from 'marked';
import DOMPurify from 'isomorphic-dompurify';
import { FadeIn } from '../../../components/motion';
import { useQuery, useMutation } from '@tanstack/react-query';
import { api } from '../../../lib/api';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';

interface CampaignDetailProps { params: { slug: string } }

export default function CampaignDetailPage({ params }: CampaignDetailProps) {
  const search = useSearchParams();
  const verified = search.get('verified') === '1' || !!search.get('reference');
  const [showVerified, setShowVerified] = useState<boolean>(verified);
  const { data: campaign, isLoading, error } = useQuery({
    queryKey: ['campaign', params.slug],
    queryFn: () => api.getCampaign(params.slug),
  });

  const [amount, setAmount] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [anonymous, setAnonymous] = useState<boolean>(false);

  const donate = useMutation({
    mutationFn: async () => {
      if (!campaign?._id) throw new Error('Campaign not loaded');
      const centsafe = Math.max(1, Math.floor(Number(amount)));
      const resp = await api.initDonation(campaign._id, { amount: centsafe, email, anonymous });
      return resp;
    },
    onSuccess: (resp) => {
      if (resp.authorization_url) {
        window.location.href = resp.authorization_url;
      }
    },
  });

  const title = campaign?.title || params.slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  const raised = campaign?.raised ?? 0; const goal = campaign?.goal ?? 1; const pct = Math.min(100, Math.round((raised/goal)*100));

  const { data: recent, isLoading: loadingDonations } = useQuery({
    queryKey: ['donations', campaign?._id],
    queryFn: () => api.listDonations({ campaignId: campaign?._id, limit: 5 }),
    enabled: !!campaign?._id,
    refetchInterval: 5000,
  });

  useEffect(() => {
    if (verified) setShowVerified(true);
  }, [verified]);

  // Subtle success toast (auto-hide)
  const [toast, setToast] = useState<boolean>(false);
  useEffect(() => {
    if (verified) {
      setToast(true);
      const t = setTimeout(() => setToast(false), 4000);
      return () => clearTimeout(t);
    }
  }, [verified]);

  if (error) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-12">
        <p className="text-red-600">Failed to load campaign.</p>
      </div>
    );
  }

  const heroImage = (campaign?.images && campaign.images[0]) || 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?q=80&w=1200&auto=format&fit=crop';
  const storyHtml = DOMPurify.sanitize(marked.parse(campaign?.story || '', { async: false }) as string);

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 space-y-10">
      {showVerified && (
        <div role="status" aria-live="polite" className="rounded-xl border border-green-200 bg-green-50 text-green-800 px-4 py-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">Donation verified. Thank you for your support!</p>
            <button onClick={() => setShowVerified(false)} className="text-sm underline">Dismiss</button>
          </div>
        </div>
      )}
      {toast && (
        <div className="fixed bottom-4 right-4 z-50 rounded-lg bg-green-600 text-white px-4 py-2 shadow-lg" role="status" aria-live="polite">
          <span className="text-sm">Donation verified ✅</span>
        </div>
      )}
      <PageHero
        title={title}
        subtitle="Your support funds urgent needs, tools, and accessibility aids. Every contribution moves this goal closer to reality."
        tag="Campaign"
        imageUrl={heroImage}
      />

      <div className="grid gap-8 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <FadeIn>
            <h2 className="text-xl font-semibold">Story</h2>
            {isLoading ? (
              <p className="text-gray-800">Loading…</p>
            ) : (
              <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: storyHtml || '<p>No story provided yet.</p>' }} />
            )}
          </FadeIn>
          {campaign?.images?.length ? (
            <FadeIn delay={0.06}>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {campaign.images.map((url: string, idx: number) => (
                  <img key={idx} src={url} alt={`campaign image ${idx+1}`} className="w-full h-40 object-cover rounded-2xl border" />
                ))}
              </div>
            </FadeIn>
          ) : null}
          <FadeIn delay={0.12}>
            <h3 className="font-semibold">Updates</h3>
            <ul className="list-disc pl-6 text-sm text-gray-700 space-y-1">
              <li>Initial outreach completed; vendor quotes in review.</li>
              <li>Accessibility audit scheduled for next week.</li>
            </ul>
          </FadeIn>
        </div>
        <div className="space-y-4">
          <FadeIn>
            <div className="rounded-2xl border bg-white p-5 shadow-sm">
              <div className="h-3 bg-gray-200 rounded">
                <div className="h-full bg-gradient-to-r from-abilityPurple to-abilityBlue rounded" style={{width: `${pct}%`}} />
              </div>
              <p className="text-xs text-gray-600 mt-2">${raised.toLocaleString()} raised of ${goal.toLocaleString()} • {pct}%</p>
            </div>
          </FadeIn>
          <FadeIn delay={0.06}>
            <form
              className="rounded-2xl border bg-white p-5 shadow-sm space-y-3"
              aria-describedby="donation-help"
              onSubmit={(e) => { e.preventDefault(); donate.mutate(); }}
            >
              <h3 className="font-semibold">Donate</h3>
              <label className="block text-sm mb-1" htmlFor="donation-amount">Amount</label>
              <input
                id="donation-amount"
                type="number"
                min={1}
                placeholder="Amount"
                className="border rounded px-3 py-2 w-full"
                aria-label="Donation amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
              <label className="block text-sm mb-1" htmlFor="donation-email">Email</label>
              <input
                id="donation-email"
                type="email"
                placeholder="Email for receipt"
                className="border rounded px-3 py-2 w-full"
                aria-label="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <label className="inline-flex items-center gap-2 text-sm">
                <input type="checkbox" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} /> Donate anonymously
              </label>
              <button
                className="w-full bg-gradient-to-r from-abilityPurple to-abilityBlue text-white px-5 py-2 rounded-xl disabled:opacity-50"
                disabled={!amount || !email || donate.isPending}
              >
                {donate.isPending ? 'Processing…' : 'Pay with Paystack'}
              </button>
              <p id="donation-help" className="text-[11px] text-gray-500">You’ll be redirected to Paystack to complete your donation.</p>
              {donate.isError && (
                <p className="text-xs text-red-600">Failed to initialize payment. Please try again.</p>
              )}
            </form>
          </FadeIn>
          <FadeIn delay={0.12}>
            <div className="rounded-2xl border bg-white p-5 shadow-sm">
              <h3 className="font-semibold mb-2">Support Messages</h3>
              <p className="text-sm text-gray-600">Community comments coming soon.</p>
            </div>
          </FadeIn>
          <FadeIn delay={0.18}>
            <div className="rounded-2xl border bg-white p-5 shadow-sm">
              <h3 className="font-semibold mb-3">Recent Donations</h3>
              <ul className="space-y-2 text-sm">
                {(loadingDonations ? Array.from({ length: 3 }) : (recent?.items || [])).map((d: any, i: number) => (
                  <li key={i} className="flex items-center justify-between">
                    <span className="text-gray-700">{loadingDonations ? 'Loading…' : (d.anonymous ? 'Anonymous' : 'Supporter')}</span>
                    <span className="font-medium">{loadingDonations ? '' : `$${d.amount?.toLocaleString()}`}</span>
                  </li>
                ))}
                {!loadingDonations && (recent?.items || []).length === 0 && (
                  <li className="text-gray-500">No donations yet.</li>
                )}
              </ul>
            </div>
          </FadeIn>
        </div>
      </div>
    </div>
  );
}
