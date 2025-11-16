"use client";

import { useQuery } from '@tanstack/react-query';
import { api } from '../../../lib/api';
import Link from 'next/link';

export default function AdminDonationsPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['admin-donations', { limit: 50 }],
    queryFn: () => api.listDonations({ limit: 50 }),
    refetchInterval: 8000,
  });
  const items = data?.items || [];

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <h1 className="text-2xl font-semibold mb-6">Admin · Donations</h1>
      {error && <p className="text-red-600">Failed to load donations.</p>}
      <div className="overflow-x-auto rounded-2xl border bg-white">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-left">
              <th className="px-4 py-2">Date</th>
              <th className="px-4 py-2">Campaign</th>
              <th className="px-4 py-2">Amount</th>
              <th className="px-4 py-2">Donor</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2">Reference</th>
            </tr>
          </thead>
          <tbody>
            {(isLoading ? Array.from({ length: 10 }) : items).map((d: any, i: number) => (
              <tr key={i} className="border-t">
                <td className="px-4 py-2 text-gray-600">{isLoading ? 'Loading…' : new Date(d.createdAt).toLocaleString()}</td>
                <td className="px-4 py-2">
                  {!isLoading && d.campaign ? (
                    <Link href={`/campaigns/${d.campaign.slug}`} className="underline">{d.campaign.title}</Link>
                  ) : '—'}
                </td>
                <td className="px-4 py-2 font-medium">{isLoading ? '' : `$${d.amount?.toLocaleString()}`}</td>
                <td className="px-4 py-2 text-gray-600">{isLoading ? '' : (d.anonymous ? 'Anonymous' : 'Supporter')}</td>
                <td className="px-4 py-2">
                  {!isLoading && d.transaction?.status && (
                    <span className="px-2 py-0.5 rounded-full border text-xs">{d.transaction.status}</span>
                  )}
                </td>
                <td className="px-4 py-2 font-mono text-[11px]">{isLoading ? '' : (d.transaction?.reference || '—')}</td>
              </tr>
            ))}
            {!isLoading && items.length === 0 && (
              <tr><td className="px-4 py-6 text-gray-500" colSpan={6}>No donations found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
