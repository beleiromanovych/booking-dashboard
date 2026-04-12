'use client';
import { useState, useEffect } from 'react';
import { adminFetch } from '@/lib/auth';
import { CalendarCheck, Users, DollarSign, Clock, TrendingUp } from 'lucide-react';

function Badge({status}) {
  const c = {confirmed:'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',pending:'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',cancelled:'bg-red-500/10 text-red-400 border-red-500/20'};
  return <span className={`text-[10px] px-2 py-0.5 rounded-full border ${c[status]||c.pending}`}>{status}</span>;
}

export default function Dashboard() {
  const [s, setS] = useState(null);
  useEffect(()=>{ adminFetch('/api/admin/stats').then(r=>r.json()).then(d=>setS(d.data)); },[]);
  if (!s) return <div className="flex items-center justify-center h-48"><div className="w-6 h-6 border-2 border-[#C8A97E] border-t-transparent rounded-full animate-spin"/></div>;

  const cards = [
    {label:"Today's Bookings",val:s.today_bookings,icon:CalendarCheck,color:'text-[#C8A97E]'},
    {label:'Total Bookings',val:s.total_bookings,icon:TrendingUp,color:'text-blue-400'},
    {label:'Total Clients',val:s.total_clients,icon:Users,color:'text-purple-400'},
    {label:'Revenue (Month)',val:`€${s.revenue}`,icon:DollarSign,color:'text-emerald-400'},
  ];

  return (
    <div>
      <h1 className="font-serif text-2xl text-white mb-1">Dashboard</h1>
      <p className="text-[#a0a0a0] text-sm mb-6">The Strand Salon</p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {cards.map((c,i)=>{ const I=c.icon; return (
          <div key={i} className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-4">
            <div className="flex items-center justify-between mb-2"><span className="text-[#a0a0a0] text-xs">{c.label}</span><I size={15} className={c.color}/></div>
            <p className="text-white text-2xl font-serif">{c.val}</p>
          </div>
        );})}
      </div>

      <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-5">
        <h2 className="text-white font-medium mb-4 flex items-center gap-2"><Clock size={16} className="text-[#C8A97E]"/>Today's Schedule</h2>
        {s.today_schedule?.length===0 ? <p className="text-[#a0a0a0] text-sm">No appointments today</p> :
        <div className="space-y-2">{s.today_schedule.map(b=>(
          <div key={b.id} className="flex items-center gap-3 p-3 bg-[#0a0a0a] rounded-md">
            <span className="text-[#C8A97E] font-mono text-sm w-12 flex-shrink-0">{b.start_time}</span>
            <div className="flex-1 min-w-0"><p className="text-white text-sm truncate">{b.customer_name}</p><p className="text-[#a0a0a0] text-xs truncate">{b.service_name} • {b.staff_name}</p></div>
            <Badge status={b.status}/>
          </div>
        ))}</div>}
      </div>
    </div>
  );
}
