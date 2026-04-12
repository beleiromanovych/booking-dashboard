'use client';
import { useState, useEffect } from 'react';
import { adminFetch } from '@/lib/auth';
import { Pencil, X as XIcon, Check, Loader2 } from 'lucide-react';

export default function AdminStaffPage() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', speciality: '', bio: '', available: true });
  const [saving, setSaving] = useState(false);

  const fetchStaff = () => {
    adminFetch('/api/admin/staff').then(r => r.json()).then(d => { setStaff(d.data || []); setLoading(false); });
  };

  useEffect(() => { fetchStaff(); }, []);

  const startEdit = (s) => {
    setEditing(s.id);
    setForm({ name: s.name, speciality: s.speciality, bio: s.bio, available: s.available !== false });
  };

  const handleSave = async () => {
    setSaving(true);
    await adminFetch(`/api/admin/staff/${editing}`, { method: 'PUT', body: JSON.stringify(form) });
    setEditing(null);
    fetchStaff();
    setSaving(false);
  };

  const toggleAvailable = async (s) => {
    await adminFetch(`/api/admin/staff/${s.id}`, { method: 'PUT', body: JSON.stringify({ available: !s.available }) });
    fetchStaff();
  };

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-serif text-3xl text-white mb-1">Staff</h1>
        <p className="text-[#a0a0a0] text-sm">Manage your team</p>
      </div>

      {/* Edit Form */}
      {editing && (
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-medium">Edit Staff</h3>
            <button onClick={() => setEditing(null)} className="text-[#a0a0a0] hover:text-white"><XIcon size={20} /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-[#a0a0a0] text-sm mb-1">Name</label>
              <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className="w-full bg-[#0a0a0a] border border-[#2a2a2a] rounded-md px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#C8A97E]" />
            </div>
            <div>
              <label className="block text-[#a0a0a0] text-sm mb-1">Speciality</label>
              <input value={form.speciality} onChange={e => setForm(p => ({ ...p, speciality: e.target.value }))} className="w-full bg-[#0a0a0a] border border-[#2a2a2a] rounded-md px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#C8A97E]" />
            </div>
          </div>
          <div className="mb-4">
            <label className="block text-[#a0a0a0] text-sm mb-1">Bio</label>
            <textarea value={form.bio} onChange={e => setForm(p => ({ ...p, bio: e.target.value }))} rows={2} className="w-full bg-[#0a0a0a] border border-[#2a2a2a] rounded-md px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#C8A97E] resize-none" />
          </div>
          <button onClick={handleSave} disabled={saving} className="bg-[#C8A97E] text-[#0a0a0a] px-6 py-2.5 rounded-md text-sm font-medium hover:bg-[#d4b88e] disabled:opacity-50 flex items-center gap-1.5">
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} Save
          </button>
        </div>
      )}

      {/* Staff Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {loading ? <p className="text-[#a0a0a0]">Loading...</p> : staff.map(s => (
          <div key={s.id} className={`bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-6 ${s.available === false ? 'opacity-50' : ''}`}>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#1a1a1a] to-[#252525] border-2 border-[#C8A97E]/20 flex items-center justify-center">
                <span className="text-[#C8A97E] text-xl font-serif">{s.name[0]}</span>
              </div>
              <div>
                <h3 className="text-white font-medium">{s.name}</h3>
                <p className="text-[#C8A97E] text-sm capitalize">{s.speciality}</p>
              </div>
            </div>
            <p className="text-[#a0a0a0] text-sm mb-4">{s.bio}</p>
            <div className="mb-4">
              <p className="text-[#a0a0a0] text-xs mb-2">Availability:</p>
              <div className="flex gap-1">
                {dayNames.map((d, i) => {
                  const hasAvail = s.availability?.some(a => a.day_of_week === i);
                  return <span key={i} className={`text-xs w-8 h-6 flex items-center justify-center rounded ${hasAvail ? 'bg-[#C8A97E]/20 text-[#C8A97E]' : 'bg-[#0a0a0a] text-[#a0a0a0]/30'}`}>{d[0]}</span>;
                })}
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => startEdit(s)} className="flex-1 bg-[#0a0a0a] text-white py-2 rounded-md text-sm hover:bg-[#2a2a2a] flex items-center justify-center gap-1"><Pencil size={14} /> Edit</button>
              <button onClick={() => toggleAvailable(s)} className={`px-3 py-2 rounded-md text-xs font-medium ${s.available !== false ? 'text-red-400 bg-red-400/10' : 'text-emerald-400 bg-emerald-400/10'}`}>
                {s.available !== false ? 'Disable' : 'Enable'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
