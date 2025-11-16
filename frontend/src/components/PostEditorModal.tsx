"use client";
import { useState, useEffect } from 'react';
import { marked } from 'marked';
let purify: typeof import('isomorphic-dompurify') | null = null;
if (typeof window !== 'undefined') {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  purify = require('isomorphic-dompurify');
}
import { api } from '../lib/api';
import { useToast } from './ToastProvider';
import { useAuth } from '../lib/authStore';
import { useQueryClient } from '@tanstack/react-query';

interface Props { open: boolean; onClose: () => void; edit?: { _id: string; title: string; excerpt: string; category: string; content?: string }; }

export function PostEditorModal({ open, onClose, edit }: Props) {
  const toast = useToast();
  const qc = useQueryClient();
  const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
  const { user } = useAuth(s => ({ user: s.user }));
  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [category, setCategory] = useState('visual');
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    if (edit) {
      setTitle(edit.title); setExcerpt(edit.excerpt); setCategory(edit.category); setContent(edit.content||'');
    } else { setTitle(''); setExcerpt(''); setCategory('visual'); setContent(''); }
  }, [edit, open]);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setSaving(true);
    try {
      if (edit) {
        await api.adminUpdatePost(token, edit._id, { title, excerpt, category, content });
        toast.push('Post updated','success');
      } else {
        await api.adminCreatePost(token, { title, excerpt, category, content });
        toast.push('Post created','success');
      }
      qc.invalidateQueries({ queryKey: ['admin','posts'] });
      onClose();
    } catch (err) {
      toast.push('Save failed','error');
    } finally { setSaving(false); }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded shadow-lg w-full max-w-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">{edit?'Edit Post':'New Post'}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
        </div>
        {!user && <p className="text-sm text-red-600 mb-4">Not authenticated.</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">Title</label>
            <input value={title} onChange={e=>setTitle(e.target.value)} required className="w-full border rounded px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Excerpt</label>
            <input value={excerpt} onChange={e=>setExcerpt(e.target.value)} required className="w-full border rounded px-3 py-2 text-sm" />
          </div>
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="block text-xs font-medium mb-1">Category</label>
              <select value={category} onChange={e=>setCategory(e.target.value)} className="w-full border rounded px-3 py-2 text-sm">
                <option value="visual">visual</option>
                <option value="physical">physical</option>
                <option value="mental">mental</option>
              </select>
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-medium">Content (markdown)</label>
              <button type="button" onClick={()=>setPreview(p=>!p)} className="text-[10px] px-2 py-1 rounded border bg-white hover:bg-gray-50">{preview? 'Edit' : 'Preview'}</button>
            </div>
            {!preview && (
              <textarea value={content} onChange={e=>setContent(e.target.value)} rows={6} className="w-full border rounded px-3 py-2 text-sm font-mono" />
            )}
            {preview && (() => {
              const parsed = marked.parse(content || '', { async: false }) as string;
              const safe = purify ? purify.sanitize(parsed) : parsed;
              return (
                <div
                  className="prose prose-sm max-w-none border rounded px-3 py-2 text-sm"
                  dangerouslySetInnerHTML={{ __html: safe }}
                />
              );
            })()}
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm rounded border">Cancel</button>
            <button disabled={saving} className="px-4 py-2 text-sm rounded bg-abilityPurple text-white disabled:opacity-60">{saving? 'Saving...' : (edit? 'Update':'Create')}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
