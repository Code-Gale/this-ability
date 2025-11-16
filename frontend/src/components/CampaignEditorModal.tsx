"use client";
import { useState, useEffect } from 'react';
import { marked } from 'marked';
// Lazy-load DOMPurify only in the browser to avoid jsdom during build/prerender
let purify: typeof import('isomorphic-dompurify') | null = null;
if (typeof window !== 'undefined') {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  purify = require('isomorphic-dompurify');
}
import { api } from '../lib/api';
import { useToast } from './ToastProvider';
import { useAuth } from '../lib/authStore';
import { useQueryClient } from '@tanstack/react-query';

interface Props { open: boolean; onClose: () => void; edit?: any }

export function CampaignEditorModal({ open, onClose, edit }: Props) {
  const toast = useToast();
  const qc = useQueryClient();
  const { user } = useAuth(s => ({ user: s.user }));
  const [title, setTitle] = useState('');
  const [goal, setGoal] = useState<number>(0);
  const [story, setStory] = useState('');
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [tags, setTags] = useState<string>('');
  const [featured, setFeatured] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (open) {
      if (edit) {
        setTitle(edit.title || '');
        setGoal(edit.goal || 0);
        setStory(edit.story || '');
        setImages(Array.isArray(edit.images) ? edit.images : []);
        setTags(Array.isArray(edit.tags) ? edit.tags.join(', ') : '');
        setFeatured(!!edit.featured);
      } else {
        setTitle(''); setGoal(0); setStory(''); setPreview(false); setImages([]); setTags(''); setFeatured(false);
      }
    }
  }, [open, edit]);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) { toast.push('Not authenticated','error'); return; }
    if (!title || !story || !goal) { toast.push('Fill all fields','error'); return; }
    setSaving(true);
    try {
      const payload = { title, story, goal, images, tags: tags.split(',').map(t=>t.trim()).filter(Boolean), featured } as any;
      if (edit?._id) {
        await api.updateCampaign(edit._id, payload);
        toast.push('Campaign updated','success');
      } else {
        await api.createCampaign(payload);
        toast.push('Campaign submitted (pending approval)','success');
      }
      qc.invalidateQueries({ queryKey: ['admin','pendingCampaigns'] });
      qc.invalidateQueries({ queryKey: ['admin','summary'] });
      qc.invalidateQueries({ queryKey: ['admin','allCampaigns'] });
      onClose();
    } catch (err: any) {
      toast.push(edit ? 'Update failed' : 'Create failed','error');
    } finally { setSaving(false); }
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { url } = await api.uploadCampaignImage(file);
      setImages(prev => [...prev, url]);
      toast.push('Image uploaded','success');
    } catch (err) {
      toast.push('Upload failed','error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded shadow-lg w-full max-w-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">{edit ? 'Edit Campaign' : 'New Campaign'}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700" aria-label="Close modal">✕</button>
        </div>
        {!user && <p className="text-sm text-red-600 mb-4">Not authenticated.</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">Title</label>
            <input value={title} onChange={e=>setTitle(e.target.value)} required className="w-full border rounded px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Goal (number)</label>
            <input type="number" min={1} value={goal} onChange={e=>setGoal(parseInt(e.target.value,10)||0)} required className="w-full border rounded px-3 py-2 text-sm" />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-medium">Story (markdown)</label>
              <button type="button" onClick={()=>setPreview(p=>!p)} className="text-[10px] px-2 py-1 rounded border bg-white hover:bg-gray-50">{preview? 'Edit' : 'Preview'}</button>
            </div>
            {!preview && (
              <textarea value={story} onChange={e=>setStory(e.target.value)} rows={8} className="w-full border rounded px-3 py-2 text-sm font-mono" />
            )}
            {preview && (() => {
              const parsed = marked.parse(story || '', { async: false }) as string;
              const safe = purify ? purify.sanitize(parsed) : parsed;
              return (
                <div className="prose prose-sm max-w-none border rounded px-3 py-2 text-sm" dangerouslySetInnerHTML={{ __html: safe }} />
              );
            })()}
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <label className="block text-xs font-medium mb-1">Images</label>
              <input type="file" accept="image/*" onChange={handleUpload} disabled={uploading} className="block w-full text-xs" />
              <div className="mt-2 flex flex-wrap gap-2">
                {images.map((url, idx) => (
                  <div key={idx} className="relative">
                    <img src={url} alt="campaign" className="h-16 w-16 object-cover rounded border" />
                    <button type="button" onClick={()=>setImages(prev=>prev.filter(u=>u!==url))} className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full w-5 h-5 text-[10px]">×</button>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Tags (comma separated)</label>
              <input value={tags} onChange={e=>setTags(e.target.value)} placeholder="health, education" className="w-full border rounded px-3 py-2 text-sm" />
              <label className="mt-2 inline-flex items-center gap-2 text-sm">
                <input type="checkbox" checked={featured} onChange={e=>setFeatured(e.target.checked)} /> Featured
              </label>
            </div>
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm rounded border">Cancel</button>
            <button disabled={saving} className="px-4 py-2 text-sm rounded bg-abilityPurple text-white disabled:opacity-60">{saving? 'Saving...' : 'Submit'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
