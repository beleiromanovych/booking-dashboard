'use client';
import { useState, useEffect } from 'react';
import { adminFetch } from '@/lib/auth';
import { ChevronLeft, ChevronRight } from 'lucide-react';

function formatDateStr(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function AdminCalendarPage() {
  const [weekStart, setWeekStart] = useState(() => {
    const d = new Date();
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.setDate(diff));
  });
  const [bookings, setBookings] = useState([]);
  const [staffList, setStaffList] = useState([]);

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    return d;
  });

  useEffect(() => {
    const from = formatDateStr(weekDays[0]);
    const to = formatDateStr(weekDays[6]);
    adminFetch(`/api/admin/bookings?date_from=${from}&date_to=${to}`)
      .then(r => r.json()).then(d => setBookings(d.data || []));
    adminFetch('/api/admin/staff').then(r => r.json()).then(d => setStaffList(d.data || []));
  }, [weekStart]);

  const prevWeek = () => { const d = new Date(weekStart); d.setDate(d.getDate() - 7); setWeekStart(d); };
  const nextWeek = () => { const d = new Date(weekStart); d.setDate(d.getDate() + 7); setWeekStart(d); };
  const goToday = () => {
    const d = new Date();
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    setWeekStart(new Date(d.setDate(diff)));
  };

  const hours = Array.from({ length: 20 }, (_, i) => 9 * 60 + i * 30);
  const hourHeight = 48;

  const getBookingsForDay = (dateStr) => bookings.filter(b => b.date === dateStr);

  const statusColors = {
    confirmed: 'bg-[#C8A97E]/20 border-[#C8A97E]/40 text-[#C8A97E]',
    pending: 'bg-gray-500/20 border-gray-500/40 text-gray-400',
    cancelled: 'bg-red-500/10 border-red-500/30 text-red-400',
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-3xl text-white mb-1">Calendar</h1>
          <p className="text-[#a0a0a0] text-sm">
            {weekDays[0].toLocaleDateString('en-IE', { month: 'long', day: 'numeric' })} — {weekDays[6].toLocaleDateString('en-IE', { month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={goToday} className="px-3 py-1.5 text-sm text-[#C8A97E] border border-[#C8A97E]/30 rounded-md hover:bg-[#C8A97E]/10">Today</button>
          <button onClick={prevWeek} className="p-1.5 text-[#a0a0a0] hover:text-white"><ChevronLeft size={20} /></button>
          <button onClick={nextWeek} className="p-1.5 text-[#a0a0a0] hover:text-white"><ChevronRight size={20} /></button>
        </div>
      </div>

      <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <div className="min-w-[900px]">
            {/* Header */}
            <div className="grid grid-cols-8 border-b border-[#2a2a2a]">
              <div className="p-3 text-[#a0a0a0] text-xs"></div>
              {weekDays.map((day, i) => {
                const isToday = formatDateStr(day) === formatDateStr(new Date());
                return (
                  <div key={i} className={`p-3 text-center ${i === 6 ? 'opacity-40' : ''}`}>
                    <p className="text-[#a0a0a0] text-xs">{day.toLocaleDateString('en-IE', { weekday: 'short' })}</p>
                    <p className={`text-lg font-medium mt-0.5 ${isToday ? 'text-[#C8A97E]' : 'text-white'}`}>{day.getDate()}</p>
                  </div>
                );
              })}
            </div>

            {/* Time grid */}
            <div className="relative">
              {hours.map((mins, i) => (
                <div key={i} className="grid grid-cols-8" style={{ height: hourHeight }}>
                  <div className="px-3 flex items-start pt-1">
                    {mins % 60 === 0 && <span className="text-[#a0a0a0] text-xs">{String(Math.floor(mins / 60)).padStart(2, '0')}:00</span>}
                  </div>
                  {weekDays.map((day, di) => (
                    <div key={di} className={`border-t border-l border-[#2a2a2a]/50 relative ${di === 6 ? 'opacity-30' : ''}`}>
                      {getBookingsForDay(formatDateStr(day)).filter(b => {
                        const [h, m] = b.start_time.split(':').map(Number);
                        const bMins = h * 60 + m;
                        return bMins === mins;
                      }).map(b => {
                        const duration = b.service_duration || 60;
                        const height = (duration / 30) * hourHeight;
                        return (
                          <div
                            key={b.id}
                            className={`absolute left-0.5 right-0.5 rounded-md border p-1.5 text-[10px] overflow-hidden z-10 ${statusColors[b.status]}`}
                            style={{ height: height - 2 }}
                            title={`${b.start_time} - ${b.customer_name} - ${b.service_name}`}
                          >
                            <p className="font-medium truncate">{b.customer_name}</p>
                            <p className="opacity-70 truncate">{b.service_name}</p>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
