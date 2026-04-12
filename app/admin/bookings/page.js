'use client';
import { useState, useEffect } from 'react';
import { adminFetch } from '@/lib/auth';
import { Search, Filter, Check, X as XIcon } from 'lucide-react';

function StatusBadge({ status }) {
  const colors = {
    confirmed: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    pending: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    cancelled: 'bg-red-500/10 text-red-400 border-red-500/20',
  };
  return <span className={`text-xs px-2.5 py-1 rounded-full border ${colors[status] || colors.pending}`}>{status}</span>;
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [staffFilter, setStaffFilter] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);

  const fetchBookings = () => {
    const params = new URLSearchParams();
    if (statusFilter !== 'all') params.set('status', statusFilter);
    if (staffFilter) params.set('staff_id', staffFilter);
    if (search) params.set('search', search);
    adminFetch(`/api/admin/bookings?${params}`)
      .then(r => r.json())
      .then(d => { setBookings(d.data || []); setLoading(false); });
  };

  useEffect(() => {
    adminFetch('/api/admin/staff').then(r => r.json()).then(d => setStaffList(d.data || []));
    fetchBookings();
  }, []);

  useEffect(() => { fetchBookings(); }, [statusFilter, staffFilter, search]);

  const updateBookingStatus = async (id, status) => {
    await adminFetch(`/api/admin/bookings/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
    fetchBookings();
    setSelectedBooking(null);
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-serif text-3xl text-white mb-1">Bookings</h1>
        <p className="text-[#a0a0a0] text-sm">Manage all appointments</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 max-w-xs">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a0a0a0]" />
          <input
            type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search clients..."
            className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md pl-9 pr-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#C8A97E]"
          />
        </div>
        <select
          value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#C8A97E] appearance-none cursor-pointer"
        >
          <option value="all">All Status</option>
          <option value="confirmed">Confirmed</option>
          <option value="pending">Pending</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <select
          value={staffFilter} onChange={e => setStaffFilter(e.target.value)}
          className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#C8A97E] appearance-none cursor-pointer"
        >
          <option value="">All Staff</option>
          {staffList.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#2a2a2a]">
                <th className="text-left text-[#a0a0a0] text-xs uppercase tracking-wider px-4 py-3 font-medium">Date</th>
                <th className="text-left text-[#a0a0a0] text-xs uppercase tracking-wider px-4 py-3 font-medium">Time</th>
                <th className="text-left text-[#a0a0a0] text-xs uppercase tracking-wider px-4 py-3 font-medium">Client</th>
                <th className="text-left text-[#a0a0a0] text-xs uppercase tracking-wider px-4 py-3 font-medium">Service</th>
                <th className="text-left text-[#a0a0a0] text-xs uppercase tracking-wider px-4 py-3 font-medium">Staff</th>
                <th className="text-left text-[#a0a0a0] text-xs uppercase tracking-wider px-4 py-3 font-medium">Status</th>
                <th className="text-right text-[#a0a0a0] text-xs uppercase tracking-wider px-4 py-3 font-medium">Price</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="text-center py-8 text-[#a0a0a0]">Loading...</td></tr>
              ) : bookings.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-8 text-[#a0a0a0]">No bookings found</td></tr>
              ) : bookings.map(b => (
                <tr key={b.id} onClick={() => setSelectedBooking(b)} className="border-b border-[#2a2a2a]/50 hover:bg-[#0a0a0a] cursor-pointer transition-colors">
                  <td className="px-4 py-3 text-white text-sm">{b.date}</td>
                  <td className="px-4 py-3 text-[#C8A97E] font-mono text-sm">{b.start_time}</td>
                  <td className="px-4 py-3 text-white text-sm">{b.customer_name}</td>
                  <td className="px-4 py-3 text-[#a0a0a0] text-sm">{b.service_name}</td>
                  <td className="px-4 py-3 text-[#a0a0a0] text-sm">{b.staff_name}</td>
                  <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                  <td className="px-4 py-3 text-[#C8A97E] text-sm text-right font-serif">€{b.service_price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setSelectedBooking(null)}>
          <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-medium text-lg">Booking Details</h3>
              <button onClick={() => setSelectedBooking(null)} className="text-[#a0a0a0] hover:text-white"><XIcon size={20} /></button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-[#a0a0a0]">Reference</span><span className="text-[#C8A97E] font-mono">{selectedBooking.reference}</span></div>
              <div className="flex justify-between"><span className="text-[#a0a0a0]">Client</span><span className="text-white">{selectedBooking.customer_name}</span></div>
              <div className="flex justify-between"><span className="text-[#a0a0a0]">Email</span><span className="text-white">{selectedBooking.customer_email}</span></div>
              <div className="flex justify-between"><span className="text-[#a0a0a0]">Service</span><span className="text-white">{selectedBooking.service_name}</span></div>
              <div className="flex justify-between"><span className="text-[#a0a0a0]">Staff</span><span className="text-white">{selectedBooking.staff_name}</span></div>
              <div className="flex justify-between"><span className="text-[#a0a0a0]">Date</span><span className="text-white">{selectedBooking.date}</span></div>
              <div className="flex justify-between"><span className="text-[#a0a0a0]">Time</span><span className="text-white">{selectedBooking.start_time}</span></div>
              <div className="flex justify-between"><span className="text-[#a0a0a0]">Status</span><StatusBadge status={selectedBooking.status} /></div>
              <div className="flex justify-between"><span className="text-[#a0a0a0]">Price</span><span className="text-[#C8A97E] font-serif text-lg">€{selectedBooking.service_price}</span></div>
            </div>
            {selectedBooking.status !== 'cancelled' && (
              <div className="flex gap-3 mt-6">
                {selectedBooking.status === 'pending' && (
                  <button onClick={() => updateBookingStatus(selectedBooking.id, 'confirmed')} className="flex-1 bg-emerald-600 text-white py-2.5 rounded-md text-sm font-medium hover:bg-emerald-700 flex items-center justify-center gap-1">
                    <Check size={16} /> Confirm
                  </button>
                )}
                <button onClick={() => updateBookingStatus(selectedBooking.id, 'cancelled')} className="flex-1 bg-red-600/20 text-red-400 py-2.5 rounded-md text-sm font-medium hover:bg-red-600/30 flex items-center justify-center gap-1 border border-red-600/30">
                  <XIcon size={16} /> Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
