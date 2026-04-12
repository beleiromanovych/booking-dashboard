'use client';
import { useState, useEffect } from 'react';
import { adminFetch } from '@/lib/auth';
import { Plus, Pencil, X, Check, Loader2 } from 'lucide-react';

export default function Services() {
  const [data, setData] = useState([]);
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({name:'',duration_mins:30,price:0,description:''});
  const [saving, setSaving] = useState(false);

  const load = ()=>adminFetch('/api/admin/services').then(r=>r.json()).then(d=>setData(d.data||[]));
  useEffect(()=>{load();},[]);

  const save = async()=>{
    setSaving(true);
    if (editing) await adminFetch(`/api/admin/services/${editing}`,{method:'PUT',body:JSON.stringify(form)});
    else await adminFetch('/api/admin/services',{method:'POST',body:JSON.stringify(form)});
    setEditing(null); setAdding(false); setForm({name:'',duration_mins:30,price:0,description:''}); load(); setSaving(false);
  };
  const toggle = async(s)=>{ await adminFetch(`/api/admin/services/${s.id}`,{method:'PUT',body:JSON.stringify({active:!s.active})}); load(); };
  const edit = s=>{ setEditing(s.id); setAdding(true); setForm({name:s.name,duration_mins:s.duration_mins,price:s.price,description:s.description||''}); };

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-serif text-2xl text-white">Services</h1>
        <button onClick={()=>{setAdding(true);setEditing(null);setForm({name:'',duration_mins:30,price:0,description:''});}} className="bg-[#C8A97E] text-[#0a0a0a] px-3 py-1.5 rounded-md text-xs font-medium hover:bg-[#d4b88e] flex items-center gap-1"><Plus size={14}/>Add</button>
      </div>

      {adding && <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-4 mb-4">
        <div className="flex justify-between mb-3"><span className="text-white text-sm font-medium">{editing?'Edit':'New'} Service</span><button onClick={()=>{setAdding(false);setEditing(null);}} className="text-[#a0a0a0] hover:text-white"><X size={16}/></button></div>
        <div className="grid grid-cols-3 gap-3 mb-3">
          <input value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))} placeholder="Name" className="bg-[#0a0a0a] border border-[#2a2a2a] rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-[#C8A97E]"/>
          <input type="number" value={form.price} onChange={e=>setForm(p=>({...p,price:+e.target.value}))} placeholder="Price" className="bg-[#0a0a0a] border border-[#2a2a2a] rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-[#C8A97E]"/>
          <input type="number" value={form.duration_mins} onChange={e=>setForm(p=>({...p,duration_mins:+e.target.value}))} placeholder="Duration" className="bg-[#0a0a0a] border border-[#2a2a2a] rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-[#C8A97E]"/>
        </div>
        <input value={form.description} onChange={e=>setForm(p=>({...p,description:e.target.value}))} placeholder="Description" className="w-full bg-[#0a0a0a] border border-[#2a2a2a] rounded px-3 py-2 text-white text-sm mb-3 focus:outline-none focus:border-[#C8A97E]"/>
        <button onClick={save} disabled={saving||!form.name} className="bg-[#C8A97E] text-[#0a0a0a] px-4 py-2 rounded text-xs font-medium disabled:opacity-50 flex items-center gap-1">{saving?<Loader2 size={13} className="animate-spin"/>:<Check size={13}/>}Save</button>
      </div>}

      <div className="space-y-2">{data.map(s=>(
        <div key={s.id} className={`bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-4 flex items-center gap-3 ${s.active===false?'opacity-40':''}`}>
          <div className="flex-1"><h3 className="text-white text-sm font-medium">{s.name} {s.active===false&&<span className="text-red-400 text-[10px] ml-1">(inactive)</span>}</h3><p className="text-[#a0a0a0] text-xs">{s.duration_mins}min • {s.description}</p></div>
          <span className="text-[#C8A97E] font-serif text-xl">€{s.price}</span>
          <button onClick={()=>edit(s)} className="p-1.5 text-[#a0a0a0] hover:text-white hover:bg-[#2a2a2a] rounded"><Pencil size={14}/></button>
          <button onClick={()=>toggle(s)} className={`text-[10px] px-2 py-1 rounded ${s.active!==false?'text-red-400 hover:bg-red-400/10':'text-emerald-400 hover:bg-emerald-400/10'}`}>{s.active!==false?'Disable':'Enable'}</button>
        </div>
      ))}</div>
    </div>
  );
}
