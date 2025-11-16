"use client";
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../lib/authStore';

export default function NavBar() {
  const [open, setOpen] = useState(false);
  const { user, logout, hydrate } = useAuth(s => ({ user: s.user, logout: s.logout, hydrate: s.hydrate }));
  useEffect(() => { hydrate(); }, [hydrate]);
  return (
    <nav aria-label="Primary" className="bg-white shadow-sm sticky top-0 z-40">
      <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-abilityBlue">This-Ability</Link>
        {/* Desktop nav */}
        <div className="hidden lg:flex gap-6 text-sm font-medium">
          <Link href="/campaigns">Campaigns</Link>
          <Link href="/awareness">Awareness</Link>
          <Link href="/community">Community</Link>
          <Link href="/about">About</Link>
          <Link href="/transparency">Transparency</Link>
        </div>
        {/* Desktop actions */}
        <div className="hidden lg:flex gap-3 items-center">
          {!user && (<>
            <Link href="/login" className="text-abilityBlue">Login</Link>
            <Link href="/register" className="rounded bg-abilityPurple text-white px-4 py-2">Get Started</Link>
          </>)}
          {user && (
            <>
              {user.role === 'admin' && <Link href="/admin" className="text-sm font-medium text-abilityPurple">Admin</Link>}
              <span className="text-sm text-gray-700">{user.name}</span>
              <button onClick={() => logout()} className="text-sm text-red-600 hover:underline">Logout</button>
            </>
          )}
        </div>
        {/* Mobile toggle */}
        <button
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen(o => !o)}
          className="lg:hidden inline-flex items-center justify-center rounded-md border border-gray-200 bg-white h-10 w-10"
        >
          {open ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
        </button>
      </div>
      {/* Mobile panel */}
      {open && (
        <div className="lg:hidden border-t border-gray-100 bg-white shadow-sm">
          <div className="px-4 py-4 space-y-4">
            <div className="grid gap-3 text-sm font-medium" aria-label="Mobile navigation links">
              <Link href="/campaigns" onClick={() => setOpen(false)} className="rounded px-3 py-2 hover:bg-abilitySoft">Campaigns</Link>
              <Link href="/awareness" onClick={() => setOpen(false)} className="rounded px-3 py-2 hover:bg-abilitySoft">Awareness</Link>
              <Link href="/community" onClick={() => setOpen(false)} className="rounded px-3 py-2 hover:bg-abilitySoft">Community</Link>
              <Link href="/about" onClick={() => setOpen(false)} className="rounded px-3 py-2 hover:bg-abilitySoft">About</Link>
              <Link href="/transparency" onClick={() => setOpen(false)} className="rounded px-3 py-2 hover:bg-abilitySoft">Transparency</Link>
            </div>
            <div className="flex gap-3 pt-2" aria-label="Mobile authentication links">
              {!user && (<>
                <Link href="/login" onClick={() => setOpen(false)} className="flex-1 text-center rounded border border-abilityBlue/30 px-4 py-2 text-abilityBlue">Login</Link>
                <Link href="/register" onClick={() => setOpen(false)} className="flex-1 text-center rounded bg-abilityPurple text-white px-4 py-2">Get Started</Link>
              </>)}
              {user && (<>
                {user.role === 'admin' && <Link href="/admin" onClick={() => setOpen(false)} className="flex-1 text-center rounded border border-abilityPurple/30 px-4 py-2 text-abilityPurple">Admin</Link>}
                <button onClick={() => { logout(); setOpen(false); }} className="flex-1 text-center rounded border border-red-300 px-4 py-2 text-red-600">Logout</button>
              </>)}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
