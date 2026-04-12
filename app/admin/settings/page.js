'use client';
import { useState, useEffect } from 'react';
import { adminFetch } from '@/lib/auth';
import { Loader2, Check } from 'lucide-react';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    adminFetch('/api/admin/settings').then(r => r.json()).then(d => { setSettings(d.data); setLoading(false); });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    await adminFetch('/api/admin/settings', { method: 'PUT', body: JSON.stringify(settings) });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-[#C8A97E] border-t-transparent rounded-full animate-spin" /></div>;

  const update = (key, value) => setSettings(prev => ({ ...prev, [key]: value }));
  const updateHours = (day, value) => setSettings(prev => ({ ...prev, hours: { ...prev.hours, [day]: value } }));

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-serif text-3xl text-white mb-1">Settings</h1>
        <p className="text-[#a0a0a0] text-sm">Business configuration</p>
      </div>

      <div className="max-w-2xl space-y-6">
        {/* Business Info */}
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-6">
          <h3 className="text-white font-medium mb-4">Business Information</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[#a0a0a0] text-sm mb-1">Business Name</label>
              <input value={settings?.business_name || ''} onChange={e => update('business_name', e.target.value)} className="w-full bg-[#0a0a0a] border border-[#2a2a2a] rounded-md px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#C8A97E]" />
            </div>
            <div>
              <label className="block text-[#a0a0a0] text-sm mb-1">Phone</label>
              <input value={settings?.phone || ''} onChange={e => update('phone', e.target.value)} className="w-full bg-[#0a0a0a] border border-[#2a2a2a] rounded-md px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#C8A97E]" />
            </div>
            <div>
              <label className="block text-[#a0a0a0] text-sm mb-1">Email</label>
              <input value={settings?.email || ''} onChange={e => update('email', e.target.value)} className="w-full bg-[#0a0a0a] border border-[#2a2a2a] rounded-md px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#C8A97E]" />
            </div>
            <div>
              <label className="block text-[#a0a0a0] text-sm mb-1">Address</label>
              <input value={settings?.address || ''} onChange={e => update('address', e.target.value)} className="w-full bg-[#0a0a0a] border border-[#2a2a2a] rounded-md px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#C8A97E]" />
            </div>
          </div>
        </div>

        {/* Hours */}
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-6">
          <h3 className="text-white font-medium mb-4">Business Hours</h3>
          <div className="space-y-3">
            {['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map(day => (
              <div key={day} className="flex items-center gap-4">
                <span className="text-[#a0a0a0] text-sm w-10 capitalize">{day}</span>
                <input value={settings?.hours?.[day] || ''} onChange={e => updateHours(day, e.target.value)} className="flex-1 bg-[#0a0a0a] border border-[#2a2a2a] rounded-md px-4 py-2 text-white text-sm focus:outline-none focus:border-[#C8A97E]" />
              </div>
            ))}
          </div>
        </div>

        {/* Booking Settings */}
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-6">
          <h3 className="text-white font-medium mb-4">Booking Settings</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[#a0a0a0] text-sm mb-1">Minimum Notice (hours)</label>
              <input type="number" value={settings?.min_notice_hours || 2} onChange={e => update('min_notice_hours', Number(e.target.value))} className="w-full bg-[#0a0a0a] border border-[#2a2a2a] rounded-md px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#C8A97E]" />
            </div>
            <div>
              <label className="block text-[#a0a0a0] text-sm mb-1">Cancellation Policy (hours before)</label>
              <input type="number" value={settings?.cancellation_hours || 24} onChange={e => update('cancellation_hours', Number(e.target.value))} className="w-full bg-[#0a0a0a] border border-[#2a2a2a] rounded-md px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#C8A97E]" />
            </div>
          </div>
        </div>

        <button onClick={handleSave} disabled={saving} className="bg-[#C8A97E] text-[#0a0a0a] px-8 py-3 rounded-md font-medium hover:bg-[#d4b88e] disabled:opacity-50 flex items-center gap-2">
          {saving ? <Loader2 size={18} className="animate-spin" /> : saved ? <><Check size={18} /> Saved!</> : 'Save Settings'}
        </button>
      </div>
    </div>
  );
}
