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
      const r = await fetch('/api/admin/login', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({email,password:pw}) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error||'Failed');
      localStorage.setItem('admin_token', d.token);
      router.push('/admin/dashboard');
    } catch(e) { setErr(e.message); }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-xs">
        <div className="text-center mb-8">
          <Scissors className="w-8 h-8 text-[#C8A97E] mx-auto mb-3"/>
          <h1 className="font-serif text-2xl text-white">Admin Login</h1>
        </div>
        <form onSubmit={submit} className="space-y-3">
          <input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#C8A97E]"/>
          <input type="password" value={pw} onChange={e=>setPw(e.target.value)} placeholder="Password" className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#C8A97E]"/>
          {err && <p className="text-red-400 text-xs">{err}</p>}
          <button type="submit" disabled={loading} className="w-full bg-[#C8A97E] text-[#0a0a0a] py-2.5 rounded-md font-semibold text-sm hover:bg-[#d4b88e] disabled:opacity-50 flex items-center justify-center gap-2">{loading?<Loader2 size={16} className="animate-spin"/>:'Sign In'}</button>
        </form>
        <p className="text-[#a0a0a0] text-[10px] text-center mt-4">admin@demo.com / demo123</p>
      </div>
    </div>
  );
}
