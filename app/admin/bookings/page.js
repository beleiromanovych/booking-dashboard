'use client';
import { useState, useEffect, useMemo, useRef } from 'react';
import { useToast } from '@/app/admin/layout';
import {
  Search, X, Check, Ban, CalendarCheck, Clock, RefreshCw,
  Calendar, Plus, ChevronDown, ChevronRight, FileText,
  Phone, Mail, AlertCircle, User
} from 'lucide-react';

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

const BOOKINGS = [
  { id: 'b1', date: '2026-04-08', start_time: '10:00', customer_name: 'Aoife Murphy', customer_email: 'aoife.murphy@gmail.com', customer_phone: '087 234 5678', service_name: 'Balayage', service_duration: 150, service_price: 120, staff_name: 'Sarah', status: 'completed', reference: 'STR-K8M2P', notes: '' },
  { id: 'b2', date: '2026-04-08', start_time: '14:00', customer_name: "Ciara O'Brien", customer_email: 'ciara.obrien@hotmail.com', customer_phone: '086 345 6789', service_name: 'Cut & Blow Dry', service_duration: 60, service_price: 55, staff_name: 'Emma', status: 'completed', reference: 'STR-A3B7C', notes: '' },
  { id: 'b3', date: '2026-04-07', start_time: '09:30', customer_name: 'Niamh Kelly', customer_email: 'niamh.kelly@gmail.com', customer_phone: '085 456 7890', service_name: 'Full Highlights', service_duration: 120, service_price: 140, staff_name: 'Sarah', status: 'completed', reference: 'STR-D5E8F', notes: '' },
  { id: 'b4', date: '2026-04-07', start_time: '11:30', customer_name: 'Siobhan Walsh', customer_email: 'siobhan.walsh@gmail.com', customer_phone: '087 567 8901', service_name: 'Root Colour', service_duration: 90, service_price: 85, staff_name: 'Sarah', status: 'completed', reference: 'STR-G1H4J', notes: '' },
  { id: 'b5', date: '2026-04-07', start_time: '10:00', customer_name: 'Roisin Byrne', customer_email: 'roisin.byrne@gmail.com', customer_phone: '085 789 0123', service_name: 'Keratin Treatment', service_duration: 120, service_price: 180, staff_name: 'Kate', status: 'completed', reference: 'STR-K6L9M', notes: '' },
  { id: 'b6', date: '2026-04-06', start_time: '11:00', customer_name: "Grainne O'Sullivan", customer_email: 'grainne.os@gmail.com', customer_phone: '087 890 1234', service_name: 'Trim', service_duration: 30, service_price: 35, staff_name: 'Emma', status: 'completed', reference: 'STR-N2P5R', notes: '' },
  { id: 'b7', date: '2026-04-06', start_time: '10:00', customer_name: 'Aisling Doyle', customer_email: 'aisling.doyle@hotmail.com', customer_phone: '086 901 2345', service_name: 'Balayage', service_duration: 150, service_price: 120, staff_name: 'Sarah', status: 'completed', reference: 'STR-S7T1U', notes: '' },
  { id: 'b8', date: '2026-04-05', start_time: '13:00', customer_name: 'Maeve Fitzgerald', customer_email: 'maeve.fitz@gmail.com', customer_phone: '085 012 3456', service_name: 'Cut & Blow Dry', service_duration: 60, service_price: 55, staff_name: 'Emma', status: 'completed', reference: 'STR-V3W6X', notes: '' },
  { id: 'b9', date: '2026-04-05', start_time: '15:00', customer_name: 'Orla Ryan', customer_email: 'orla.ryan@gmail.com', customer_phone: '087 123 4567', service_name: 'Toner', service_duration: 45, service_price: 45, staff_name: 'Kate', status: 'completed', reference: 'STR-Y8Z2A', notes: '' },
  { id: 'b10', date: '2026-04-04', start_time: '11:00', customer_name: 'Chloe Burke', customer_email: 'chloe.burke@outlook.com', customer_phone: '086 234 5678', service_name: 'Full Highlights', service_duration: 120, service_price: 140, staff_name: 'Sarah', status: 'no_show', reference: 'STR-B4C7D', notes: '' },
  { id: 'b11', date: '2026-04-04', start_time: '14:30', customer_name: 'Lauren Quinn', customer_email: 'lauren.quinn@gmail.com', customer_phone: '087 456 7890', service_name: 'Root Colour', service_duration: 90, service_price: 85, staff_name: 'Sarah', status: 'completed', reference: 'STR-E9F1G', notes: '' },
  { id: 'b12', date: '2026-04-13', start_time: '09:00', customer_name: 'Aoife Murphy', customer_email: 'aoife.murphy@gmail.com', customer_phone: '087 234 5678', service_name: 'Balayage', service_duration: 150, service_price: 120, staff_name: 'Sarah', status: 'confirmed', reference: 'STR-K8M2P', notes: '' },
  { id: 'b13', date: '2026-04-13', start_time: '09:00', customer_name: 'Roisin Byrne', customer_email: 'roisin.byrne@gmail.com', customer_phone: '085 789 0123', service_name: 'Cut & Blow Dry', service_duration: 60, service_price: 55, staff_name: 'Emma', status: 'confirmed', reference: 'STR-F1H3J', notes: '' },
  { id: 'b14', date: '2026-04-13', start_time: '09:30', customer_name: 'Lauren Quinn', customer_email: 'lauren.quinn@gmail.com', customer_phone: '087 456 7890', service_name: 'Keratin Treatment', service_duration: 120, service_price: 180, staff_name: 'Kate', status: 'confirmed', reference: 'STR-P7R9T', notes: '' },
  { id: 'b15', date: '2026-04-13', start_time: '10:00', customer_name: "Grainne O'Sullivan", customer_email: 'grainne.os@gmail.com', customer_phone: '087 890 1234', service_name: 'Trim', service_duration: 30, service_price: 35, staff_name: 'Emma', status: 'confirmed', reference: 'STR-G4K7M', notes: '' },
  { id: 'b16', date: '2026-04-13', start_time: '10:30', customer_name: 'Aisling Doyle', customer_email: 'aisling.doyle@hotmail.com', customer_phone: '086 901 2345', service_name: 'Cut & Blow Dry', service_duration: 60, service_price: 55, staff_name: 'Emma', status: 'confirmed', reference: 'STR-N6P8R', notes: '' },
  { id: 'b17', date: '2026-04-13', start_time: '11:30', customer_name: "Ciara O'Brien", customer_email: 'ciara.obrien@hotmail.com', customer_phone: '086 345 6789', service_name: 'Root Colour', service_duration: 90, service_price: 85, staff_name: 'Sarah', status: 'confirmed', reference: 'STR-L3N7Q', notes: '' },
  { id: 'b18', date: '2026-04-13', start_time: '11:30', customer_name: 'Rachel Dunne', customer_email: 'rachel.dunne@gmail.com', customer_phone: '085 678 9012', service_name: 'Toner', service_duration: 45, service_price: 45, staff_name: 'Kate', status: 'pending', reference: 'STR-V1X3Z', notes: '' },
  { id: 'b19', date: '2026-04-13', start_time: '13:00', customer_name: 'Maeve Fitzgerald', customer_email: 'maeve.fitz@gmail.com', customer_phone: '085 012 3456', service_name: 'Keratin Treatment', service_duration: 120, service_price: 180, staff_name: 'Emma', status: 'confirmed', reference: 'STR-S1U3W', notes: '' },
  { id: 'b20', date: '2026-04-13', start_time: '14:30', customer_name: 'Niamh Kelly', customer_email: 'niamh.kelly@gmail.com', customer_phone: '085 456 7890', service_name: 'Full Highlights', service_duration: 120, service_price: 140, staff_name: 'Sarah', status: 'confirmed', reference: 'STR-R9T4W', notes: '' },
  { id: 'b21', date: '2026-04-12', start_time: '14:00', customer_name: 'Maeve Fitzgerald', customer_email: 'maeve.fitz@gmail.com', customer_phone: '085 012 3456', service_name: 'Cut & Blow Dry', service_duration: 60, service_price: 55, staff_name: 'Emma', status: 'cancelled', reference: 'STR-Q2R5S', notes: '' },
  { id: 'b22', date: '2026-04-14', start_time: '10:00', customer_name: 'Sinead Brennan', customer_email: 'sinead.brennan@gmail.com', customer_phone: '086 012 3456', service_name: 'Cut & Blow Dry', service_duration: 60, service_price: 55, staff_name: 'Emma', status: 'confirmed', reference: 'STR-T4U7V', notes: '' },
  { id: 'b23', date: '2026-04-14', start_time: '11:00', customer_name: 'Hannah Carroll', customer_email: 'hannah.carroll@gmail.com', customer_phone: '087 012 3456', service_name: 'Balayage', service_duration: 150, service_price: 120, staff_name: 'Sarah', status: 'confirmed', reference: 'STR-W8X1Y', notes: '' },
  { id: 'b24', date: '2026-04-14', start_time: '14:00', customer_name: 'Fiona McCarthy', customer_email: 'fiona.mccarthy@gmail.com', customer_phone: '085 345 6789', service_name: 'Root Colour', service_duration: 90, service_price: 85, staff_name: 'Sarah', status: 'pending', reference: 'STR-Z3A6B', notes: '' },
  { id: 'b25', date: '2026-04-15', start_time: '09:30', customer_name: 'Orla Ryan', customer_email: 'orla.ryan@gmail.com', customer_phone: '087 123 4567', service_name: 'Keratin Treatment', service_duration: 120, service_price: 180, staff_name: 'Kate', status: 'confirmed', reference: 'STR-C7D9E', notes: '' },
  { id: 'b26', date: '2026-04-15', start_time: '10:00', customer_name: 'Siobhan Walsh', customer_email: 'siobhan.walsh@gmail.com', customer_phone: '087 567 8901', service_name: 'Full Highlights', service_duration: 120, service_price: 140, staff_name: 'Sarah', status: 'confirmed', reference: 'STR-F2G4H', notes: '' },
  { id: 'b27', date: '2026-04-16', start_time: '11:00', customer_name: 'Aoife Murphy', customer_email: 'aoife.murphy@gmail.com', customer_phone: '087 234 5678', service_name: 'Toner', service_duration: 45, service_price: 45, staff_name: 'Kate', status: 'confirmed', reference: 'STR-J5K8L', notes: '' },
  { id: 'b28', date: '2026-04-16', start_time: '14:30', customer_name: "Ciara O'Brien", customer_email: 'ciara.obrien@hotmail.com', customer_phone: '086 345 6789', service_name: 'Cut & Blow Dry', service_duration: 60, service_price: 55, staff_name: 'Emma', status: 'confirmed', reference: 'STR-M1N3P', notes: '' },
  { id: 'b29', date: '2026-04-17', start_time: '10:00', customer_name: 'Rachel Dunne', customer_email: 'rachel.dunne@gmail.com', customer_phone: '085 678 9012', service_name: 'Balayage', service_duration: 150, service_price: 120, staff_name: 'Sarah', status: 'confirmed', reference: 'STR-R6S8T', notes: '' },
  { id: 'b30', date: '2026-04-17', start_time: '15:00', customer_name: 'Lauren Quinn', customer_email: 'lauren.quinn@gmail.com', customer_phone: '087 456 7890', service_name: 'Trim', service_duration: 30, service_price: 35, staff_name: 'Emma', status: 'pending', reference: 'STR-U2V4W', notes: '' },
];

function StatusBadge({ status }) {
  const label = status === 'no_show' ? 'No Show' : status;
  return (
    <span className={`inline-flex items-center text-[10px] leading-none px-2.5 py-1 rounded-full border font-medium capitalize ${STATUS_STYLES[status] || STATUS_STYLES.pending}`}>
      {label}
    </span>
  );
}

function fd(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function initials(name) {
  return (name || '').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

export default function Bookings() {
  const { addToast } = useToast();
  const [bookings, setBookings] = useState(BOOKINGS);
  const [search, setSearch] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [staffFilter, setStaffFilter] = useState('');
  const [dateRange, setDateRange] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState('');
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('');
  const [staffDropdownOpen, setStaffDropdownOpen] = useState(false);
  const searchRef = useRef(null);
  const staffDropdownRef = useRef(null);

  let quickBookFn = null;
  try {
    const { useQuickBook } = require('@/app/admin/layout');
    const qb = useQuickBook();
    quickBookFn = qb?.openQuickBook;
  } catch {}

  useEffect(() => {
    function onClickOutside(e) {
      if (staffDropdownRef.current && !staffDropdownRef.current.contains(e.target)) {
        setStaffDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const filtered = useMemo(() => {
    let result = bookings;

    if (statusFilter !== 'all') {
      result = result.filter(b => b.status === statusFilter);
    }

    if (staffFilter) {
      const staffObj = STAFF.find(s => s.id === staffFilter);
      if (staffObj) result = result.filter(b => b.staff_name === staffObj.name);
    }

    if (dateFrom) {
      result = result.filter(b => b.date >= dateFrom);
    }
    if (dateTo) {
      result = result.filter(b => b.date <= dateTo);
    }

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(b =>
        b.customer_name.toLowerCase().includes(q) ||
        b.customer_email.toLowerCase().includes(q) ||
        b.service_name.toLowerCase().includes(q) ||
        b.reference.toLowerCase().includes(q) ||
        b.staff_name.toLowerCase().includes(q)
      );
    }

    return result.slice().sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return b.start_time.localeCompare(a.start_time);
    });
  }, [bookings, statusFilter, staffFilter, dateFrom, dateTo, search]);

  const computeDateFilters = (range) => {
    if (range === 'today') {
      const t = fd(new Date());
      return { from: t, to: t };
    }
    if (range === 'this_week') {
      const now = new Date();
      const day = now.getDay();
      const start = new Date(now);
      start.setDate(start.getDate() - (day === 0 ? 6 : day - 1));
      const end = new Date(start);
      end.setDate(end.getDate() + 6);
      return { from: fd(start), to: fd(end) };
    }
    return { from: '', to: '' };
  };

  const handleDateRange = (range) => {
    setDateRange(range);
    const { from, to } = computeDateFilters(range);
    setDateFrom(from);
    setDateTo(to);
  };

  const handleStatusFilter = (status) => {
    setStatusFilter(status);
  };

  const update = (id, newStatus) => {
    setBookings(prev => prev.map(b => b.id === id ? { ...b, status: newStatus } : b));
    if (selected?.id === id) setSelected(p => p ? { ...p, status: newStatus } : null);
    addToast(`Booking ${newStatus}`);
  };

  const saveNotes = () => {
    if (!selected) return;
    setBookings(prev => prev.map(b => b.id === selected.id ? { ...b, notes } : b));
    setSelected(p => p ? { ...p, notes } : null);
    addToast('Notes saved');
  };

  const doReschedule = () => {
    if (!selected || !rescheduleDate || !rescheduleTime) return;
    setBookings(prev => prev.map(b => b.id === selected.id ? { ...b, date: rescheduleDate, start_time: rescheduleTime } : b));
    setSelected(p => p ? { ...p, date: rescheduleDate, start_time: rescheduleTime } : null);
    setRescheduleOpen(false);
    addToast('Booking rescheduled');
  };

  const openDetail = (booking) => {
    setSelected(booking);
    setNotes(booking.notes || '');
    setRescheduleOpen(false);
  };

  const datePills = [
    { label: 'All', value: 'all' },
    { label: 'Today', value: 'today' },
    { label: 'This Week', value: 'this_week' },
  ];

  const statusPills = [
    { label: 'Pending', value: 'pending' },
    { label: 'Confirmed', value: 'confirmed' },
    { label: 'Cancelled', value: 'cancelled' },
  ];

  const activePill = (type, value) => {
    if (type === 'date') return dateRange === value;
    if (type === 'status') return statusFilter === value;
    return false;
  };

  const pillClass = (active) =>
    active
      ? 'bg-white/[0.06] text-white border border-white/[0.1]'
      : 'text-[#71717a] border border-white/[0.06] hover:border-white/[0.1] hover:text-[#a1a1aa]';

  const timeSlots = Array.from({ length: 21 }, (_, i) => {
    const h = 9 + Math.floor(i / 2);
    const m = i % 2 === 0 ? '00' : '30';
    return `${String(h).padStart(2, '0')}:${m}`;
  });

  const canAct = selected && selected.status !== 'cancelled' && selected.status !== 'no_show' && selected.status !== 'completed';

  return (
    <div className="flex gap-0 animate-fade-in-up">
      <div className={`flex-1 min-w-0 transition-all duration-300 ${selected ? 'lg:mr-[400px]' : ''}`}>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-medium text-white">Bookings</h1>
            <span className="text-[#52525b] text-sm font-mono">{filtered.length}</span>
          </div>
          <button
            onClick={() => quickBookFn ? quickBookFn() : null}
            className="bg-white text-[#09090b] h-9 px-4 rounded-lg text-sm font-semibold hover:bg-white/90 flex items-center gap-2 btn-press transition-colors"
          >
            <Plus size={15} strokeWidth={2.5} />
            Add Booking
          </button>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-2 mb-5">
          {datePills.map(p => (
            <button
              key={p.value}
              onClick={() => { handleDateRange(p.value); if (p.value !== 'all' && statusFilter !== 'all') setStatusFilter('all'); }}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors btn-press ${pillClass(activePill('date', p.value))}`}
            >
              {p.label}
            </button>
          ))}

          <div className="w-px h-5 bg-white/[0.06] mx-1" />

          {statusPills.map(p => (
            <button
              key={p.value}
              onClick={() => { handleStatusFilter(p.value === statusFilter ? 'all' : p.value); if (dateRange !== 'all') { setDateRange('all'); setDateFrom(''); setDateTo(''); } }}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors btn-press ${pillClass(activePill('status', p.value))}`}
            >
              {p.label}
            </button>
          ))}

          <div className="w-px h-5 bg-white/[0.06] mx-1" />

          {/* Staff Dropdown */}
          <div ref={staffDropdownRef} className="relative">
            <button
              onClick={() => setStaffDropdownOpen(!staffDropdownOpen)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors btn-press flex items-center gap-1.5 ${staffFilter ? 'bg-white/[0.06] text-white border border-white/[0.1]' : 'text-[#71717a] border border-white/[0.06] hover:border-white/[0.1] hover:text-[#a1a1aa]'}`}
            >
              {staffFilter ? STAFF.find(s => s.id === staffFilter)?.name || 'Staff' : 'Staff'}
              <ChevronDown size={12} />
            </button>
            {staffDropdownOpen && (
              <div className="absolute top-full mt-1.5 left-0 bg-[#1a1a1e] border border-white/[0.06] rounded-lg shadow-xl z-20 min-w-[160px] py-1 animate-scale-in">
                <button
                  onClick={() => { setStaffFilter(''); setStaffDropdownOpen(false); }}
                  className={`w-full text-left px-3 py-2 text-xs transition-colors ${!staffFilter ? 'text-white bg-white/[0.06]' : 'text-[#a1a1aa] hover:bg-white/[0.03] hover:text-white'}`}
                >
                  All Staff
                </button>
                {STAFF.map(s => (
                  <button
                    key={s.id}
                    onClick={() => { setStaffFilter(s.id); setStaffDropdownOpen(false); }}
                    className={`w-full text-left px-3 py-2 text-xs transition-colors flex items-center gap-2 ${staffFilter === s.id ? 'text-white bg-white/[0.06]' : 'text-[#a1a1aa] hover:bg-white/[0.03] hover:text-white'}`}
                  >
                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: STAFF_COLORS[s.name] || '#71717a' }} />
                    {s.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex-1" />

          {/* Search */}
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#52525b]" />
            <input
              ref={searchRef}
              value={search}
              onChange={e => setSearch(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              placeholder="Search bookings..."
              className={`bg-[#111113] border border-white/[0.06] rounded-lg pl-9 pr-3 py-1.5 text-white text-xs placeholder:text-[#52525b] focus:outline-none focus:border-white/[0.1] transition-all ${searchFocused ? 'w-64' : 'w-48'}`}
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#52525b] hover:text-[#a1a1aa] transition-colors">
                <X size={12} />
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="bg-[#111113] border border-white/[0.06] rounded-xl overflow-hidden">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center py-20 animate-fade-in-up">
              <div className="w-14 h-14 rounded-full bg-[#1a1a1e] flex items-center justify-center mb-4">
                <CalendarCheck size={24} className="text-[#52525b]" />
              </div>
              <p className="text-[#a1a1aa] text-sm font-medium">No bookings found</p>
              <p className="text-[#52525b] text-xs mt-1.5">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/[0.06] h-10">
                    {['Time', 'Client', 'Service', 'Staff', 'Duration', 'Price', 'Status', ''].map(h => (
                      <th key={h} className="text-left text-[#52525b] text-[10px] font-medium tracking-[0.05em] uppercase px-5">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((b, idx) => (
                    <tr
                      key={b.id}
                      onClick={() => openDetail(b)}
                      className={`h-[52px] border-b border-white/[0.06] last:border-0 hover:bg-white/[0.02] cursor-pointer transition-colors ${b.status === 'cancelled' ? 'opacity-50' : ''} ${selected?.id === b.id ? 'bg-white/[0.02]' : ''} animate-fade-in-up`}
                      style={{ animationDelay: `${idx * 20}ms` }}
                    >
                      <td className="px-5">
                        <p className="text-white font-mono text-sm font-bold">{b.start_time}</p>
                        <p className="text-[#52525b] text-[10px] font-mono">{b.date}</p>
                      </td>
                      <td className="px-5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-white/[0.06] flex items-center justify-center flex-shrink-0">
                            <span className="text-white text-[10px] font-medium">{initials(b.customer_name)}</span>
                          </div>
                          <div className="min-w-0">
                            <p className="text-white text-sm truncate">{b.customer_name}</p>
                            <p className="text-[#52525b] text-[10px] truncate">{b.customer_email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5">
                        <span className="text-white text-sm">{b.service_name}</span>
                      </td>
                      <td className="px-5">
                        <span className="inline-flex items-center gap-1.5 text-[#a1a1aa] text-sm">
                          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: STAFF_COLORS[b.staff_name] || '#71717a' }} />
                          {b.staff_name}
                        </span>
                      </td>
                      <td className="px-5">
                        <span className="text-[#71717a] font-mono text-sm">{b.service_duration}min</span>
                      </td>
                      <td className="px-5">
                        <span className="text-white font-mono text-sm font-medium">€{b.service_price}</span>
                      </td>
                      <td className="px-5">
                        <StatusBadge status={b.status} />
                      </td>
                      <td className="px-5">
                        <div className="flex items-center gap-1">
                          {b.status === 'pending' && (
                            <button
                              onClick={e => { e.stopPropagation(); update(b.id, 'confirmed'); }}
                              className="p-1.5 text-emerald-400 hover:bg-emerald-500/10 rounded-md transition-colors"
                              title="Confirm"
                            >
                              <Check size={14} />
                            </button>
                          )}
                          {b.status === 'confirmed' && (
                            <button
                              onClick={e => { e.stopPropagation(); update(b.id, 'completed'); }}
                              className="p-1.5 text-zinc-400 hover:bg-zinc-500/10 rounded-md transition-colors"
                              title="Complete"
                            >
                              <Check size={14} />
                            </button>
                          )}
                          {b.status !== 'cancelled' && b.status !== 'completed' && b.status !== 'no_show' && (
                            <button
                              onClick={e => { e.stopPropagation(); update(b.id, 'cancelled'); }}
                              className="p-1.5 text-red-400 hover:bg-red-500/10 rounded-md transition-colors"
                              title="Cancel"
                            >
                              <X size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Booking Detail Panel */}
      {selected && (
        <>
          <div
            className="fixed inset-0 bg-black/40 z-30 lg:hidden"
            onClick={() => setSelected(null)}
          />
          <div className="fixed right-0 top-0 bottom-0 w-full max-w-[400px] bg-[#111113] border-l border-white/[0.06] z-40 overflow-auto animate-slide-in-right flex flex-col">
            {/* Panel Header */}
            <div className="sticky top-0 bg-[#111113]/95 backdrop-blur-sm border-b border-white/[0.06] px-6 h-14 flex items-center justify-between z-10 flex-shrink-0">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[#52525b] text-xs">{selected.reference}</span>
                <StatusBadge status={selected.status} />
              </div>
              <button
                onClick={() => setSelected(null)}
                className="text-[#52525b] hover:text-white transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-6 space-y-6">
              {/* Client Info */}
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-full bg-white/[0.06] flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-sm font-medium">{initials(selected.customer_name)}</span>
                </div>
                <div className="min-w-0">
                  <p className="text-white font-medium text-base truncate">{selected.customer_name}</p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-0.5">
                    {selected.customer_phone && (
                      <span className="text-[#52525b] text-xs flex items-center gap-1">
                        <Phone size={10} />
                        {selected.customer_phone}
                      </span>
                    )}
                    {selected.customer_email && (
                      <span className="text-[#52525b] text-xs flex items-center gap-1 truncate">
                        <Mail size={10} />
                        {selected.customer_email}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Details Grid */}
              <div className="bg-[#1a1a1e] border border-white/[0.06] rounded-xl p-5 space-y-3.5">
                {[
                  { label: 'Service', value: selected.service_name },
                  { label: 'Duration', value: `${selected.service_duration} min`, mono: true },
                  { label: 'Price', value: `€${selected.service_price}`, mono: true },
                  { label: 'Staff', value: selected.staff_name, staff: true },
                  { label: 'Date', value: selected.date, mono: true },
                  { label: 'Time', value: selected.start_time, mono: true },
                ].map(row => (
                  <div key={row.label} className="flex items-center justify-between text-sm">
                    <span className="text-[#52525b]">{row.label}</span>
                    <span className={`text-white ${row.mono ? 'font-mono' : ''} ${row.staff ? 'inline-flex items-center gap-1.5' : ''}`}>
                      {row.staff && (
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: STAFF_COLORS[row.value] || '#71717a' }} />
                      )}
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Reschedule Section */}
              {canAct && (
                <div>
                  <button
                    onClick={() => {
                      if (!rescheduleOpen) {
                        setRescheduleDate(selected.date);
                        setRescheduleTime(selected.start_time);
                      }
                      setRescheduleOpen(!rescheduleOpen);
                    }}
                    className="w-full flex items-center justify-between px-5 py-3.5 bg-[#1a1a1e] border border-white/[0.06] rounded-xl text-sm text-[#a1a1aa] hover:text-white hover:border-white/[0.1] transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <RefreshCw size={14} />
                      Reschedule
                    </span>
                    <ChevronRight size={14} className={`transition-transform ${rescheduleOpen ? 'rotate-90' : ''}`} />
                  </button>

                  {rescheduleOpen && (
                    <div className="mt-2 bg-[#1a1a1e] border border-white/[0.1] rounded-xl p-5 animate-scale-in">
                      <div className="grid grid-cols-2 gap-3 mb-4">
                        <div>
                          <label className="text-[#52525b] text-[10px] font-medium tracking-[0.05em] uppercase block mb-1.5">New Date</label>
                          <input
                            type="date"
                            value={rescheduleDate}
                            onChange={e => setRescheduleDate(e.target.value)}
                            className="w-full bg-[#232328] border border-white/[0.06] rounded-lg px-3 py-2 text-white text-sm font-mono focus:outline-none focus:border-white/[0.1] transition-colors"
                          />
                        </div>
                        <div>
                          <label className="text-[#52525b] text-[10px] font-medium tracking-[0.05em] uppercase block mb-1.5">New Time</label>
                          <select
                            value={rescheduleTime}
                            onChange={e => setRescheduleTime(e.target.value)}
                            className="w-full bg-[#232328] border border-white/[0.06] rounded-lg px-3 py-2 text-white text-sm font-mono focus:outline-none focus:border-white/[0.1] transition-colors"
                          >
                            <option value="">Select...</option>
                            {timeSlots.map(t => <option key={t} value={t}>{t}</option>)}
                          </select>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={doReschedule}
                          disabled={!rescheduleDate || !rescheduleTime}
                          className="flex-1 bg-white text-[#09090b] py-2.5 rounded-lg text-xs font-semibold hover:bg-white/90 disabled:opacity-30 btn-press transition-colors"
                        >
                          Confirm Reschedule
                        </button>
                        <button
                          onClick={() => setRescheduleOpen(false)}
                          className="px-4 py-2.5 rounded-lg text-xs text-[#71717a] border border-white/[0.06] hover:border-white/[0.1] hover:text-[#a1a1aa] transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                      <p className="text-[#52525b] text-[10px] mt-3 flex items-center gap-1">
                        <Calendar size={10} />
                        Client will be notified of the change
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Notes */}
              <div>
                <label className="text-[#52525b] text-[10px] font-medium tracking-[0.05em] uppercase block mb-2">Notes</label>
                <textarea
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  rows={3}
                  placeholder="Add notes about this booking..."
                  className="w-full bg-[#1a1a1e] border border-white/[0.06] rounded-xl px-4 py-3 text-white text-sm placeholder:text-[#52525b] focus:outline-none focus:border-white/[0.1] resize-none transition-colors"
                />
                {notes !== (selected.notes || '') && (
                  <button
                    onClick={saveNotes}
                    className="mt-2 bg-white/[0.06] text-white text-xs font-medium px-3 py-1.5 rounded-lg hover:bg-white/[0.1] btn-press transition-colors"
                  >
                    Save Notes
                  </button>
                )}
              </div>

              {/* Action Buttons */}
              {canAct && (
                <div className="space-y-2 pt-2">
                  <div className="flex gap-2">
                    {selected.status === 'pending' && (
                      <button
                        onClick={() => update(selected.id, 'confirmed')}
                        className="flex-1 bg-white text-[#09090b] h-10 rounded-lg text-xs font-semibold hover:bg-white/90 flex items-center justify-center gap-1.5 btn-press transition-colors"
                      >
                        <Check size={14} />
                        Confirm
                      </button>
                    )}
                    {(selected.status === 'confirmed' || selected.status === 'pending') && (
                      <button
                        onClick={() => update(selected.id, 'completed')}
                        className="flex-1 bg-zinc-500/10 text-zinc-400 h-10 rounded-lg text-xs font-medium border border-zinc-500/20 hover:bg-zinc-500/15 flex items-center justify-center gap-1.5 btn-press transition-colors"
                      >
                        <Check size={14} />
                        Complete
                      </button>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => update(selected.id, 'cancelled')}
                      className="flex-1 h-10 rounded-lg text-xs font-medium text-red-400 border border-red-500/20 hover:bg-red-500/10 flex items-center justify-center gap-1.5 btn-press transition-colors"
                    >
                      <X size={14} />
                      Cancel Booking
                    </button>
                    <button
                      onClick={() => update(selected.id, 'no_show')}
                      className="h-10 px-4 rounded-lg text-xs font-medium text-zinc-500 border border-zinc-600/20 hover:bg-zinc-700/20 flex items-center justify-center gap-1.5 btn-press transition-colors"
                    >
                      <Ban size={14} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
