'use client';
import { useState, useEffect, useRef } from 'react';
import { useQuickBook } from '@/app/admin/layout';
import { CalendarCheck, Check, X, Ban, ChevronRight, Plus, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

const STAFF_COLORS = { Sarah: '#3b82f6', Emma: '#a855f7', Kate: '#22c55e' };

const STATUS_STYLES = {
  confirmed: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
  pending: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20' },
  completed: { bg: 'bg-zinc-500/10', text: 'text-zinc-400', border: 'border-zinc-500/20' },
  cancelled: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20' },
  no_show: { bg: 'bg-zinc-700/20', text: 'text-zinc-500', border: 'border-zinc-600/20' },
};

const TODAY = '2026-04-13';

const TODAY_SCHEDULE = [
  { id: 's1', customer_name: 'Aoife Murphy', service_name: 'Balayage', service_duration: 150, service_price: 120, staff_name: 'Sarah', staff_id: 'sarah', start_time: '09:00', date: TODAY, status: 'confirmed', reference: 'STR-K8M2P', customer_email: 'aoife.murphy@gmail.com', customer_phone: '087 234 5678' },
  { id: 's2', customer_name: "Ciara O'Brien", service_name: 'Root Colour', service_duration: 90, service_price: 85, staff_name: 'Sarah', staff_id: 'sarah', start_time: '11:30', date: TODAY, status: 'confirmed', reference: 'STR-L3N7Q', customer_email: 'ciara.obrien@hotmail.com', customer_phone: '086 345 6789' },
  { id: 's3', customer_name: 'Niamh Kelly', service_name: 'Full Highlights', service_duration: 120, service_price: 140, staff_name: 'Sarah', staff_id: 'sarah', start_time: '14:30', date: TODAY, status: 'confirmed', reference: 'STR-R9T4W', customer_email: 'niamh.kelly@gmail.com', customer_phone: '085 456 7890' },
  { id: 's4', customer_name: 'Siobhan Walsh', service_name: 'Toner', service_duration: 45, service_price: 45, staff_name: 'Sarah', staff_id: 'sarah', start_time: '16:30', date: TODAY, status: 'confirmed', reference: 'STR-V2X6A', customer_email: 'siobhan.walsh@gmail.com', customer_phone: '087 567 8901' },
  { id: 's5', customer_name: 'Fiona McCarthy', service_name: 'Cut & Blow Dry', service_duration: 60, service_price: 55, staff_name: 'Sarah', staff_id: 'sarah', start_time: '17:30', date: TODAY, status: 'pending', reference: 'STR-B5D9E', customer_email: 'fiona.mc@outlook.com', customer_phone: '086 678 9012' },
  { id: 'e1', customer_name: 'Roisin Byrne', service_name: 'Cut & Blow Dry', service_duration: 60, service_price: 55, staff_name: 'Emma', staff_id: 'emma', start_time: '09:00', date: TODAY, status: 'completed', reference: 'STR-F1H3J', customer_email: 'roisin.byrne@gmail.com', customer_phone: '085 789 0123' },
  { id: 'e2', customer_name: "Grainne O'Sullivan", service_name: 'Trim', service_duration: 30, service_price: 35, staff_name: 'Emma', staff_id: 'emma', start_time: '10:00', date: TODAY, status: 'completed', reference: 'STR-G4K7M', customer_email: 'grainne.os@gmail.com', customer_phone: '087 890 1234' },
  { id: 'e3', customer_name: 'Aisling Doyle', service_name: 'Cut & Blow Dry', service_duration: 60, service_price: 55, staff_name: 'Emma', staff_id: 'emma', start_time: '10:30', date: TODAY, status: 'completed', reference: 'STR-N6P8R', customer_email: 'aisling.doyle@hotmail.com', customer_phone: '086 901 2345' },
  { id: 'e4', customer_name: 'Maeve Fitzgerald', service_name: 'Keratin Treatment', service_duration: 120, service_price: 180, staff_name: 'Emma', staff_id: 'emma', start_time: '13:00', date: TODAY, status: 'confirmed', reference: 'STR-S1U3W', customer_email: 'maeve.fitz@gmail.com', customer_phone: '085 012 3456' },
  { id: 'e5', customer_name: 'Orla Ryan', service_name: 'Cut & Blow Dry', service_duration: 60, service_price: 55, staff_name: 'Emma', staff_id: 'emma', start_time: '15:00', date: TODAY, status: 'confirmed', reference: 'STR-Y5A7C', customer_email: 'orla.ryan@gmail.com', customer_phone: '087 123 4567' },
  { id: 'e6', customer_name: 'Chloe Burke', service_name: 'Trim', service_duration: 30, service_price: 35, staff_name: 'Emma', staff_id: 'emma', start_time: '16:00', date: TODAY, status: 'confirmed', reference: 'STR-D8F2H', customer_email: 'chloe.burke@outlook.com', customer_phone: '086 234 5678' },
  { id: 'e7', customer_name: 'Sinead Brennan', service_name: 'Cut & Blow Dry', service_duration: 60, service_price: 55, staff_name: 'Emma', staff_id: 'emma', start_time: '17:00', date: TODAY, status: 'confirmed', reference: 'STR-J3L5N', customer_email: 'sinead.brennan@gmail.com', customer_phone: '085 345 6789' },
  { id: 'k1', customer_name: 'Lauren Quinn', service_name: 'Keratin Treatment', service_duration: 120, service_price: 180, staff_name: 'Kate', staff_id: 'kate', start_time: '09:30', date: TODAY, status: 'confirmed', reference: 'STR-P7R9T', customer_email: 'lauren.quinn@gmail.com', customer_phone: '087 456 7890' },
  { id: 'k2', customer_name: 'Rachel Dunne', service_name: 'Toner', service_duration: 45, service_price: 45, staff_name: 'Kate', staff_id: 'kate', start_time: '11:30', date: TODAY, status: 'pending', reference: 'STR-V1X3Z', customer_email: 'rachel.dunne@hotmail.com', customer_phone: '086 567 8901' },
  { id: 'k3', customer_name: 'Hannah Carroll', service_name: 'Root Colour', service_duration: 90, service_price: 85, staff_name: 'Kate', staff_id: 'kate', start_time: '13:30', date: TODAY, status: 'confirmed', reference: 'STR-B4D6F', customer_email: 'hannah.carroll@gmail.com', customer_phone: '085 678 9012' },
  { id: 'k4', customer_name: 'Aoife Murphy', service_name: 'Toner', service_duration: 45, service_price: 45, staff_name: 'Kate', staff_id: 'kate', start_time: '15:00', date: TODAY, status: 'confirmed', reference: 'STR-H7J9L', customer_email: 'aoife.murphy@gmail.com', customer_phone: '087 234 5678' },
  { id: 'k5', customer_name: "Ciara O'Brien", service_name: 'Trim', service_duration: 30, service_price: 35, staff_name: 'Kate', staff_id: 'kate', start_time: '16:00', date: TODAY, status: 'confirmed', reference: 'STR-M2N4P', customer_email: 'ciara.obrien@hotmail.com', customer_phone: '086 345 6789' },
  { id: 'k6', customer_name: 'Emma Walsh', service_name: 'Cut & Blow Dry', service_duration: 60, service_price: 55, staff_name: 'Kate', staff_id: 'kate', start_time: '17:00', date: TODAY, status: 'confirmed', reference: 'STR-Q5S7U', customer_email: 'emma.walsh@gmail.com', customer_phone: '083 111 2233' },
];

const STAFF_STATUS = [
  { id: 'sarah', name: 'Sarah', available: true, bookings_today: 5, next_appointment: '14:30' },
  { id: 'emma', name: 'Emma', available: true, bookings_today: 7, next_appointment: '13:00' },
  { id: 'kate', name: 'Kate', available: true, bookings_today: 6, next_appointment: '13:30' },
];

const NEXT_BOOKING = TODAY_SCHEDULE.find(b => b.id === 'e4');

const UPCOMING = TODAY_SCHEDULE.filter(b =>
  ['s3', 'k3', 'e5', 'k4', 'e6'].includes(b.id)
);

const ACTIVITY = [
  { id: 'a1', type: 'confirmed', text: 'Aoife Murphy confirmed booking', time: '2 min ago' },
  { id: 'a2', type: 'new_booking', text: 'New booking received — Hannah Carroll', time: '15 min ago' },
  { id: 'a3', type: 'completed', text: 'Kate completed Keratin Treatment for Lauren Quinn', time: '1 hr ago' },
  { id: 'a4', type: 'payment', text: 'Payment received — €180 from Lauren Quinn', time: '1 hr ago' },
  { id: 'a5', type: 'rescheduled', text: 'Roisin Byrne rescheduled to tomorrow 10:00', time: '2 hrs ago' },
  { id: 'a6', type: 'new_client', text: 'New client registered — Emma Walsh', time: '3 hrs ago' },
  { id: 'a7', type: 'summary', text: 'Yesterday: 9 bookings completed — €740 revenue', time: 'Yesterday' },
];

function StatusBadge({ status }) {
  const s = STATUS_STYLES[status] || STATUS_STYLES.pending;
  return <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium capitalize ${s.bg} ${s.text} ${s.border}`}>{status === 'no_show' ? 'No Show' : status}</span>;
}

function useAnimatedCount(target, duration = 800) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    if (target === undefined || target === null) return;
    const num = typeof target === 'number' ? target : parseFloat(String(target).replace(/[^0-9.]/g, ''));
    if (isNaN(num)) { setVal(target); return; }
    const startTime = performance.now();
    const animate = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Math.round(eased * num));
      if (progress < 1) ref.current = requestAnimationFrame(animate);
    };
    ref.current = requestAnimationFrame(animate);
    return () => ref.current && cancelAnimationFrame(ref.current);
  }, [target, duration]);
  return val;
}

function KPICard({ label, value, prefix = '', context, trend, progress, delay }) {
  const animatedVal = useAnimatedCount(typeof value === 'number' ? value : 0);
  const displayVal = typeof value === 'number' ? animatedVal : value;
  const isPositive = trend > 0;
  return (
    <div className={`bg-[#111113] border border-white/[0.06] rounded-xl p-6 opacity-0 animate-fade-in-up stagger-${delay} transition-colors hover:border-white/[0.1]`}>
      <div className="flex items-center justify-between mb-4">
        <span className="text-[#71717a] text-[11px] font-medium tracking-wider uppercase">{label}</span>
        {trend !== undefined && trend !== 0 && (
          <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${isPositive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
            {isPositive ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <p className="text-white text-3xl font-light tracking-wide">
        {prefix && <span className="font-mono">{prefix}</span>}
        <span className={prefix ? 'font-mono' : ''}>{typeof displayVal === 'number' ? displayVal.toLocaleString() : displayVal}</span>
      </p>
      {context && <p className="text-[#52525b] text-[13px] mt-2">{context}</p>}
      {progress !== undefined && (
        <div className="mt-3 h-1 bg-white/[0.04] rounded-full overflow-hidden">
          <div className="h-full bg-white/20 rounded-full transition-all duration-1000" style={{ width: `${Math.min(progress, 100)}%` }} />
        </div>
      )}
    </div>
  );
}

function StaffTimeline({ schedule, staffStatus, onSelectBooking }) {
  const timelineStart = 9 * 60;
  const timelineEnd = 19 * 60;
  const range = timelineEnd - timelineStart;
  const currentPct = ((12 * 60 + 48 - timelineStart) / range) * 100;
  const hours = Array.from({ length: 11 }, (_, i) => 9 + i);

  return (
    <div className="bg-[#111113] border border-white/[0.06] rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <div className="min-w-[600px]">
          <div className="flex border-b border-white/[0.06]" style={{ paddingLeft: 100 }}>
            {hours.map(h => (
              <div key={h} className="flex-1 py-2 text-center">
                <span className="text-[#52525b] text-[10px] font-mono">{h}:00</span>
              </div>
            ))}
          </div>
          {staffStatus.map(staff => {
            const color = STAFF_COLORS[staff.name] || '#71717a';
            const bookings = schedule.filter(b => b.staff_id === staff.id && b.status !== 'cancelled');
            return (
              <div key={staff.id} className="flex items-stretch border-b border-white/[0.04] last:border-0 hover:bg-white/[0.01]" style={{ minHeight: 52 }}>
                <div className="w-[100px] flex items-center gap-2 px-4 flex-shrink-0 border-r border-white/[0.04]">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: color }} />
                  <span className="text-[#a1a1aa] text-xs font-medium truncate">{staff.name}</span>
                </div>
                <div className="flex-1 relative">
                  <div className="absolute top-0 bottom-0 w-px bg-white/10 z-10" style={{ left: `${currentPct}%` }}>
                    <div className="absolute -top-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-white/20" />
                  </div>
                  {bookings.map(b => {
                    const startMins = parseInt(b.start_time.split(':')[0]) * 60 + parseInt(b.start_time.split(':')[1]);
                    const left = ((startMins - timelineStart) / range) * 100;
                    const width = (b.service_duration / range) * 100;
                    if (left < 0 || left > 100) return null;
                    return (
                      <button key={b.id} onClick={() => onSelectBooking(b)}
                        className="absolute top-1.5 bottom-1.5 rounded-md flex items-center px-2 gap-1.5 text-left overflow-hidden cursor-pointer hover:brightness-125 transition-all"
                        style={{ left: `${left}%`, width: `${Math.max(width, 4)}%`, background: `${color}15`, borderLeft: `3px solid ${color}` }}>
                        <span className="text-white text-[11px] font-medium truncate">{b.customer_name}</span>
                        <span className="text-[#71717a] text-[10px] truncate hidden sm:inline">{b.service_name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function BookingDetailPanel({ booking, onClose }) {
  if (!booking) return null;
  const color = STAFF_COLORS[booking.staff_name] || '#71717a';
  return (
    <div className="fixed inset-0 z-50 flex justify-end" onClick={onClose}>
      <div className="panel-overlay absolute inset-0" />
      <div className="relative w-full max-w-sm bg-[#111113] border-l border-white/[0.06] h-full overflow-auto animate-slide-in-right" onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 bg-[#111113] border-b border-white/[0.06] px-6 h-14 flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            <span className="text-[#52525b] font-mono text-xs">{booking.reference}</span>
            <StatusBadge status={booking.status} />
          </div>
          <button onClick={onClose} className="text-[#52525b] hover:text-white transition-colors"><X size={16} /></button>
        </div>
        <div className="p-6 space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-white/[0.06] flex items-center justify-center">
              <span className="text-white text-lg font-light">{booking.customer_name.split(' ').map(n => n[0]).join('')}</span>
            </div>
            <div>
              <p className="text-white font-medium">{booking.customer_name}</p>
              <p className="text-[#52525b] text-xs mt-0.5">{booking.customer_email}</p>
              {booking.customer_phone && <p className="text-[#52525b] text-xs">{booking.customer_phone}</p>}
            </div>
          </div>
          <div className="space-y-3">
            {[['Service', booking.service_name], ['Duration', `${booking.service_duration} min`], ['Price', `€${booking.service_price}`], ['Staff', booking.staff_name, color], ['Date', booking.date], ['Time', booking.start_time]].map(([k, v, c]) => (
              <div key={k} className="flex justify-between items-center py-1">
                <span className="text-[#52525b] text-sm">{k}</span>
                <span className="text-white text-sm font-mono flex items-center gap-2">
                  {c && <span className="w-2 h-2 rounded-full" style={{ background: c }} />}{v}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { openQuickBook } = useQuickBook();
  const [selBooking, setSelBooking] = useState(null);

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-white text-xl font-medium">Dashboard</h1>
          <p className="text-[#52525b] text-sm mt-1">Monday, 13 April 2026</p>
        </div>
        <button onClick={openQuickBook} className="bg-white text-[#09090b] h-10 px-4 rounded-lg text-sm font-semibold hover:bg-white/90 flex items-center gap-2 btn-press transition-colors hidden sm:flex">
          <Plus size={16} strokeWidth={2.5} />Add Booking
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <KPICard label="Today's Bookings" value={8} context="3 remaining today" trend={14} delay={1} />
        <KPICard label="Today's Revenue" value={620} prefix="€" context="of €890 expected" progress={70} delay={2} />
        <KPICard label="This Week" value={3240} prefix="€" context="vs €2,890 last week" trend={12} delay={3} />
        <KPICard label="Active Clients" value={147} context="8 new this month" delay={4} />
      </div>

      <div className="mb-8 opacity-0 animate-fade-in-up stagger-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white text-sm font-medium">Today's Schedule</h2>
          <Link href="/admin/calendar" className="text-[#52525b] text-xs hover:text-[#a1a1aa] flex items-center gap-1 transition-colors">View calendar<ArrowUpRight size={12} /></Link>
        </div>
        <StaffTimeline schedule={TODAY_SCHEDULE} staffStatus={STAFF_STATUS} onSelectBooking={setSelBooking} />
      </div>

      <div className="mb-8 opacity-0 animate-fade-in-up stagger-6">
        <h2 className="text-white text-sm font-medium mb-4">Next Up</h2>
        <div className="bg-[#111113] border border-white/[0.08] rounded-xl p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-white/[0.06] flex items-center justify-center">
                <span className="text-white text-xl font-light">MF</span>
              </div>
              <div>
                <p className="text-white text-lg font-medium">Maeve Fitzgerald</p>
                <p className="text-[#71717a] text-sm mt-0.5">Keratin Treatment <span className="text-[#52525b]">·</span> <span className="inline-flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-[#a855f7]" />Emma</span></p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-white font-mono text-2xl font-light">13:00</p>
              <p className="text-[#52525b] text-sm mt-1">In 12 minutes</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button className="bg-white text-[#09090b] h-9 px-4 rounded-lg text-sm font-semibold hover:bg-white/90 flex items-center gap-2 btn-press"><Check size={14} />Confirm</button>
            <button className="h-9 px-4 rounded-lg text-sm font-medium bg-white/[0.04] text-white border border-white/[0.06] hover:bg-white/[0.08] flex items-center gap-2 btn-press"><Check size={14} />Complete</button>
            <button className="h-9 px-4 rounded-lg text-sm text-[#71717a] border border-white/[0.06] hover:bg-white/[0.04] flex items-center gap-2 btn-press"><Ban size={14} />No Show</button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 opacity-0 animate-fade-in-up stagger-7">
        <div className="lg:col-span-3 bg-[#111113] border border-white/[0.06] rounded-xl">
          <div className="px-6 h-12 flex items-center border-b border-white/[0.06]">
            <h3 className="text-white text-sm font-medium">Upcoming</h3>
          </div>
          <div className="divide-y divide-white/[0.04]">
            {UPCOMING.map(b => (
              <button key={b.id} onClick={() => setSelBooking(b)} className="w-full flex items-center gap-4 px-6 h-[52px] hover:bg-white/[0.02] transition-colors text-left group">
                <span className="text-white font-mono text-sm w-12 flex-shrink-0">{b.start_time}</span>
                <span className="text-white text-sm flex-1 truncate">{b.customer_name}</span>
                <span className="text-[#52525b] text-sm hidden sm:block truncate max-w-[160px]">{b.service_name}</span>
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: STAFF_COLORS[b.staff_name] || '#71717a' }} />
                <StatusBadge status={b.status} />
                <ChevronRight size={14} className="text-[#52525b] group-hover:text-[#71717a] transition-colors" />
              </button>
            ))}
          </div>
          <div className="px-6 h-12 flex items-center border-t border-white/[0.06]">
            <Link href="/admin/bookings" className="text-[#52525b] text-xs hover:text-[#a1a1aa] flex items-center gap-1 transition-colors">View all bookings<ArrowUpRight size={12} /></Link>
          </div>
        </div>

        <div className="lg:col-span-2 bg-[#111113] border border-white/[0.06] rounded-xl">
          <div className="px-6 h-12 flex items-center border-b border-white/[0.06]">
            <h3 className="text-white text-sm font-medium">Activity</h3>
          </div>
          <div className="p-4 space-y-1">
            {ACTIVITY.map(a => {
              const icons = { confirmed: '✓', completed: '✓', cancelled: '✗', new_booking: '→', payment: '€', rescheduled: '↻', new_client: '+', summary: '◆' };
              const colors = { confirmed: 'text-emerald-500', completed: 'text-zinc-400', cancelled: 'text-red-400', new_booking: 'text-blue-400', payment: 'text-emerald-400', rescheduled: 'text-amber-400', new_client: 'text-blue-400', summary: 'text-white' };
              return (
                <div key={a.id} className="flex gap-3 items-start py-2 px-2 rounded-lg hover:bg-white/[0.02] transition-colors">
                  <span className={`text-xs mt-0.5 w-4 text-center flex-shrink-0 ${colors[a.type] || 'text-[#52525b]'}`}>{icons[a.type] || '·'}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[#a1a1aa] text-xs leading-relaxed">{a.text}</p>
                    <p className="text-[#52525b] text-[10px] mt-0.5">{a.time}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <BookingDetailPanel booking={selBooking} onClose={() => setSelBooking(null)} />
    </div>
  );
}
