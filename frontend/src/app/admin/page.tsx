"use client";
export const dynamic = "force-dynamic";
// Disable static prerender by forcing dynamic rendering; Next 14 App Router doesn't support 'ssr' flag
// We'll rely on dynamic + client-only components instead.
import { useAuth } from '../../lib/authStore';
import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { useToast } from '../../components/ToastProvider';
import { PostEditorModal } from '../../components/PostEditorModal';
import { CampaignEditorModal } from '../../components/CampaignEditorModal';
import { Skeleton, SkeletonText } from '../../components/Skeleton';
import { ErrorBoundary } from '../../components/ErrorBoundary';
import { useRouter } from 'next/navigation';

export default function AdminPage() {
  const router = useRouter();
  const user = useAuth(s => s.user);
  const isAdmin = user?.role === 'admin';
  useEffect(() => {
    if (user && !isAdmin) router.replace('/');
  }, [user, isAdmin, router]);
  const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
  const { data: summary } = useQuery({
    queryKey: ['admin','summary'],
    queryFn: () => api.adminSummary(token!),
    enabled: !!token && isAdmin,
    staleTime: 30000
  });
  const [campaignSearch, setCampaignSearch] = useState('');
  const [campaignPage, setCampaignPage] = useState(1);
  const { data: pending } = useQuery({
    queryKey: ['admin','pendingCampaigns', campaignPage, campaignSearch],
    queryFn: () => api.adminPendingCampaigns(token!).then(r => r).catch(e => { throw e; }),
    enabled: !!token && isAdmin,
    staleTime: 10000
  });
  const qc = useQueryClient();
  const toast = useToast();
  const approveMutation = useMutation({
    mutationFn: (id: string) => api.adminApproveCampaign(token!, id),
    onMutate: async (id) => {
      qc.cancelQueries({ queryKey: ['admin','pendingCampaigns'] });
      const prev = qc.getQueryData<any>(['admin','pendingCampaigns', campaignPage, campaignSearch]);
      if (prev) qc.setQueryData(['admin','pendingCampaigns', campaignPage, campaignSearch], { ...prev, items: prev.items.filter((c: any) => c._id !== id) });
      return { prev };
    },
    onError: (_e, _id, ctx) => { if (ctx?.prev) qc.setQueryData(['admin','pendingCampaigns', campaignPage, campaignSearch], ctx.prev); toast.push('Approve failed','error'); },
    onSuccess: () => { toast.push('Campaign approved','success'); qc.invalidateQueries({ queryKey: ['admin','summary'] }); },
    onSettled: () => qc.invalidateQueries({ queryKey: ['admin','pendingCampaigns', campaignPage, campaignSearch] })
  });
  const rejectMutation = useMutation({
    mutationFn: (id: string) => api.adminRejectCampaign(token!, id),
    onMutate: async (id) => {
      if (!confirm('Reject this campaign?')) throw new Error('cancelled');
      qc.cancelQueries({ queryKey: ['admin','pendingCampaigns'] });
      const prev = qc.getQueryData<any>(['admin','pendingCampaigns', campaignPage, campaignSearch]);
      if (prev) qc.setQueryData(['admin','pendingCampaigns', campaignPage, campaignSearch], { ...prev, items: prev.items.filter((c: any) => c._id !== id) });
      return { prev };
    },
    onError: (_e, _id, ctx) => { if (ctx?.prev) qc.setQueryData(['admin','pendingCampaigns', campaignPage, campaignSearch], ctx.prev); },
    onSuccess: () => { toast.push('Campaign rejected','info'); qc.invalidateQueries({ queryKey: ['admin','summary'] }); },
    onSettled: () => qc.invalidateQueries({ queryKey: ['admin','pendingCampaigns', campaignPage, campaignSearch] })
  });

  const [postModalOpen, setPostModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<any>(null);
  const [campaignModalOpen, setCampaignModalOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<any>(null);
  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>
      {!user && <p className="text-sm text-gray-600">Authenticating...</p>}
      {user && !isAdmin && (
        <p className="text-sm text-red-600">Access denied. Admin role required.</p>
      )}
      {isAdmin && (
        <>
          <div className="grid gap-6 md:grid-cols-5 mb-10" aria-label="Summary stats">
            {!summary && (
              <>
                <Skeleton className="h-24" />
                <Skeleton className="h-24" />
                <Skeleton className="h-24" />
                <Skeleton className="h-24" />
                <Skeleton className="h-24" />
              </>
            )}
            {summary && (
              <>
                <StatCard label="Campaigns" value={summary.campaigns} />
                <StatCard label="Pending" value={summary.pendingCampaigns} highlight />
                <StatCard label="Users" value={summary.users} />
                <StatCard label="Donations" value={summary.donations} />
                <StatCard label="Posts" value={summary.posts} />
              </>
            )}
          </div>
          <div className="grid gap-8 md:grid-cols-2" aria-label="Moderation panels">
            <ErrorBoundary fallback={<div className="bg-white border rounded shadow-sm p-4 text-sm text-red-600">Failed to load pending campaigns.</div>}>
            <div className="bg-white border rounded shadow-sm p-4">
              <div className="flex items-center justify-between mb-3 gap-2">
                <h2 className="font-semibold flex items-center gap-3">Pending Campaigns <span className="text-xs font-normal text-gray-500">{pending?.items.length ?? 0}</span>
                  <button type="button" onClick={()=>{ setEditingCampaign(null); setCampaignModalOpen(true); }} className="ml-auto text-[10px] px-2 py-1 rounded bg-abilityPurple text-white">New</button>
                </h2>
                <input value={campaignSearch} onChange={e=>{setCampaignSearch(e.target.value); setCampaignPage(1);}} placeholder="Search" className="text-xs border rounded px-2 py-1" />
              </div>
              <div className="space-y-3 max-h-[440px] overflow-y-auto pr-2">
                {pending?.items.length === 0 && <p className="text-xs text-gray-500">No pending campaigns.</p>}
                {!pending && <SkeletonText lines={6} />}
                {pending?.items.map(c => (
                  <div key={c._id} className="border rounded px-3 py-2 flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-medium line-clamp-1" title={c.title}>{c.title}</p>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-yellow-100 text-yellow-700">pending</span>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => approveMutation.mutate(c._id)} disabled={approveMutation.isPending} className="text-xs px-2 py-1 rounded bg-green-600 text-white disabled:opacity-50">Approve</button>
                      <button onClick={() => rejectMutation.mutate(c._id)} disabled={rejectMutation.isPending} className="text-xs px-2 py-1 rounded bg-red-600 text-white disabled:opacity-50">Reject</button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-end gap-2">
                <button disabled={campaignPage===1} onClick={()=>setCampaignPage(p=>p-1)} className="text-xs px-2 py-1 rounded border">Prev</button>
                <span className="text-[11px]">Page {campaignPage}</span>
                <button onClick={()=>setCampaignPage(p=>p+1)} className="text-xs px-2 py-1 rounded border">Next</button>
              </div>
            </div>
            </ErrorBoundary>
            <div className="bg-white border rounded shadow-sm p-4">
              <UsersPanel token={token!} />
            </div>
          </div>
          <ErrorBoundary fallback={<div className="mt-10 bg-white border rounded shadow-sm p-4 text-sm text-red-600">Posts panel crashed.</div>}>
          <div className="mt-10 bg-white border rounded shadow-sm p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold">Awareness Posts</h2>
              <button onClick={()=>{ setEditingPost(null); setPostModalOpen(true); }} className="text-xs rounded bg-abilityPurple text-white px-3 py-2">New Awareness Post</button>
            </div>
            <PostsPanel token={token!} onEdit={(p)=>{ setEditingPost(p); setPostModalOpen(true); }} />
          </div>
          </ErrorBoundary>
          <ErrorBoundary fallback={<div className="mt-10 bg-white border rounded shadow-sm p-4 text-sm text-red-600">Campaigns panel crashed.</div>}>
          <div className="mt-10 bg-white border rounded shadow-sm p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold">All Campaigns</h2>
            </div>
            <AllCampaignsPanel token={token!} onEdit={(c)=>{ setEditingCampaign(c); setCampaignModalOpen(true); }} />
          </div>
          </ErrorBoundary>
          <ErrorBoundary fallback={<div className="mt-10 bg-white border rounded shadow-sm p-4 text-sm text-red-600">Moderation events failed.</div>}>
            <ModerationEventsPanel token={token!} />
          </ErrorBoundary>
          <PostEditorModal open={postModalOpen} edit={editingPost} onClose={()=>setPostModalOpen(false)} />
          <CampaignEditorModal open={campaignModalOpen} onClose={()=>setCampaignModalOpen(false)} edit={editingCampaign || undefined} />
        </>
      )}
    </div>
  );
}

function StatCard({ label, value, highlight }: { label: string; value: any; highlight?: boolean }) {
  return (
    <div className={`rounded border bg-white p-4 shadow-sm flex flex-col gap-1 ${highlight ? 'border-yellow-400' : ''}`}> 
      <p className="text-xs uppercase tracking-wide text-gray-500">{label}</p>
      <p className={`text-2xl font-semibold ${highlight ? 'text-yellow-600' : ''}`}>{value}</p>
    </div>
  );
}

function UsersPanel({ token }: { token: string }) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({ queryKey: ['admin','users', page, search], queryFn: () => api.adminUsers(token, { page, search }), enabled: !!token, staleTime: 20000 });
  const qc = useQueryClient();
  const mutateRole = useMutation({
    mutationFn: (vars: { id: string; role: string }) => api.adminUpdateUserRole(token, vars.id, vars.role),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin','users', page, search] })
  });
  return (
    <div>
      <div className="flex items-center justify-between mb-3 gap-2">
        <h2 className="font-semibold">Users <span className="text-xs font-normal text-gray-500">{data?.total ?? 0}</span></h2>
        <input value={search} onChange={e=>{ setSearch(e.target.value); setPage(1); }} placeholder="Search" className="text-xs border rounded px-2 py-1" />
      </div>
  {isLoading && <SkeletonText lines={5} />}
      <div className="space-y-2 max-h-[440px] overflow-y-auto pr-2">
        {data?.items.map(u => (
          <div key={u._id} className="border rounded px-3 py-2 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-medium line-clamp-1" title={u.email}>{u.name}</p>
              <p className="text-[11px] text-gray-500 line-clamp-1">{u.email}</p>
            </div>
            <div className="flex items-center gap-2">
              <select
                className="text-xs border rounded px-1 py-0.5"
                value={u.role}
                onChange={e => mutateRole.mutate({ id: u._id, role: e.target.value })}
                disabled={mutateRole.isPending}
              >
                <option value="admin">admin</option>
                <option value="contributor">contributor</option>
                <option value="donor">donor</option>
              </select>
            </div>
          </div>
        ))}
        {data && data.items.length === 0 && <p className="text-xs text-gray-500">No users.</p>}
      </div>
      <div className="mt-3 flex items-center justify-end gap-2">
        <button disabled={page===1} onClick={()=>setPage(p=>p-1)} className="text-xs px-2 py-1 rounded border">Prev</button>
        <span className="text-[11px]">Page {page}</span>
        <button disabled={data && data.items.length < (data.limit || 0)} onClick={()=>setPage(p=>p+1)} className="text-xs px-2 py-1 rounded border">Next</button>
      </div>
    </div>
  );
}

function PostsPanel({ token, onEdit }: { token: string; onEdit: (p:any)=>void }) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({ queryKey: ['admin','posts', page, search], queryFn: () => api.adminPosts(token, { page, search }), enabled: !!token, staleTime: 10000 });
  const toast = useToast();
  const qc = useQueryClient();
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.adminDeletePost(token, id),
    onMutate: async (id) => {
      if (!confirm('Delete this post?')) throw new Error('cancelled');
      qc.cancelQueries({ queryKey: ['admin','posts'] });
      const prev = qc.getQueryData<any>(['admin','posts', page, search]);
      if (prev) qc.setQueryData(['admin','posts', page, search], { ...prev, items: prev.items.filter((p:any)=>p._id!==id) });
      return { prev };
    },
    onError: (_e,_id,ctx) => { if (ctx?.prev) qc.setQueryData(['admin','posts', page, search], ctx.prev); toast.push('Delete failed','error'); },
    onSuccess: () => { toast.push('Post deleted','info'); },
    onSettled: () => qc.invalidateQueries({ queryKey: ['admin','posts', page, search] })
  });
  return (
    <div>
      <div className="flex items-center justify-between mb-3 gap-2">
        <span className="text-xs font-normal text-gray-500">{data?.total ?? 0} total</span>
        <input value={search} onChange={e=>{ setSearch(e.target.value); setPage(1); }} placeholder="Search" className="text-xs border rounded px-2 py-1" />
      </div>
  {isLoading && <SkeletonText lines={6} />}
      <div className="grid md:grid-cols-3 gap-3">
        {data?.items.map(p => (
          <div key={p._id} className="border rounded p-3 flex flex-col gap-2">
            <p className="text-sm font-medium line-clamp-1" title={p.title}>{p.title}</p>
            <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-100 text-indigo-700 w-fit">{p.category}</span>
            <div className="flex gap-2">
              <button onClick={()=>onEdit(p)} className="text-xs text-abilityPurple hover:underline" type="button">Edit</button>
              <button onClick={()=>deleteMutation.mutate(p._id)} disabled={deleteMutation.isPending} className="text-xs text-red-600 hover:underline" type="button">Delete</button>
            </div>
          </div>
        ))}
        {data && data.items.length === 0 && <p className="text-xs text-gray-500">No posts.</p>}
      </div>
      <div className="mt-4 flex items-center justify-end gap-2">
        <button disabled={page===1} onClick={()=>setPage(p=>p-1)} className="text-xs px-2 py-1 border rounded">Prev</button>
        <span className="text-[11px]">Page {page}</span>
        <button disabled={data && data.items.length < (data.limit || 0)} onClick={()=>setPage(p=>p+1)} className="text-xs px-2 py-1 border rounded">Next</button>
      </div>
    </div>
  );
}

function AllCampaignsPanel({ token, onEdit }: { token: string; onEdit: (c:any)=>void }) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({
    queryKey: ['admin','allCampaigns', page, search],
    queryFn: () => api.listCampaigns({ status: 'all', page, q: search }),
    enabled: !!token,
    staleTime: 10000
  });
  const toast = useToast();
  const qc = useQueryClient();
  const delMutation = useMutation({
    mutationFn: (id: string) => api.deleteCampaign(id),
    onMutate: async (id) => {
      if (!confirm('Delete this campaign? This cannot be undone.')) throw new Error('cancelled');
      qc.cancelQueries({ queryKey: ['admin','allCampaigns'] });
      const prev = qc.getQueryData<any>(['admin','allCampaigns', page, search]);
      if (prev) qc.setQueryData(['admin','allCampaigns', page, search], { ...prev, items: prev.items.filter((c:any)=>c._id!==id) });
      return { prev };
    },
    onError: (_e,_id,ctx) => { if (ctx?.prev) qc.setQueryData(['admin','allCampaigns', page, search], ctx.prev); toast.push('Delete failed','error'); },
    onSuccess: () => { toast.push('Campaign deleted','info'); qc.invalidateQueries({ queryKey: ['admin','summary'] }); },
    onSettled: () => qc.invalidateQueries({ queryKey: ['admin','allCampaigns', page, search] })
  });
  return (
    <div>
      <div className="flex items-center justify-between mb-3 gap-2">
        <span className="text-xs font-normal text-gray-500">{data?.total ?? 0} total</span>
        <input value={search} onChange={e=>{ setSearch(e.target.value); setPage(1); }} placeholder="Search title" className="text-xs border rounded px-2 py-1" />
      </div>
      {isLoading && <SkeletonText lines={6} />}
      <div className="grid md:grid-cols-3 gap-3">
        {data?.items.map(c => (
          <div key={c._id} className="border rounded p-3 flex flex-col gap-2">
            <p className="text-sm font-medium line-clamp-1" title={c.title}>{c.title}</p>
            <span className="text-[10px] px-2 py-0.5 rounded bg-gray-100 text-gray-700 w-fit">{c.status}</span>
            <div className="flex gap-2">
              <button onClick={()=>onEdit(c)} className="text-xs text-abilityPurple hover:underline" type="button">Edit</button>
              <button onClick={()=>{ if (c._id) delMutation.mutate(c._id as string); }} disabled={delMutation.isPending} className="text-xs text-red-600 hover:underline" type="button">Delete</button>
            </div>
          </div>
        ))}
        {data && data.items.length === 0 && <p className="text-xs text-gray-500">No campaigns.</p>}
      </div>
      <div className="mt-4 flex items-center justify-end gap-2">
        <button disabled={page===1} onClick={()=>setPage(p=>p-1)} className="text-xs px-2 py-1 border rounded">Prev</button>
        <span className="text-[11px]">Page {page}</span>
        <button disabled={data && data.items.length < (data.limit || 0)} onClick={()=>setPage(p=>p+1)} className="text-xs px-2 py-1 border rounded">Next</button>
      </div>
    </div>
  );
}

function ModerationEventsPanel({ token }: { token: string }) {
  const { data, isLoading } = useQuery({ queryKey: ['admin','moderationEvents'], queryFn: () => api.adminModerationEvents(token, { limit: 20 }), enabled: !!token, staleTime: 5000 });
  return (
    <div className="mt-10 bg-white border rounded shadow-sm p-4">
      <h2 className="font-semibold mb-3">Recent Moderation Events</h2>
  {isLoading && <SkeletonText lines={4} />}
      <ul className="space-y-2 text-xs">
        {data?.items.map(ev => (
          <li key={ev._id} className="border rounded px-3 py-2 flex items-center justify-between">
            <span>{ev.action.replace('_',' ')} campaign {ev.targetCampaignId?.slice(-6)} by {ev.actorRole}</span>
            <time className="text-[10px] text-gray-500" dateTime={ev.createdAt}>{new Date(ev.createdAt).toLocaleTimeString()}</time>
          </li>
        ))}
        {data && data.items.length === 0 && <p className="text-gray-500">No moderation events yet.</p>}
      </ul>
    </div>
  );
}
