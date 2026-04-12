'use client';
import { useState, useEffect } from 'react';
import { adminFetch } from '@/lib/auth';
import { Search, X } from 'lucide-react';

export default function Clients() {
  const [data, setData] = useState([]);
  const [search, setSearch] = useState('');
  const [sel, setSel] = useState(null);
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(()=>{
    const q = search ? `?search=${encodeURIComponent(search)}` : '';
    adminFetch(`/api/admin/clients${q}`).then(r=>r.json()).then(d=>{setData(d.data||[]);setLoading(false);});
  },[search]);

  const show = async(c)=>{ setSel(c); const r=await adminFetch(`/api/admin/clients/${c.id}`); const d=await r.json(); setDetail(d.data); };

  return (
    <div>
      <h1 className="font-serif text-2xl text-white mb-5">Clients</h1>
      <div className="relative max-w-xs mb-4"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a0a0a0]"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search..." className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md pl-8 pr-3 py-2 text-white text-sm focus:outline-none focus:border-[#C8A97E]"/></div>

      <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg overflow-hidden">
        <table className="w-full">
          <thead><tr className="border-b border-[#2a2a2a]">{['Name','Email','Phone','Visits','Last Visit'].map(h=><th key={h} className="text-left text-[#a0a0a0] text-[10px] uppercase tracking-wider px-3 py-2.5 font-medium">{h}</th>)}</tr></thead>
          <tbody>{loading?<tr><td colSpan={5} className="text-center py-6 text-[#a0a0a0] text-sm">Loading...</td></tr>:data.map(c=>(
            <tr key={c.id} onClick={()=>show(c)} className="border-b border-[#2a2a2a]/40 hover:bg-[#0a0a0a] cursor-pointer">
              <td className="px-3 py-2.5 text-white text-sm">{c.first_name} {c.last_name}</td>
              <td className="px-3 py-2.5 text-[#a0a0a0] text-sm">{c.email}</td>
              <td className="px-3 py-2.5 text-[#a0a0a0] text-sm">{c.phone}</td>
              <td className="px-3 py-2.5 text-[#C8A97E] text-sm font-medium">{c.total_visits}</td>
              <td className="px-3 py-2.5 text-[#a0a0a0] text-sm">{c.last_visit||'—'}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>

      {sel && <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={()=>{setSel(null);setDetail(null);}}>
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg w-full max-w-md p-5 max-h-[80vh] overflow-auto" onClick={e=>e.stopPropagation()}>
          <div className="flex justify-between mb-3"><h3 className="text-white font-medium">{sel.first_name} {sel.last_name}</h3><button onClick={()=>{setSel(null);setDetail(null);}} className="text-[#a0a0a0] hover:text-white"><X size={18}/></button></div>
          <div className="text-sm space-y-1 mb-4"><p className="text-[#a0a0a0]">Email: <span className="text-white">{sel.email}</span></p><p className="text-[#a0a0a0]">Phone: <span className="text-white">{sel.phone}</span></p><p className="text-[#a0a0a0]">Visits: <span className="text-[#C8A97E]">{sel.total_visits}</span></p></div>
          <h4 className="text-white text-sm font-medium mb-2">History</h4>
          {!detail?<p className="text-[#a0a0a0] text-xs">Loading...</p>:detail.bookings?.length===0?<p className="text-[#a0a0a0] text-xs">No bookings</p>:
          <div className="space-y-1.5">{detail.bookings.map(b=>(
            <div key={b.id} className="flex items-center gap-2 p-2.5 bg-[#0a0a0a] rounded text-xs">
              <div className="flex-1"><p className="text-white">{b.service_name}</p><p className="text-[#a0a0a0]">{b.date} {b.start_time} • {b.staff_name}</p></div>
              <span className={`px-1.5 py-0.5 rounded text-[9px] ${b.status==='confirmed'?'bg-emerald-500/10 text-emerald-400':b.status==='cancelled'?'bg-red-500/10 text-red-400':'bg-yellow-500/10 text-yellow-400'}`}>{b.status}</span>
            </div>
          ))}</div>}
        </div>
      </div>}
    </div>
  );
}
