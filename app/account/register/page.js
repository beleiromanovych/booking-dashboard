'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import PublicLayout from '@/components/PublicLayout';
import { Loader2, Scissors } from 'lucide-react';

export default function AccountRegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');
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
            <h1 className="font-serif text-3xl text-white mb-1">Create Account</h1>
            <p className="text-[#a0a0a0] text-sm">Join us to manage your appointments</p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[#a0a0a0] text-sm mb-1.5">First Name</label>
                <input value={form.firstName} onChange={e => setForm(p => ({ ...p, firstName: e.target.value }))} className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-4 py-3 text-white text-sm focus:outline-none focus:border-[#C8A97E] focus:ring-1 focus:ring-[#C8A97E]" />
              </div>
              <div>
                <label className="block text-[#a0a0a0] text-sm mb-1.5">Last Name</label>
                <input value={form.lastName} onChange={e => setForm(p => ({ ...p, lastName: e.target.value }))} className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-4 py-3 text-white text-sm focus:outline-none focus:border-[#C8A97E] focus:ring-1 focus:ring-[#C8A97E]" />
              </div>
            </div>
            <div>
              <label className="block text-[#a0a0a0] text-sm mb-1.5">Email</label>
              <input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-4 py-3 text-white text-sm focus:outline-none focus:border-[#C8A97E] focus:ring-1 focus:ring-[#C8A97E]" />
            </div>
            <div>
              <label className="block text-[#a0a0a0] text-sm mb-1.5">Phone</label>
              <input type="tel" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-4 py-3 text-white text-sm focus:outline-none focus:border-[#C8A97E] focus:ring-1 focus:ring-[#C8A97E]" />
            </div>
            <div>
              <label className="block text-[#a0a0a0] text-sm mb-1.5">Password</label>
              <input type="password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-4 py-3 text-white text-sm focus:outline-none focus:border-[#C8A97E] focus:ring-1 focus:ring-[#C8A97E]" />
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <button type="submit" disabled={loading} className="w-full bg-[#C8A97E] text-[#0a0a0a] py-3 rounded-md font-semibold hover:bg-[#d4b88e] transition-colors flex items-center justify-center gap-2 disabled:opacity-50">
              {loading ? <Loader2 size={18} className="animate-spin" /> : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-[#a0a0a0] text-sm mt-6">
            Already have an account?{' '}
            <Link href="/account/login" className="text-[#C8A97E] hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </PublicLayout>
  );
}
