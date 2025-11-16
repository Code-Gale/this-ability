"use client";
export const dynamic = "force-dynamic";
// Dynamic rendering only; removing unsupported 'ssr' flag.
import { Suspense } from 'react';

import { useMemo } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../lib/api';
import { FadeIn } from '../../../components/motion';
import Link from 'next/link';

function DonationSuccessInner() {
  const params = useSearchParams();
  const router = useRouter();
  const campaignId = params.get('campaignId');
  const reference = params.get('reference');

  const { data: resolved, isLoading: resolving, error: resolveError } = useQuery({
    queryKey: ['donation-reference', reference],
    queryFn: () => api.getDonationByReference(reference as string),
    enabled: !!reference && !campaignId,
  });

  const targetCampaignId = useMemo(() => campaignId || resolved?.campaignId || null, [campaignId, resolved]);

  const start = useMemo(() => Date.now(), []);
  const { data: campaign, isLoading, refetch } = useQuery({
    queryKey: ['campaign-by-id', targetCampaignId],
    queryFn: () => api.getCampaignById(targetCampaignId as string),
    enabled: !!targetCampaignId,
    refetchInterval: () => {
      const elapsed = Date.now() - start;
      return elapsed < 30000 ? 4000 : false;
    },
  });

  const slugLink = campaign ? `/campaigns/${campaign.slug}?verified=1${reference ? `&reference=${encodeURIComponent(reference)}` : ''}` : '#';

  return (
    <div className="mx-auto max-w-3xl px-6 py-16 space-y-8">
      <FadeIn>
        <h1 className="text-2xl font-semibold">Thank you for your donation!</h1>
        <p className="text-gray-700">Your contribution helps us get assistive tools and services to those who need them most.</p>
      </FadeIn>

      {reference && (
        <FadeIn delay={0.06}>
          <p className="text-sm text-gray-600">Payment reference: <span className="font-mono">{reference}</span></p>
        </FadeIn>
      )}

      <FadeIn delay={0.12}>
        {isLoading || resolving ? (
          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <p>Finalizing your donation… updating totals.</p>
          </div>
        ) : resolveError ? (
          <p className="text-red-600">We couldn't verify your donation reference.</p>
        ) : campaign ? (
          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <h2 className="font-semibold mb-2">{campaign.title}</h2>
            <div className="h-3 bg-gray-200 rounded">
              <div className="h-full bg-gradient-to-r from-abilityPurple to-abilityBlue rounded" style={{ width: `${Math.min(100, Math.round((campaign.raised / (campaign.goal || 1)) * 100))}%` }} />
            </div>
            <p className="text-xs text-gray-600 mt-2">${campaign.raised?.toLocaleString()} raised of ${campaign.goal?.toLocaleString()}</p>
          </div>
        ) : (
          <p className="text-gray-600">We will update your campaign shortly.</p>
        )}
      </FadeIn>

      <FadeIn delay={0.18}>
        <div className="flex gap-3">
          <Link href={slugLink} className="bg-gradient-to-r from-abilityPurple to-abilityBlue text-white px-5 py-2 rounded-xl">Back to Campaign</Link>
          <button onClick={() => refetch()} className="border px-5 py-2 rounded-xl">Refresh</button>
        </div>
      </FadeIn>
    </div>
  );
}

export default function DonationSuccessPage() {
  return <Suspense fallback={<div className="mx-auto max-w-3xl px-6 py-16">Loading…</div>}><DonationSuccessInner /></Suspense>;
}
