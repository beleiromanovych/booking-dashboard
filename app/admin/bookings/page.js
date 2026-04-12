'use client';
import { useState, useEffect } from 'react';
import { adminFetch } from '@/lib/auth';
import { Search, Check, X } from 'lucide-react';

function Badge({status}) {
  const c = {confirmed:'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',pending:'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',cancelled:'bg-red-500/10 text-red-400 border-red-500/20'};
  return <span className={`text-[10px] px-2 py-0.5 rounded-full border ${c[status]||c.pending}`}>{status}</span>;
}

export default function Bookings() {
  const [data, setData] = useState([]);
  const [staff, setStaff] = useState([]);
  const [search, setSearch] = useState('');
  const [statusF, setStatusF] = useState('all');
  const [staffF, setStaffF] = useState('');
  const [sel, setSel] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    const p = new URLSearchParams();
    if (statusF!=='all') p.set('status',statusF); if (staffF) p.set('staff_id',staffF); if (search) p.set('search',search);
    adminFetch(`/api/admin/bookings?${p}`).then(r=>r.json()).then(d=>{setData(d.data||[]); setLoading(false);});
  };
  useEffect(()=>{ adminFetch('/api/admin/staff').then(r=>r.json()).then(d=>setStaff(d.data||[])); load(); },[]);
  useEffect(load,[statusF,staffF,search]);

  const update = async(id,status)=>{ await adminFetch(`/api/admin/bookings/${id}`,{method:'PATCH',body:JSON.stringify({status})}); load(); setSel(null); };

  return (
    <div>
      <h1 className="font-serif text-2xl text-white mb-5">Bookings</h1>
      <div className="flex flex-wrap gap-2 mb-4">
        <div className="relative flex-1 max-w-xs"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a0a0a0]"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search clients..." className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md pl-8 pr-3 py-2 text-white text-sm focus:outline-none focus:border-[#C8A97E]"/></div>
        <select value={statusF} onChange={e=>setStatusF(e.target.value)} className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-3 py-2 text-white text-sm cursor-pointer"><option value="all">All Status</option><option value="confirmed">Confirmed</option><option value="pending">Pending</option><option value="cancelled">Cancelled</option></select>
        <select value={staffF} onChange={e=>setStaffF(e.target.value)} className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-3 py-2 text-white text-sm cursor-pointer"><option value="">All Staff</option>{staff.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select>
      </div>

      <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg overflow-hidden">
        <div className="overflow-x-auto"><table className="w-full">
          <thead><tr className="border-b border-[#2a2a2a]">{['Date','Time','Client','Service','Staff','Status','Price'].map(h=><th key={h} className="text-left text-[#a0a0a0] text-[10px] uppercase tracking-wider px-3 py-2.5 font-medium">{h}</th>)}</tr></thead>
          <tbody>{loading?<tr><td colSpan={7} className="text-center py-6 text-[#a0a0a0] text-sm">Loading...</td></tr>:data.length===0?<tr><td colSpan={7} className="text-center py-6 text-[#a0a0a0] text-sm">No bookings</td></tr>:data.map(b=>(
            <tr key={b.id} onClick={()=>setSel(b)} className="border-b border-[#2a2a2a]/40 hover:bg-[#0a0a0a] cursor-pointer">
              <td className="px-3 py-2.5 text-white text-sm">{b.date}</td>
              <td className="px-3 py-2.5 text-[#C8A97E] font-mono text-sm">{b.start_time}</td>
              <td className="px-3 py-2.5 text-white text-sm">{b.customer_name}</td>
              <td className="px-3 py-2.5 text-[#a0a0a0] text-sm">{b.service_name}</td>
              <td className="px-3 py-2.5 text-[#a0a0a0] text-sm">{b.staff_name}</td>
              <td className="px-3 py-2.5"><Badge status={b.status}/></td>
              <td className="px-3 py-2.5 text-[#C8A97E] text-sm text-right font-serif">€{b.service_price}</td>
            </tr>
          ))}</tbody>
        </table></div>
      </div>

      {sel && <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={()=>setSel(null)}>
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg w-full max-w-sm p-5" onClick={e=>e.stopPropagation()}>
          <div className="flex justify-between mb-4"><h3 className="text-white font-medium">Booking Detail</h3><button onClick={()=>setSel(null)} className="text-[#a0a0a0] hover:text-white"><X size={18}/></button></div>
          <div className="space-y-2 text-sm">
            {[['Ref',sel.reference],['Client',sel.customer_name],['Service',sel.service_name],['Staff',sel.staff_name],['Date',sel.date],['Time',sel.start_time],['Status',null],['Price',`€${sel.service_price}`]].map(([k,v])=>
              <div key={k} className="flex justify-between"><span className="text-[#a0a0a0]">{k}</span>{k==='Status'?<Badge status={sel.status}/>:<span className="text-white">{v}</span>}</div>
            )}
          </div>
          {sel.status!=='cancelled' && <div className="flex gap-2 mt-5">
            {sel.status==='pending' && <button onClick={()=>update(sel.id,'confirmed')} className="flex-1 bg-emerald-600 text-white py-2 rounded-md text-xs font-medium hover:bg-emerald-700 flex items-center justify-center gap-1"><Check size={14}/>Confirm</button>}
            <button onClick={()=>update(sel.id,'cancelled')} className="flex-1 bg-red-500/10 text-red-400 py-2 rounded-md text-xs font-medium border border-red-500/20 hover:bg-red-500/20 flex items-center justify-center gap-1"><X size={14}/>Cancel</button>
          </div>}
        </div>
      </div>}
    </div>
  );
}
