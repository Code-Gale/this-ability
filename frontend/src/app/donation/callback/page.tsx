"use client";
export const dynamic = "force-dynamic";
// Using dynamic rendering; 'ssr' flag not supported in App Router types.
import { Suspense } from 'react';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../lib/api';

function DonationCallbackInner() {
  const router = useRouter();
  const params = useSearchParams();
  const reference = params.get('reference');

  const { data, isLoading } = useQuery({
    queryKey: ['donation-reference', reference],
    queryFn: () => api.getDonationByReference(reference as string),
    enabled: !!reference,
  });

  useEffect(() => {
    if (!reference) return;
    if (data?.campaignId) {
      router.replace(`/donation/success?campaignId=${data.campaignId}&reference=${reference}`);
    }
  }, [data, reference, router]);

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      {isLoading ? (
        <p>Verifying your payment…</p>
      ) : reference ? (
        <p>Redirecting to your donation summary…</p>
      ) : (
        <p className="text-red-600">Missing payment reference.</p>
      )}
    </div>
  );
}

export default function DonationCallbackPage() {
  return <Suspense fallback={<div className="mx-auto max-w-3xl px-6 py-16">Loading…</div>}><DonationCallbackInner /></Suspense>;
}
