"use client";
import { useState, useEffect } from 'react';
import { useAuth } from '../../lib/authStore';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const { login, loggingIn, error, user } = useAuth(s => ({
    login: s.login,
    loggingIn: s.loggingIn,
    error: s.error,
    user: s.user,
  }));
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (user) {
      if (user.role === 'admin') router.replace('/admin');
      else router.replace('/profile');
    }
  }, [user, router]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (!email || !password) return;
    await login(email, password);
  }

  return (
    <div className="mx-auto max-w-sm px-6 py-16">
      <h1 className="text-2xl font-bold mb-6">Login</h1>
      <form onSubmit={onSubmit} className="space-y-4" aria-describedby="login-help">
        <div>
          <label htmlFor="email" className="block text-sm font-medium mb-1">Email</label>
          <input
            id="email"
            type="email"
            className="w-full border rounded px-3 py-2"
            placeholder="you@example.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </div>
        <div>
          <label htmlFor="password" className="block text-sm font-medium mb-1">Password</label>
          <input
            id="password"
            type="password"
            className="w-full border rounded px-3 py-2"
            value={password}
            onChange={e => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </div>
        {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
        {touched && (!email || !password) && <p className="text-xs text-red-600">Email and password required.</p>}
        <button
          type="submit"
          disabled={loggingIn}
          className="bg-abilityBlue disabled:opacity-60 text-white px-6 py-2 rounded w-full"
        >{loggingIn ? 'Logging in...' : 'Login'}</button>
        <p className="text-xs text-center"><a href="/forgot-password" className="text-abilityPurple">Forgot password?</a></p>
        <p id="login-help" className="text-[11px] text-gray-500">Enter credentials to access your dashboard.</p>
      </form>
    </div>
  );
}
