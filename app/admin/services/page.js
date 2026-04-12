'use client';
import { useState, useEffect } from 'react';
import { adminFetch } from '@/lib/auth';
import { Plus, Pencil, X as XIcon, Check, Loader2 } from 'lucide-react';

export default function AdminServicesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ name: '', duration_mins: 30, price: 0, description: '' });
  const [saving, setSaving] = useState(false);

  const fetchServices = () => {
    adminFetch('/api/admin/services').then(r => r.json()).then(d => { setServices(d.data || []); setLoading(false); });
  };

  useEffect(() => { fetchServices(); }, []);

  const handleSave = async () => {
    setSaving(true);
    if (editing) {
      await adminFetch(`/api/admin/services/${editing}`, { method: 'PUT', body: JSON.stringify(form) });
    } else {
      await adminFetch('/api/admin/services', { method: 'POST', body: JSON.stringify(form) });
    }
    setEditing(null);
    setAdding(false);
    setForm({ name: '', duration_mins: 30, price: 0, description: '' });
    fetchServices();
    setSaving(false);
  };

  const toggleActive = async (service) => {
    await adminFetch(`/api/admin/services/${service.id}`, { method: 'PUT', body: JSON.stringify({ active: !service.active }) });
    fetchServices();
  };

  const startEdit = (s) => {
    setEditing(s.id);
    setAdding(true);
    setForm({ name: s.name, duration_mins: s.duration_mins, price: s.price, description: s.description });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-3xl text-white mb-1">Services</h1>
          <p className="text-[#a0a0a0] text-sm">Manage your salon services</p>
        </div>
        <button onClick={() => { setAdding(true); setEditing(null); setForm({ name: '', duration_mins: 30, price: 0, description: '' }); }} className="bg-[#C8A97E] text-[#0a0a0a] px-4 py-2 rounded-md text-sm font-medium hover:bg-[#d4b88e] flex items-center gap-1.5">
          <Plus size={16} /> Add Service
        </button>
      </div>

      {/* Add/Edit Form */}
      {adding && (
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-medium">{editing ? 'Edit Service' : 'New Service'}</h3>
            <button onClick={() => { setAdding(false); setEditing(null); }} className="text-[#a0a0a0] hover:text-white"><XIcon size={20} /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-[#a0a0a0] text-sm mb-1">Name</label>
              <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className="w-full bg-[#0a0a0a] border border-[#2a2a2a] rounded-md px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#C8A97E]" />
            </div>
            <div>
              <label className="block text-[#a0a0a0] text-sm mb-1">Price (€)</label>
              <input type="number" value={form.price} onChange={e => setForm(p => ({ ...p, price: Number(e.target.value) }))} className="w-full bg-[#0a0a0a] border border-[#2a2a2a] rounded-md px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#C8A97E]" />
            </div>
            <div>
              <label className="block text-[#a0a0a0] text-sm mb-1">Duration (mins)</label>
              <input type="number" value={form.duration_mins} onChange={e => setForm(p => ({ ...p, duration_mins: Number(e.target.value) }))} className="w-full bg-[#0a0a0a] border border-[#2a2a2a] rounded-md px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#C8A97E]" />
            </div>
          </div>
          <div className="mb-4">
            <label className="block text-[#a0a0a0] text-sm mb-1">Description</label>
            <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} rows={2} className="w-full bg-[#0a0a0a] border border-[#2a2a2a] rounded-md px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#C8A97E] resize-none" />
          </div>
          <button onClick={handleSave} disabled={saving || !form.name} className="bg-[#C8A97E] text-[#0a0a0a] px-6 py-2.5 rounded-md text-sm font-medium hover:bg-[#d4b88e] disabled:opacity-50 flex items-center gap-1.5">
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} Save
          </button>
        </div>
      )}

      {/* Services List */}
      <div className="space-y-3">
        {loading ? <p className="text-[#a0a0a0]">Loading...</p> : services.map(s => (
          <div key={s.id} className={`bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-5 flex items-center gap-4 ${!s.active ? 'opacity-50' : ''}`}>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1">
                <h3 className="text-white font-medium">{s.name}</h3>
                {!s.active && <span className="text-xs text-red-400 bg-red-400/10 px-2 py-0.5 rounded">Inactive</span>}
              </div>
              <p className="text-[#a0a0a0] text-sm">{s.duration_mins} mins • {s.description}</p>
            </div>
            <span className="text-[#C8A97E] text-2xl font-serif">€{s.price}</span>
            <div className="flex items-center gap-2">
              <button onClick={() => startEdit(s)} className="p-2 text-[#a0a0a0] hover:text-white rounded-md hover:bg-[#2a2a2a]"><Pencil size={16} /></button>
              <button onClick={() => toggleActive(s)} className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${s.active ? 'text-red-400 hover:bg-red-400/10' : 'text-emerald-400 hover:bg-emerald-400/10'}`}>
                {s.active ? 'Deactivate' : 'Activate'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
