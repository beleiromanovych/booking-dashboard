'use client';
import { useState, useEffect } from 'react';
import { adminFetch } from '@/lib/auth';
import { CalendarCheck, CalendarRange, Users, DollarSign, Clock } from 'lucide-react';

function StatusBadge({ status }) {
  const colors = {
    confirmed: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    pending: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    cancelled: 'bg-red-500/10 text-red-400 border-red-500/20',
  };
  return <span className={`text-xs px-2.5 py-1 rounded-full border ${colors[status] || colors.pending}`}>{status}</span>;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminFetch('/api/admin/stats')
      .then(r => r.json())
      .then(d => { setStats(d.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-[#C8A97E] border-t-transparent rounded-full animate-spin" /></div>;
  if (!stats) return <p className="text-[#a0a0a0]">Failed to load data</p>;

  const statCards = [
    { label: "Today's Bookings", value: stats.today_bookings, icon: CalendarCheck, color: 'text-[#C8A97E]' },
    { label: 'This Week', value: stats.week_bookings, icon: CalendarRange, color: 'text-blue-400' },
    { label: 'Total Clients', value: stats.total_clients, icon: Users, color: 'text-purple-400' },
    { label: 'Revenue (Month)', value: `€${stats.revenue}`, icon: DollarSign, color: 'text-emerald-400' },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-3xl text-white mb-1">Dashboard</h1>
        <p className="text-[#a0a0a0] text-sm">The Strand Salon — Admin</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[#a0a0a0] text-sm">{card.label}</span>
                <Icon size={18} className={card.color} />
              </div>
              <p className="text-white text-3xl font-serif">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Today's Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-6">
          <h2 className="text-white font-medium text-lg mb-4 flex items-center gap-2">
            <Clock size={18} className="text-[#C8A97E]" /> Today's Schedule
          </h2>
          {stats.today_schedule?.length === 0 ? (
            <p className="text-[#a0a0a0] text-sm py-4">No appointments today</p>
          ) : (
            <div className="space-y-2">
              {stats.today_schedule?.map(b => (
                <div key={b.id} className="flex items-center gap-3 p-3 bg-[#0a0a0a] rounded-md">
                  <span className="text-[#C8A97E] font-mono text-sm w-12 flex-shrink-0">{b.start_time}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm truncate">{b.customer_name}</p>
                    <p className="text-[#a0a0a0] text-xs truncate">{b.service_name} • {b.staff_name}</p>
                  </div>
                  <StatusBadge status={b.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming */}
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-6">
          <h2 className="text-white font-medium text-lg mb-4 flex items-center gap-2">
            <CalendarRange size={18} className="text-[#C8A97E]" /> Upcoming (7 days)
          </h2>
          {stats.upcoming?.length === 0 ? (
            <p className="text-[#a0a0a0] text-sm py-4">No upcoming appointments</p>
          ) : (
            <div className="space-y-2">
              {stats.upcoming?.slice(0, 8).map(b => (
                <div key={b.id} className="flex items-center gap-3 p-3 bg-[#0a0a0a] rounded-md">
                  <div className="text-center flex-shrink-0 w-14">
                    <p className="text-[#C8A97E] text-xs">{new Date(b.date + 'T12:00:00').toLocaleDateString('en-IE', { weekday: 'short' })}</p>
                    <p className="text-white font-mono text-sm">{b.start_time}</p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm truncate">{b.customer_name}</p>
                    <p className="text-[#a0a0a0] text-xs truncate">{b.service_name} • {b.staff_name}</p>
                  </div>
                  <StatusBadge status={b.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
