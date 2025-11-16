"use client";

import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import Link from 'next/link';
import { FadeIn } from '../../components/motion';

export default function DonationsHistoryPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['donations', { limit: 50 }],
    queryFn: () => api.listDonations({ limit: 50 }),
  });
  const items = data?.items || [];

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 space-y-8">
      <FadeIn>
        <h1 className="text-2xl font-semibold">Recent Donations</h1>
        <p className="text-gray-700">A stream of the latest generosity across campaigns. Anonymous gifts are respected.</p>
      </FadeIn>

      {error && <p className="text-red-600">Failed to load donations.</p>}

      <div className="rounded-2xl border bg-white p-5 shadow-sm">
        <ul className="divide-y">
          {(isLoading ? Array.from({ length: 8 }) : items).map((d: any, i: number) => (
            <li key={i} className="py-3 flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-800">
                  {isLoading ? 'Loading…' : (
                    <>
                      <span className="font-medium">{d.anonymous ? 'Anonymous' : 'Supporter'}</span> donated <span className="font-medium">${d.amount?.toLocaleString()}</span>
                    </>
                  )}
                </p>
                {!isLoading && d.campaign && (
                  <p className="text-xs text-gray-500">to <Link href={`/campaigns/${d.campaign.slug}`} className="underline">{d.campaign.title}</Link></p>
                )}
              </div>
              <div className="text-xs text-gray-500">
                {!isLoading && d.transaction?.status && (
                  <span className="px-2 py-0.5 rounded-full border" aria-label={`status ${d.transaction.status}`}>{d.transaction.status}</span>
                )}
              </div>
            </li>
          ))}
          {!isLoading && items.length === 0 && (
            <li className="py-6 text-gray-500">No donations yet.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
