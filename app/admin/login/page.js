'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Scissors, Loader2 } from 'lucide-react';

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setLoading(true); setErr('');
    try {
      const r = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: pw }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Failed');
      localStorage.setItem('admin_token', d.token);
      router.push('/admin/dashboard');
    } catch (e) { setErr(e.message); }
    setLoading(false);
  };

  const inputCls = 'w-full bg-[#111113] border border-white/[0.06] rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-white/20 transition-colors placeholder-[#52525b]';

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-xs">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-white/[0.06] flex items-center justify-center mx-auto mb-4">
            <Scissors className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-medium text-white">Sign in</h1>
          <p className="text-[#52525b] text-sm mt-1">The Strand Salon — Admin</p>
        </div>
        <form onSubmit={submit} className="space-y-3">
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" className={inputCls} />
          <input type="password" value={pw} onChange={e => setPw(e.target.value)} placeholder="Password" className={inputCls} />
          {err && <p className="text-red-400 text-xs">{err}</p>}
          <button type="submit" disabled={loading} className="w-full bg-white text-[#09090b] h-10 rounded-lg font-semibold text-sm hover:bg-white/90 disabled:opacity-40 flex items-center justify-center gap-2 btn-press transition-colors">
            {loading ? <Loader2 size={16} className="animate-spin" /> : 'Sign In'}
          </button>
        </form>
        <p className="text-[#52525b] text-[11px] text-center mt-6 font-mono">admin@demo.com / demo123</p>
      </div>
    </div>
  );
}
