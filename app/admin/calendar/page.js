'use client';
import { useState, useEffect } from 'react';
import { adminFetch } from '@/lib/auth';
import { ChevronLeft, ChevronRight } from 'lucide-react';

function fd(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}

export default function Calendar() {
  const [ws, setWs] = useState(()=>{ const d=new Date(); const day=d.getDay(); const diff=d.getDate()-day+(day===0?-6:1); return new Date(d.setDate(diff)); });
  const [data, setData] = useState([]);

  const days = Array.from({length:7},(_,i)=>{ const d=new Date(ws); d.setDate(d.getDate()+i); return d; });

  useEffect(()=>{
    adminFetch(`/api/admin/bookings?date_from=${fd(days[0])}&date_to=${fd(days[6])}`).then(r=>r.json()).then(d=>setData(d.data||[]));
  },[ws]);

  const prev=()=>{const d=new Date(ws);d.setDate(d.getDate()-7);setWs(d);};
  const next=()=>{const d=new Date(ws);d.setDate(d.getDate()+7);setWs(d);};
  const goToday=()=>{const d=new Date();const day=d.getDay();const diff=d.getDate()-day+(day===0?-6:1);setWs(new Date(d.setDate(diff)));};

  const hours = Array.from({length:20},(_,i)=>9*60+i*30);
  const hH = 44;
  const stC = {confirmed:'bg-[#C8A97E]/15 border-[#C8A97E]/30 text-[#C8A97E]',pending:'bg-gray-500/15 border-gray-500/30 text-gray-400',cancelled:'bg-red-500/10 border-red-500/20 text-red-400/60'};

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="font-serif text-2xl text-white">Calendar</h1>
          <p className="text-[#a0a0a0] text-xs mt-0.5">{days[0].toLocaleDateString('en-IE',{month:'short',day:'numeric'})} — {days[6].toLocaleDateString('en-IE',{month:'short',day:'numeric',year:'numeric'})}</p>
        </div>
        <div className="flex items-center gap-1.5">
          <button onClick={goToday} className="px-2.5 py-1 text-xs text-[#C8A97E] border border-[#C8A97E]/30 rounded hover:bg-[#C8A97E]/10">Today</button>
          <button onClick={prev} className="p-1 text-[#a0a0a0] hover:text-white"><ChevronLeft size={18}/></button>
          <button onClick={next} className="p-1 text-[#a0a0a0] hover:text-white"><ChevronRight size={18}/></button>
        </div>
      </div>

      <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg overflow-hidden">
        <div className="overflow-x-auto"><div className="min-w-[800px]">
          <div className="grid grid-cols-8 border-b border-[#2a2a2a]">
            <div className="p-2"></div>
            {days.map((d,i)=>{const t=fd(d)===fd(new Date()); return <div key={i} className={`p-2 text-center ${d.getDay()===0?'opacity-30':''}`}><p className="text-[#a0a0a0] text-[10px]">{d.toLocaleDateString('en-IE',{weekday:'short'})}</p><p className={`text-sm font-medium ${t?'text-[#C8A97E]':'text-white'}`}>{d.getDate()}</p></div>;})}
          </div>
          <div className="relative">
            {hours.map((mins,i)=>(
              <div key={i} className="grid grid-cols-8" style={{height:hH}}>
                <div className="px-2 pt-0.5">{mins%60===0&&<span className="text-[#a0a0a0] text-[10px]">{String(Math.floor(mins/60)).padStart(2,'0')}:00</span>}</div>
                {days.map((day,di)=>(
                  <div key={di} className={`border-t border-l border-[#2a2a2a]/40 relative ${day.getDay()===0?'opacity-20':''}`}>
                    {data.filter(b=>b.date===fd(day)).filter(b=>{const[h,m]=b.start_time.split(':').map(Number);return h*60+m===mins;}).map(b=>{
                      const dur=b.service_duration||60; const h=(dur/30)*hH;
                      return <div key={b.id} className={`absolute left-0.5 right-0.5 rounded border p-1 text-[9px] overflow-hidden z-10 ${stC[b.status]||stC.pending}`} style={{height:h-2}} title={`${b.start_time} ${b.customer_name} - ${b.service_name}`}><p className="font-medium truncate">{b.customer_name}</p><p className="opacity-70 truncate">{b.service_name}</p></div>;
                    })}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div></div>
      </div>
    </div>
  );
}
