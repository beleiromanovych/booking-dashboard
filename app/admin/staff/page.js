'use client';
import { useState, useEffect } from 'react';
import { adminFetch } from '@/lib/auth';
import { Pencil, X, Check, Loader2 } from 'lucide-react';

export default function Staff() {
  const [data, setData] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({name:'',speciality:'',bio:''});
  const [saving, setSaving] = useState(false);

  const load = ()=>adminFetch('/api/admin/staff').then(r=>r.json()).then(d=>setData(d.data||[]));
  useEffect(()=>{load();},[]);

  const edit = s=>{ setEditing(s.id); setForm({name:s.name,speciality:s.speciality,bio:s.bio||''}); };
  const save = async()=>{ setSaving(true); await adminFetch(`/api/admin/staff/${editing}`,{method:'PUT',body:JSON.stringify(form)}); setEditing(null); load(); setSaving(false); };
  const toggle = async s=>{ await adminFetch(`/api/admin/staff/${s.id}`,{method:'PUT',body:JSON.stringify({available:s.available===false?true:false})}); load(); };

  const days = ['S','M','T','W','T','F','S'];

  return (
    <div>
      <h1 className="font-serif text-2xl text-white mb-5">Staff</h1>

      {editing && <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-4 mb-4">
        <div className="flex justify-between mb-3"><span className="text-white text-sm font-medium">Edit Staff</span><button onClick={()=>setEditing(null)} className="text-[#a0a0a0] hover:text-white"><X size={16}/></button></div>
        <div className="grid grid-cols-2 gap-3 mb-3">
          <input value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))} placeholder="Name" className="bg-[#0a0a0a] border border-[#2a2a2a] rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-[#C8A97E]"/>
          <input value={form.speciality} onChange={e=>setForm(p=>({...p,speciality:e.target.value}))} placeholder="Speciality" className="bg-[#0a0a0a] border border-[#2a2a2a] rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-[#C8A97E]"/>
        </div>
        <input value={form.bio} onChange={e=>setForm(p=>({...p,bio:e.target.value}))} placeholder="Bio" className="w-full bg-[#0a0a0a] border border-[#2a2a2a] rounded px-3 py-2 text-white text-sm mb-3 focus:outline-none focus:border-[#C8A97E]"/>
        <button onClick={save} disabled={saving} className="bg-[#C8A97E] text-[#0a0a0a] px-4 py-2 rounded text-xs font-medium disabled:opacity-50 flex items-center gap-1">{saving?<Loader2 size={13} className="animate-spin"/>:<Check size={13}/>}Save</button>
      </div>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">{data.map(s=>(
        <div key={s.id} className={`bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-5 ${s.available===false?'opacity-40':''}`}>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#1a1a1a] to-[#252525] border border-[#C8A97E]/20 flex items-center justify-center"><span className="text-[#C8A97E] text-lg font-serif">{s.name[0]}</span></div>
            <div><h3 className="text-white text-sm font-medium">{s.name}</h3><p className="text-[#C8A97E] text-xs">{s.speciality}</p></div>
          </div>
          <p className="text-[#a0a0a0] text-xs mb-3">{s.bio}</p>
          <div className="flex gap-0.5 mb-3">{days.map((d,i)=>{const has=s.availability?.some(a=>a.day_of_week===i); return <span key={i} className={`text-[9px] w-6 h-5 flex items-center justify-center rounded ${has?'bg-[#C8A97E]/15 text-[#C8A97E]':'bg-[#0a0a0a] text-[#a0a0a0]/20'}`}>{d}</span>;})}</div>
          <div className="flex gap-1.5">
            <button onClick={()=>edit(s)} className="flex-1 bg-[#0a0a0a] text-white py-1.5 rounded text-xs hover:bg-[#2a2a2a] flex items-center justify-center gap-1"><Pencil size={12}/>Edit</button>
            <button onClick={()=>toggle(s)} className={`px-2.5 py-1.5 rounded text-[10px] ${s.available!==false?'text-red-400 bg-red-400/10':'text-emerald-400 bg-emerald-400/10'}`}>{s.available!==false?'Disable':'Enable'}</button>
          </div>
        </div>
      ))}</div>
    </div>
  );
}
