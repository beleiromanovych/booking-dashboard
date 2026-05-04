'use client';
import { useState, useEffect, useMemo } from 'react';
import { useToast } from '@/app/admin/layout';
import { ChevronLeft, ChevronRight, X, Check, Ban } from 'lucide-react';

const STATUS_STYLES = {
  confirmed: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  pending: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  completed: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20',
  cancelled: 'bg-red-500/10 text-red-400 border-red-500/20',
  no_show: 'bg-zinc-700/20 text-zinc-500 border-zinc-600/20',
};

const STAFF_COLORS = { Sarah: '#3b82f6', Emma: '#a855f7', Kate: '#22c55e' };

const STAFF = [
  { id: 'sarah', name: 'Sarah' },
  { id: 'emma', name: 'Emma' },
  { id: 'kate', name: 'Kate' },
];

function fd(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

let _refCounter = 10000;
function mkBooking(date, staffId, staffName, startTime, customerName, serviceName, duration, price, status) {
  _refCounter++;
  return {
    id: `${date}-${staffId}-${startTime.replace(':', '')}`,
    customer_name: customerName,
    service_name: serviceName,
    service_duration: duration,
    service_price: price,
    staff_name: staffName,
    staff_id: staffId,
    start_time: startTime,
    date,
    status,
    reference: `STR-${_refCounter}`,
  };
}

const ALL_BOOKINGS = [
  // MONDAY Apr 13
  mkBooking('2026-04-13','sarah','Sarah','09:00','Aoife Murphy','Balayage',150,120,'confirmed'),
  mkBooking('2026-04-13','sarah','Sarah','11:30','Ciara O\'Brien','Root Colour',90,85,'confirmed'),
  mkBooking('2026-04-13','sarah','Sarah','14:30','Niamh Kelly','Full Highlights',120,140,'confirmed'),
  mkBooking('2026-04-13','sarah','Sarah','16:30','Siobhan Walsh','Toner',45,45,'confirmed'),
  mkBooking('2026-04-13','sarah','Sarah','17:30','Fiona McCarthy','Cut & Blow Dry',60,55,'pending'),
  mkBooking('2026-04-13','emma','Emma','09:00','Roisin Byrne','Cut & Blow Dry',60,55,'completed'),
  mkBooking('2026-04-13','emma','Emma','10:00','Grainne O\'Sullivan','Trim',30,35,'completed'),
  mkBooking('2026-04-13','emma','Emma','10:30','Aisling Doyle','Cut & Blow Dry',60,55,'completed'),
  mkBooking('2026-04-13','emma','Emma','13:00','Maeve Fitzgerald','Keratin Treatment',120,180,'confirmed'),
  mkBooking('2026-04-13','emma','Emma','15:00','Orla Ryan','Cut & Blow Dry',60,55,'confirmed'),
  mkBooking('2026-04-13','emma','Emma','16:00','Chloe Burke','Trim',30,35,'confirmed'),
  mkBooking('2026-04-13','emma','Emma','17:00','Sinead Brennan','Cut & Blow Dry',60,55,'confirmed'),
  mkBooking('2026-04-13','kate','Kate','09:30','Lauren Quinn','Keratin Treatment',120,180,'confirmed'),
  mkBooking('2026-04-13','kate','Kate','11:30','Rachel Dunne','Toner',45,45,'pending'),
  mkBooking('2026-04-13','kate','Kate','13:30','Hannah Carroll','Root Colour',90,85,'confirmed'),
  mkBooking('2026-04-13','kate','Kate','15:00','Aoife Murphy','Toner',45,45,'confirmed'),
  mkBooking('2026-04-13','kate','Kate','16:00','Ciara O\'Brien','Trim',30,35,'confirmed'),
  mkBooking('2026-04-13','kate','Kate','17:00','Emma Walsh','Cut & Blow Dry',60,55,'confirmed'),

  // TUESDAY Apr 14
  mkBooking('2026-04-14','sarah','Sarah','09:00','Sinead Brennan','Balayage',150,120,'confirmed'),
  mkBooking('2026-04-14','sarah','Sarah','11:30','Hannah Carroll','Root Colour',90,85,'confirmed'),
  mkBooking('2026-04-14','sarah','Sarah','14:00','Fiona McCarthy','Root Colour',90,85,'pending'),
  mkBooking('2026-04-14','sarah','Sarah','16:00','Niamh Kelly','Toner',45,45,'confirmed'),
  mkBooking('2026-04-14','emma','Emma','09:30','Aoife Murphy','Cut & Blow Dry',60,55,'confirmed'),
  mkBooking('2026-04-14','emma','Emma','10:30','Chloe Burke','Trim',30,35,'confirmed'),
  mkBooking('2026-04-14','emma','Emma','11:00','Lauren Quinn','Cut & Blow Dry',60,55,'confirmed'),
  mkBooking('2026-04-14','emma','Emma','13:00','Rachel Dunne','Cut & Blow Dry',60,55,'confirmed'),
  mkBooking('2026-04-14','emma','Emma','14:00','Aisling Doyle','Trim',30,35,'confirmed'),
  mkBooking('2026-04-14','emma','Emma','16:00','Maeve Fitzgerald','Cut & Blow Dry',60,55,'confirmed'),
  mkBooking('2026-04-14','kate','Kate','10:00','Orla Ryan','Keratin Treatment',120,180,'confirmed'),
  mkBooking('2026-04-14','kate','Kate','13:00','Siobhan Walsh','Toner',45,45,'confirmed'),
  mkBooking('2026-04-14','kate','Kate','14:00','Roisin Byrne','Root Colour',90,85,'confirmed'),
  mkBooking('2026-04-14','kate','Kate','16:00','Grainne O\'Sullivan','Trim',30,35,'confirmed'),

  // WEDNESDAY Apr 15
  mkBooking('2026-04-15','sarah','Sarah','09:00','Orla Ryan','Full Highlights',120,140,'confirmed'),
  mkBooking('2026-04-15','sarah','Sarah','11:00','Ciara O\'Brien','Balayage',150,120,'confirmed'),
  mkBooking('2026-04-15','sarah','Sarah','14:00','Siobhan Walsh','Full Highlights',120,140,'confirmed'),
  mkBooking('2026-04-15','sarah','Sarah','16:30','Aisling Doyle','Toner',45,45,'confirmed'),
  mkBooking('2026-04-15','emma','Emma','09:30','Maeve Fitzgerald','Cut & Blow Dry',60,55,'confirmed'),
  mkBooking('2026-04-15','emma','Emma','10:30','Roisin Byrne','Trim',30,35,'confirmed'),
  mkBooking('2026-04-15','emma','Emma','11:00','Hannah Carroll','Cut & Blow Dry',60,55,'confirmed'),
  mkBooking('2026-04-15','emma','Emma','13:00','Niamh Kelly','Cut & Blow Dry',60,55,'confirmed'),
  mkBooking('2026-04-15','emma','Emma','15:00','Lauren Quinn','Cut & Blow Dry',60,55,'confirmed'),
  mkBooking('2026-04-15','emma','Emma','16:00','Fiona McCarthy','Trim',30,35,'confirmed'),
  mkBooking('2026-04-15','kate','Kate','09:30','Orla Ryan','Keratin Treatment',120,180,'confirmed'),
  mkBooking('2026-04-15','kate','Kate','13:00','Aoife Murphy','Toner',45,45,'confirmed'),
  mkBooking('2026-04-15','kate','Kate','14:00','Chloe Burke','Root Colour',90,85,'confirmed'),
  mkBooking('2026-04-15','kate','Kate','16:00','Rachel Dunne','Toner',45,45,'confirmed'),

  // THURSDAY Apr 16
  mkBooking('2026-04-16','sarah','Sarah','09:00','Lauren Quinn','Balayage',150,120,'confirmed'),
  mkBooking('2026-04-16','sarah','Sarah','11:30','Roisin Byrne','Root Colour',90,85,'confirmed'),
  mkBooking('2026-04-16','sarah','Sarah','14:00','Grainne O\'Sullivan','Full Highlights',120,140,'confirmed'),
  mkBooking('2026-04-16','sarah','Sarah','16:00','Maeve Fitzgerald','Toner',45,45,'confirmed'),
  mkBooking('2026-04-16','emma','Emma','09:00','Sinead Brennan','Cut & Blow Dry',60,55,'confirmed'),
  mkBooking('2026-04-16','emma','Emma','10:00','Fiona McCarthy','Cut & Blow Dry',60,55,'confirmed'),
  mkBooking('2026-04-16','emma','Emma','11:00','Aoife Murphy','Trim',30,35,'confirmed'),
  mkBooking('2026-04-16','emma','Emma','13:00','Ciara O\'Brien','Cut & Blow Dry',60,55,'confirmed'),
  mkBooking('2026-04-16','emma','Emma','14:30','Aisling Doyle','Cut & Blow Dry',60,55,'confirmed'),
  mkBooking('2026-04-16','emma','Emma','16:00','Hannah Carroll','Trim',30,35,'confirmed'),
  mkBooking('2026-04-16','kate','Kate','10:00','Niamh Kelly','Keratin Treatment',120,180,'confirmed'),
  mkBooking('2026-04-16','kate','Kate','13:00','Siobhan Walsh','Root Colour',90,85,'confirmed'),
  mkBooking('2026-04-16','kate','Kate','15:00','Orla Ryan','Toner',45,45,'confirmed'),
  mkBooking('2026-04-16','kate','Kate','16:00','Chloe Burke','Toner',45,45,'confirmed'),

  // FRIDAY Apr 17
  mkBooking('2026-04-17','sarah','Sarah','09:00','Rachel Dunne','Balayage',150,120,'confirmed'),
  mkBooking('2026-04-17','sarah','Sarah','11:30','Niamh Kelly','Root Colour',90,85,'confirmed'),
  mkBooking('2026-04-17','sarah','Sarah','14:00','Aoife Murphy','Full Highlights',120,140,'confirmed'),
  mkBooking('2026-04-17','sarah','Sarah','16:30','Sinead Brennan','Toner',45,45,'confirmed'),
  mkBooking('2026-04-17','emma','Emma','09:00','Ciara O\'Brien','Cut & Blow Dry',60,55,'confirmed'),
  mkBooking('2026-04-17','emma','Emma','10:00','Grainne O\'Sullivan','Cut & Blow Dry',60,55,'confirmed'),
  mkBooking('2026-04-17','emma','Emma','11:00','Maeve Fitzgerald','Cut & Blow Dry',60,55,'confirmed'),
  mkBooking('2026-04-17','emma','Emma','13:00','Fiona McCarthy','Cut & Blow Dry',60,55,'confirmed'),
  mkBooking('2026-04-17','emma','Emma','15:00','Lauren Quinn','Trim',30,35,'pending'),
  mkBooking('2026-04-17','emma','Emma','16:00','Aisling Doyle','Cut & Blow Dry',60,55,'confirmed'),
  mkBooking('2026-04-17','kate','Kate','09:30','Siobhan Walsh','Keratin Treatment',120,180,'confirmed'),
  mkBooking('2026-04-17','kate','Kate','13:00','Orla Ryan','Root Colour',90,85,'confirmed'),
  mkBooking('2026-04-17','kate','Kate','14:30','Roisin Byrne','Toner',45,45,'confirmed'),
  mkBooking('2026-04-17','kate','Kate','16:00','Hannah Carroll','Toner',45,45,'confirmed'),

  // SATURDAY Apr 18
  mkBooking('2026-04-18','sarah','Sarah','09:00','Niamh Kelly','Balayage',150,120,'confirmed'),
  mkBooking('2026-04-18','sarah','Sarah','11:30','Lauren Quinn','Root Colour',90,85,'confirmed'),
  mkBooking('2026-04-18','sarah','Sarah','14:00','Aisling Doyle','Full Highlights',120,140,'confirmed'),
  mkBooking('2026-04-18','sarah','Sarah','16:00','Chloe Burke','Cut & Blow Dry',60,55,'confirmed'),
  mkBooking('2026-04-18','emma','Emma','09:00','Aoife Murphy','Cut & Blow Dry',60,55,'confirmed'),
  mkBooking('2026-04-18','emma','Emma','10:00','Rachel Dunne','Cut & Blow Dry',60,55,'confirmed'),
  mkBooking('2026-04-18','emma','Emma','11:00','Sinead Brennan','Cut & Blow Dry',60,55,'confirmed'),
  mkBooking('2026-04-18','emma','Emma','13:00','Grainne O\'Sullivan','Cut & Blow Dry',60,55,'confirmed'),
  mkBooking('2026-04-18','emma','Emma','14:00','Fiona McCarthy','Cut & Blow Dry',60,55,'confirmed'),
  mkBooking('2026-04-18','emma','Emma','15:00','Maeve Fitzgerald','Cut & Blow Dry',60,55,'confirmed'),
  mkBooking('2026-04-18','kate','Kate','09:00','Siobhan Walsh','Keratin Treatment',120,180,'confirmed'),
  mkBooking('2026-04-18','kate','Kate','11:00','Roisin Byrne','Root Colour',90,85,'confirmed'),
  mkBooking('2026-04-18','kate','Kate','13:00','Orla Ryan','Toner',45,45,'confirmed'),
  mkBooking('2026-04-18','kate','Kate','14:00','Hannah Carroll','Root Colour',90,85,'confirmed'),

  // SUNDAY Apr 19 — closed, no bookings
];

function StatusBadge({ status }) {
  const label = status === 'no_show' ? 'No Show' : status;
  return (
    <span className={`inline-flex items-center text-[10px] leading-none px-2.5 py-1 rounded-full border font-medium capitalize ${STATUS_STYLES[status] || STATUS_STYLES.pending}`}>
      {label}
    </span>
  );
}

function initials(name) {
  return (name || '').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

function getStaffColor(name) {
  return STAFF_COLORS[name] || '#71717a';
}

export default function CalendarPage() {
  const { addToast } = useToast();
  const [view, setView] = useState('week');
  const [ws, setWs] = useState(() => new Date(2026, 3, 13));
  const [bookings, setBookings] = useState(ALL_BOOKINGS);
  const [staffFilter, setStaffFilter] = useState('all');
  const [sel, setSel] = useState(null);
  const [selectedDay, setSelectedDay] = useState(null);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const iv = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(iv);
  }, []);

  const days = view === 'day'
    ? [selectedDay || new Date(2026, 3, 13)]
    : Array.from({ length: 7 }, (_, i) => { const d = new Date(ws); d.setDate(d.getDate() + i); return d; });

  const data = useMemo(() => {
    let from, to;
    if (view === 'month') {
      from = `${ws.getFullYear()}-${String(ws.getMonth() + 1).padStart(2, '0')}-01`;
      const me = new Date(ws.getFullYear(), ws.getMonth() + 1, 0);
      to = fd(me);
    } else if (view === 'day') {
      const d = selectedDay || new Date(2026, 3, 13);
      from = fd(d); to = fd(d);
    } else {
      from = fd(days[0]); to = fd(days[6]);
    }
    return bookings.filter(b => b.date >= from && b.date <= to);
  }, [ws, view, selectedDay, days, bookings]);

  const prev = () => {
    if (view === 'month') setWs(new Date(ws.getFullYear(), ws.getMonth() - 1, 1));
    else if (view === 'day') {
      const d = new Date(selectedDay || new Date(2026, 3, 13));
      d.setDate(d.getDate() - 1);
      setSelectedDay(d);
    } else {
      const d = new Date(ws);
      d.setDate(d.getDate() - 7);
      setWs(d);
    }
  };

  const next = () => {
    if (view === 'month') setWs(new Date(ws.getFullYear(), ws.getMonth() + 1, 1));
    else if (view === 'day') {
      const d = new Date(selectedDay || new Date(2026, 3, 13));
      d.setDate(d.getDate() + 1);
      setSelectedDay(d);
    } else {
      const d = new Date(ws);
      d.setDate(d.getDate() + 7);
      setWs(d);
    }
  };

  const goToday = () => {
    const d = new Date();
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    setWs(new Date(d.getFullYear(), d.getMonth(), diff));
    setSelectedDay(new Date());
  };

  const update = (id, status) => {
    setBookings(prev => prev.map(b => b.id === id ? { ...b, status } : b));
    addToast(`Booking ${status}`);
    setSel(null);
  };

  const filteredStaff = staffFilter === 'all' ? STAFF : STAFF.filter(s => String(s.id) === String(staffFilter));
  const SLOT_H = 48;
  const hours = Array.from({ length: 24 }, (_, i) => 8 * 60 + i * 30);

  const dateLabel = view === 'month'
    ? ws.toLocaleDateString('en-IE', { month: 'long', year: 'numeric' })
    : view === 'day'
      ? (selectedDay || new Date(2026, 3, 13)).toLocaleDateString('en-IE', { weekday: 'long', day: 'numeric', month: 'long' })
      : `${days[0].toLocaleDateString('en-IE', { month: 'short', day: 'numeric' })} — ${days[6].toLocaleDateString('en-IE', { month: 'short', day: 'numeric', year: 'numeric' })}`;

  const nowMins = now.getHours() * 60 + now.getMinutes();
  const gridStart = 8 * 60;
  const gridEnd = 20 * 60;
  const showNowLine = fd(now) === fd(selectedDay || new Date()) || (view === 'week' && days.some(d => fd(d) === fd(now)));
  const nowOffset = ((nowMins - gridStart) / 30) * SLOT_H;
  const nowInRange = nowMins >= gridStart && nowMins <= gridEnd;

  const colCount = view === 'day' ? filteredStaff.length : days.length;
  const gridCols = `60px repeat(${colCount}, 1fr)`;

  const canAct = sel && sel.status !== 'cancelled' && sel.status !== 'no_show' && sel.status !== 'completed';

  return (
    <div className="animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <button
              onClick={prev}
              className="w-8 h-8 flex items-center justify-center text-[#71717a] hover:text-white hover:bg-white/[0.06] rounded-lg transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={goToday}
              className="h-8 px-3 text-xs text-white font-medium border border-white/[0.06] rounded-lg hover:bg-white/[0.06] hover:border-white/[0.1] btn-press transition-colors"
            >
              Today
            </button>
            <button
              onClick={next}
              className="w-8 h-8 flex items-center justify-center text-[#71717a] hover:text-white hover:bg-white/[0.06] rounded-lg transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>
          <h2 className="text-white text-sm font-medium">{dateLabel}</h2>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex bg-[#111113] border border-white/[0.06] rounded-lg p-0.5">
            {['day', 'week', 'month'].map(v => (
              <button
                key={v}
                onClick={() => { setView(v); if (v === 'day' && !selectedDay) setSelectedDay(new Date(2026, 3, 13)); }}
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-all ${
                  view === v
                    ? 'bg-white/[0.08] text-white'
                    : 'text-[#71717a] hover:text-[#a1a1aa]'
                }`}
              >
                {v.charAt(0).toUpperCase() + v.slice(1)}
              </button>
            ))}
          </div>

          <select
            value={staffFilter}
            onChange={e => setStaffFilter(e.target.value)}
            className="h-8 bg-[#111113] border border-white/[0.06] rounded-lg px-3 text-white text-xs focus:outline-none focus:border-white/[0.1] transition-colors appearance-none cursor-pointer"
          >
            <option value="all">All Staff</option>
            {STAFF.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
      </div>

      {/* Calendar Body */}
      {view === 'month' ? (
        <MonthView ws={ws} data={data} onDayClick={d => { setSelectedDay(d); setView('day'); }} />
      ) : (
        <div className="bg-[#111113] border border-white/[0.06] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <div className="min-w-[700px]">
              {/* Column Headers */}
              <div className="grid border-b border-white/[0.06]" style={{ gridTemplateColumns: gridCols }}>
                <div className="p-3" />
                {view === 'day' ? (
                  filteredStaff.map(s => {
                    const color = getStaffColor(s.name);
                    return (
                      <div key={s.id} className="p-3 text-center border-l border-white/[0.06]">
                        <div className="flex items-center justify-center gap-2">
                          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
                          <span className="text-white text-xs font-medium">{s.name}</span>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  days.map((d, i) => {
                    const isToday = fd(d) === fd(new Date());
                    const isSun = d.getDay() === 0;
                    return (
                      <div
                        key={i}
                        onClick={() => { setSelectedDay(d); setView('day'); }}
                        className={`p-3 text-center border-l border-white/[0.06] cursor-pointer hover:bg-white/[0.02] transition-colors ${isSun ? 'opacity-20' : ''}`}
                      >
                        <p className="text-[#52525b] text-[10px] uppercase tracking-wider">{d.toLocaleDateString('en-IE', { weekday: 'short' })}</p>
                        <p className={`text-sm font-medium mt-0.5 ${
                          isToday ? 'text-white bg-white/[0.1] w-7 h-7 rounded-full flex items-center justify-center mx-auto' : 'text-[#a1a1aa]'
                        }`}>{d.getDate()}</p>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Time Grid */}
              <div className="relative">
                {hours.map((mins, i) => (
                  <div
                    key={i}
                    className="grid"
                    style={{ gridTemplateColumns: gridCols, height: SLOT_H }}
                  >
                    <div className="px-2 flex items-start pt-0">
                      {mins % 60 === 0 && (
                        <span className="text-[#52525b] text-[10px] font-mono leading-none -translate-y-1.5">
                          {String(Math.floor(mins / 60)).padStart(2, '0')}:00
                        </span>
                      )}
                    </div>
                    {view === 'day' ? (
                      filteredStaff.map((s, si) => (
                        <div key={si} className="border-t border-l border-white/[0.06] relative">
                          {data
                            .filter(b => b.date === fd(selectedDay || new Date(2026, 3, 13)) && b.staff_id === s.id)
                            .filter(b => {
                              const [h, m] = b.start_time.split(':').map(Number);
                              return h * 60 + m === mins;
                            })
                            .map(b => {
                              const dur = b.service_duration || 60;
                              const h = (dur / 30) * SLOT_H;
                              const color = getStaffColor(b.staff_name);
                              return (
                                <div
                                  key={b.id}
                                  onClick={() => setSel(b)}
                                  className="absolute left-1 right-1 rounded-md overflow-hidden z-10 cursor-pointer hover:brightness-110 transition-all"
                                  style={{
                                    height: h - 4,
                                    backgroundColor: `${color}1a`,
                                    borderLeft: `3px solid ${color}`,
                                  }}
                                >
                                  <div className="px-2 py-1.5">
                                    <p className="text-white font-mono text-[11px]">{b.start_time}</p>
                                    <p className="text-white text-[12px] font-medium truncate">{b.customer_name}</p>
                                    <p className="text-[#a1a1aa] text-[11px] truncate">{b.service_name}</p>
                                  </div>
                                </div>
                              );
                            })}
                        </div>
                      ))
                    ) : (
                      days.map((day, di) => {
                        const isSun = day.getDay() === 0;
                        return (
                          <div key={di} className={`border-t border-l border-white/[0.06] relative ${isSun ? 'opacity-20' : ''}`}>
                            {data
                              .filter(b => b.date === fd(day) && (staffFilter === 'all' || String(b.staff_id) === String(staffFilter)))
                              .filter(b => {
                                const [h, m] = b.start_time.split(':').map(Number);
                                return h * 60 + m === mins;
                              })
                              .map(b => {
                                const dur = b.service_duration || 60;
                                const h = (dur / 30) * SLOT_H;
                                const color = getStaffColor(b.staff_name);
                                return (
                                  <div
                                    key={b.id}
                                    onClick={() => setSel(b)}
                                    className="absolute left-0.5 right-0.5 rounded-md overflow-hidden z-10 cursor-pointer hover:brightness-110 transition-all"
                                    style={{
                                      height: h - 2,
                                      backgroundColor: `${color}1a`,
                                      borderLeft: `3px solid ${color}`,
                                    }}
                                  >
                                    <div className="px-1.5 py-1">
                                      <p className="text-white font-mono text-[11px]">{b.start_time}</p>
                                      <p className="text-white text-[12px] font-medium truncate">{b.customer_name}</p>
                                      <p className="text-[#a1a1aa] text-[11px] truncate">{b.service_name}</p>
                                    </div>
                                  </div>
                                );
                              })}
                          </div>
                        );
                      })
                    )}
                  </div>
                ))}

                {/* Current Time Indicator */}
                {showNowLine && nowInRange && (
                  <div
                    className="absolute left-0 right-0 z-20 pointer-events-none"
                    style={{ top: nowOffset }}
                  >
                    {view === 'day' ? (
                      <div className="flex items-center ml-[60px]">
                        <div className="w-2.5 h-2.5 rounded-full bg-white/40 -ml-1.5 flex-shrink-0" />
                        <div className="flex-1 h-px bg-white/10" />
                      </div>
                    ) : (
                      <NowLine days={days} now={now} />
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Booking Detail Panel */}
      {sel && (
        <>
          <div
            className="fixed inset-0 bg-black/40 z-30 lg:hidden"
            onClick={() => setSel(null)}
          />
          <div className="fixed inset-0 z-40 flex justify-end" onClick={() => setSel(null)}>
            <div className="panel-overlay absolute inset-0" />
            <div
              className="relative w-full max-w-[400px] bg-[#111113] border-l border-white/[0.06] h-full overflow-auto animate-slide-in-right flex flex-col"
              onClick={e => e.stopPropagation()}
            >
              {/* Panel Header */}
              <div className="sticky top-0 bg-[#111113]/95 backdrop-blur-sm border-b border-white/[0.06] px-6 h-14 flex items-center justify-between z-10 flex-shrink-0">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[#52525b] text-xs">{sel.reference}</span>
                  <StatusBadge status={sel.status} />
                </div>
                <button
                  onClick={() => setSel(null)}
                  className="text-[#52525b] hover:text-white transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex-1 overflow-auto p-6 space-y-6">
                {/* Client Info */}
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-full bg-white/[0.06] flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-sm font-medium">{initials(sel.customer_name)}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-white font-medium text-base truncate">{sel.customer_name}</p>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="bg-[#1a1a1e] border border-white/[0.06] rounded-xl p-5 space-y-3.5">
                  {[
                    { label: 'Service', value: sel.service_name },
                    { label: 'Duration', value: `${sel.service_duration} min`, mono: true },
                    { label: 'Price', value: `€${sel.service_price}`, mono: true },
                    { label: 'Staff', value: sel.staff_name, staff: true },
                    { label: 'Date', value: sel.date, mono: true },
                    { label: 'Time', value: sel.start_time, mono: true },
                    { label: 'Reference', value: sel.reference, mono: true },
                  ].map(row => (
                    <div key={row.label} className="flex items-center justify-between text-sm">
                      <span className="text-[#52525b]">{row.label}</span>
                      <span className={`text-white ${row.mono ? 'font-mono' : ''} ${row.staff ? 'inline-flex items-center gap-1.5' : ''}`}>
                        {row.staff && (
                          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: getStaffColor(row.value) }} />
                        )}
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Action Buttons */}
                {canAct && (
                  <div className="space-y-2 pt-2">
                    <div className="flex gap-2">
                      {sel.status === 'pending' && (
                        <button
                          onClick={() => update(sel.id, 'confirmed')}
                          className="flex-1 bg-white text-[#09090b] h-10 rounded-lg text-xs font-semibold hover:bg-white/90 flex items-center justify-center gap-1.5 btn-press transition-colors"
                        >
                          <Check size={14} />
                          Confirm
                        </button>
                      )}
                      {(sel.status === 'confirmed' || sel.status === 'pending') && (
                        <button
                          onClick={() => update(sel.id, 'completed')}
                          className="flex-1 bg-zinc-500/10 text-zinc-400 h-10 rounded-lg text-xs font-medium border border-zinc-500/20 hover:bg-zinc-500/15 flex items-center justify-center gap-1.5 btn-press transition-colors"
                        >
                          <Check size={14} />
                          Complete
                        </button>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => update(sel.id, 'cancelled')}
                        className="flex-1 h-10 rounded-lg text-xs font-medium text-red-400 border border-red-500/20 hover:bg-red-500/10 flex items-center justify-center gap-1.5 btn-press transition-colors"
                      >
                        <X size={14} />
                        Cancel Booking
                      </button>
                      <button
                        onClick={() => update(sel.id, 'no_show')}
                        className="h-10 px-4 rounded-lg text-xs font-medium text-zinc-500 border border-zinc-600/20 hover:bg-zinc-700/20 flex items-center justify-center gap-1.5 btn-press transition-colors"
                      >
                        <Ban size={14} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function NowLine({ days, now }) {
  const todayIdx = days.findIndex(d => fd(d) === fd(now));
  if (todayIdx === -1) return null;

  const colWidth = 100 / days.length;

  return (
    <div className="flex items-center" style={{ marginLeft: 60 }}>
      <div style={{ width: `${(todayIdx / days.length) * 100}%` }} />
      <div className="flex items-center flex-1" style={{ maxWidth: `${colWidth}%` }}>
        <div className="w-2.5 h-2.5 rounded-full bg-white/40 -ml-1.5 flex-shrink-0" />
        <div className="flex-1 h-px bg-white/10" />
      </div>
    </div>
  );
}

function MonthView({ ws, data, onDayClick }) {
  const year = ws.getFullYear();
  const month = ws.getMonth();
  const firstDow = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startPad = firstDow === 0 ? 6 : firstDow - 1;
  const today = fd(new Date());

  const countByDate = {};
  data.forEach(b => {
    if (b.status !== 'cancelled') countByDate[b.date] = (countByDate[b.date] || 0) + 1;
  });
  const maxCount = Math.max(...Object.values(countByDate), 1);

  const cells = [];
  for (let i = 0; i < startPad; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <div className="bg-[#111113] border border-white/[0.06] rounded-xl overflow-hidden animate-fade-in-up">
      <div className="grid grid-cols-7 border-b border-white/[0.06]">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
          <div key={d} className="p-3 text-center text-[#52525b] text-[10px] uppercase tracking-wider font-medium">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {cells.map((d, i) => {
          if (d === null) return <div key={i} className="h-24 border-b border-r border-white/[0.06]" />;

          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
          const count = countByDate[dateStr] || 0;
          const isToday = dateStr === today;
          const isSun = new Date(year, month, d).getDay() === 0;
          const intensity = count > 0 ? Math.max(0.06, count / maxCount) : 0;

          return (
            <div
              key={i}
              onClick={() => onDayClick(new Date(year, month, d))}
              className={`h-24 border-b border-r border-white/[0.06] p-2.5 cursor-pointer hover:bg-white/[0.03] transition-colors relative ${isSun ? 'opacity-20' : ''}`}
            >
              <span className={`text-xs font-medium inline-flex items-center justify-center ${
                isToday
                  ? 'w-6 h-6 rounded-full bg-white text-[#09090b]'
                  : 'text-[#a1a1aa]'
              }`}>
                {d}
              </span>
              {count > 0 && (
                <>
                  <div
                    className="absolute inset-0 pointer-events-none rounded-none"
                    style={{ background: `rgba(255,255,255,${intensity * 0.08})` }}
                  />
                  <div className="mt-2 flex items-center gap-1.5 relative">
                    <span className="w-5 h-5 rounded-md bg-white/[0.08] flex items-center justify-center text-white text-[10px] font-mono font-bold">
                      {count}
                    </span>
                    <span className="text-[#52525b] text-[9px]">
                      {count === 1 ? 'booking' : 'bookings'}
                    </span>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
