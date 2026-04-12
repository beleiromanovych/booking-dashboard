'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import PublicLayout from '@/components/PublicLayout';
import { customerFetch, customerLogout, getCustomerToken } from '@/lib/auth';
import { CalendarCheck, Clock, Loader2, LogOut, User, Pencil, Check, X as XIcon } from 'lucide-react';

function StatusBadge({ status }) {
  const colors = {
    confirmed: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    pending: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    cancelled: 'bg-red-500/10 text-red-400 border-red-500/20',
  };
  return <span className={`text-xs px-2.5 py-1 rounded-full border ${colors[status] || colors.pending}`}>{status}</span>;
}

export default function AccountDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const token = getCustomerToken();
    if (!token) { router.push('/account/login'); return; }

    Promise.all([
      customerFetch('/api/auth/me').then(r => r.json()),
      customerFetch('/api/account/bookings').then(r => r.json()),
    ]).then(([userData, bookingsData]) => {
      if (userData.error) { customerLogout(); return; }
      setUser(userData.data);
      setProfileForm({ first_name: userData.data?.first_name, last_name: userData.data?.last_name, phone: userData.data?.phone });
      setBookings(bookingsData.data || []);
      setLoading(false);
    }).catch(() => { customerLogout(); });
  }, [router]);

  const today = new Date().toISOString().split('T')[0];
  const upcoming = bookings.filter(b => b.date >= today && b.status !== 'cancelled');
  const past = bookings.filter(b => b.date < today || b.status === 'cancelled');

  const cancelBooking = async (id) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    await customerFetch(`/api/account/bookings/${id}/cancel`, { method: 'PATCH' });
    const res = await customerFetch('/api/account/bookings');
    const data = await res.json();
    setBookings(data.data || []);
  };

  const saveProfile = async () => {
    setSaving(true);
    await customerFetch('/api/account/profile', { method: 'PUT', body: JSON.stringify(profileForm) });
    setUser(prev => ({ ...prev, ...profileForm }));
    setEditingProfile(false);
    setSaving(false);
  };

  if (loading) return <PublicLayout><div className="flex items-center justify-center h-[60vh]"><div className="w-8 h-8 border-2 border-[#C8A97E] border-t-transparent rounded-full animate-spin" /></div></PublicLayout>;

  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-serif text-3xl text-white mb-1">Welcome back, {user?.first_name}</h1>
            <p className="text-[#a0a0a0] text-sm">{user?.email}</p>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/book" className="bg-[#C8A97E] text-[#0a0a0a] px-5 py-2 rounded-md text-sm font-medium hover:bg-[#d4b88e]">Book Now</Link>
            <button onClick={customerLogout} className="text-[#a0a0a0] hover:text-white p-2"><LogOut size={20} /></button>
          </div>
        </div>

        {/* Upcoming */}
        <div className="mb-8">
          <h2 className="text-white font-medium text-lg mb-4 flex items-center gap-2"><CalendarCheck size={20} className="text-[#C8A97E]" /> Upcoming Appointments</h2>
          {upcoming.length === 0 ? (
            <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-8 text-center">
              <p className="text-[#a0a0a0] mb-4">No upcoming appointments</p>
              <Link href="/book" className="text-[#C8A97E] hover:underline text-sm">Book an appointment</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {upcoming.map(b => (
                <div key={b.id} className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-white font-medium mb-1">{b.service_name}</h3>
                      <p className="text-[#a0a0a0] text-sm">{new Date(b.date + 'T12:00:00').toLocaleDateString('en-IE', { weekday: 'long', day: 'numeric', month: 'long' })} at {b.start_time}</p>
                      <p className="text-[#a0a0a0] text-sm">with {b.staff_name}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={b.status} />
                      <span className="text-[#C8A97E] font-serif text-lg">€{b.service_price}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <button onClick={() => cancelBooking(b.id)} className="text-red-400 text-sm px-3 py-1.5 rounded-md border border-red-400/30 hover:bg-red-400/10">Cancel</button>
                    <Link href="/book" className="text-[#C8A97E] text-sm px-3 py-1.5 rounded-md border border-[#C8A97E]/30 hover:bg-[#C8A97E]/10">Rebook</Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Past Visits */}
        <div className="mb-8">
          <h2 className="text-white font-medium text-lg mb-4 flex items-center gap-2"><Clock size={20} className="text-[#C8A97E]" /> Past Visits</h2>
          {past.length === 0 ? (
            <p className="text-[#a0a0a0] text-sm">No past visits</p>
          ) : (
            <div className="space-y-2">
              {past.slice(0, 10).map(b => (
                <div key={b.id} className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-4 flex items-center justify-between">
                  <div>
                    <p className="text-white text-sm">{b.service_name}</p>
                    <p className="text-[#a0a0a0] text-xs">{b.date} • {b.staff_name}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={b.status} />
                    <Link href="/book" className="text-[#C8A97E] text-xs hover:underline">Book Again</Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* My Details */}
        <div>
          <h2 className="text-white font-medium text-lg mb-4 flex items-center gap-2"><User size={20} className="text-[#C8A97E]" /> My Details</h2>
          <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-6">
            {editingProfile ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[#a0a0a0] text-xs mb-1">First Name</label>
                    <input value={profileForm.first_name || ''} onChange={e => setProfileForm(p => ({ ...p, first_name: e.target.value }))} className="w-full bg-[#0a0a0a] border border-[#2a2a2a] rounded-md px-3 py-2 text-white text-sm focus:outline-none focus:border-[#C8A97E]" />
                  </div>
                  <div>
                    <label className="block text-[#a0a0a0] text-xs mb-1">Last Name</label>
                    <input value={profileForm.last_name || ''} onChange={e => setProfileForm(p => ({ ...p, last_name: e.target.value }))} className="w-full bg-[#0a0a0a] border border-[#2a2a2a] rounded-md px-3 py-2 text-white text-sm focus:outline-none focus:border-[#C8A97E]" />
                  </div>
                </div>
                <div>
                  <label className="block text-[#a0a0a0] text-xs mb-1">Phone</label>
                  <input value={profileForm.phone || ''} onChange={e => setProfileForm(p => ({ ...p, phone: e.target.value }))} className="w-full bg-[#0a0a0a] border border-[#2a2a2a] rounded-md px-3 py-2 text-white text-sm focus:outline-none focus:border-[#C8A97E]" />
                </div>
                <div className="flex gap-2">
                  <button onClick={saveProfile} disabled={saving} className="bg-[#C8A97E] text-[#0a0a0a] px-4 py-2 rounded-md text-sm font-medium flex items-center gap-1">
                    {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />} Save
                  </button>
                  <button onClick={() => setEditingProfile(false)} className="text-[#a0a0a0] px-4 py-2 rounded-md text-sm hover:text-white">Cancel</button>
                </div>
              </div>
            ) : (
              <div>
                <div className="space-y-2 text-sm mb-4">
                  <div className="flex justify-between"><span className="text-[#a0a0a0]">Name</span><span className="text-white">{user?.first_name} {user?.last_name}</span></div>
                  <div className="flex justify-between"><span className="text-[#a0a0a0]">Email</span><span className="text-white">{user?.email}</span></div>
                  <div className="flex justify-between"><span className="text-[#a0a0a0]">Phone</span><span className="text-white">{user?.phone}</span></div>
                </div>
                <button onClick={() => setEditingProfile(true)} className="text-[#C8A97E] text-sm flex items-center gap-1 hover:underline"><Pencil size={14} /> Edit</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
