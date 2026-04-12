'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import PublicLayout from '@/components/PublicLayout';
import { Loader2, Scissors } from 'lucide-react';

export default function AccountLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      localStorage.setItem('customer_token', data.token);
      localStorage.setItem('customer_user', JSON.stringify(data.user));
      router.push('/account/dashboard');
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  };

  return (
    <PublicLayout>
      <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <Scissors className="w-8 h-8 text-[#C8A97E] mx-auto mb-3" />
            <h1 className="font-serif text-3xl text-white mb-1">Welcome Back</h1>
            <p className="text-[#a0a0a0] text-sm">Sign in to manage your bookings</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[#a0a0a0] text-sm mb-1.5">Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-4 py-3 text-white text-sm focus:outline-none focus:border-[#C8A97E] focus:ring-1 focus:ring-[#C8A97E]" placeholder="your@email.com" />
            </div>
            <div>
              <label className="block text-[#a0a0a0] text-sm mb-1.5">Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-4 py-3 text-white text-sm focus:outline-none focus:border-[#C8A97E] focus:ring-1 focus:ring-[#C8A97E]" placeholder="Your password" />
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <button type="submit" disabled={loading} className="w-full bg-[#C8A97E] text-[#0a0a0a] py-3 rounded-md font-semibold hover:bg-[#d4b88e] transition-colors flex items-center justify-center gap-2 disabled:opacity-50">
              {loading ? <Loader2 size={18} className="animate-spin" /> : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-[#a0a0a0] text-sm mt-6">
            Don't have an account?{' '}
            <Link href="/account/register" className="text-[#C8A97E] hover:underline">Create one</Link>
          </p>
        </div>
      </div>
    </PublicLayout>
  );
}
