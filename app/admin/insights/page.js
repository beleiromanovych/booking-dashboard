'use client';
import { useState } from 'react';
import {
  Euro, CalendarCheck, TrendingUp, Calendar, Users, XCircle,
  UserX, BarChart3, Flame, Crown,
} from 'lucide-react';

const CHART_COLORS = ['#3b82f6', '#a855f7', '#22c55e', '#f59e0b', '#ef4444', '#71717a'];

const PERIODS = [
  { label: 'This Week', value: 'this_week' },
  { label: 'This Month', value: 'this_month' },
  { label: 'Last Month', value: 'last_month' },
  { label: 'Last 3 Months', value: 'last_3_months' },
];

const DATA = {
  total_revenue: 14280,
  total_bookings: 138,
  avg_booking_value: 89,
  busiest_day: 'Saturday',
  most_popular_service: 'Cut & Blow Dry',
  most_booked_staff: 'Sarah',
  no_show_rate: 4.2,
  cancellation_rate: 6.8,

  revenue_over_time: [
    { date: '2026-03-15', revenue: 0 },
    { date: '2026-03-16', revenue: 340 },
    { date: '2026-03-17', revenue: 380 },
    { date: '2026-03-18', revenue: 420 },
    { date: '2026-03-19', revenue: 460 },
    { date: '2026-03-20', revenue: 520 },
    { date: '2026-03-21', revenue: 640 },
    { date: '2026-03-22', revenue: 0 },
    { date: '2026-03-23', revenue: 310 },
    { date: '2026-03-24', revenue: 350 },
    { date: '2026-03-25', revenue: 440 },
    { date: '2026-03-26', revenue: 480 },
    { date: '2026-03-27', revenue: 550 },
    { date: '2026-03-28', revenue: 720 },
    { date: '2026-03-29', revenue: 0 },
    { date: '2026-03-30', revenue: 360 },
    { date: '2026-03-31', revenue: 390 },
    { date: '2026-04-01', revenue: 450 },
    { date: '2026-04-02', revenue: 510 },
    { date: '2026-04-03', revenue: 580 },
    { date: '2026-04-04', revenue: 740 },
    { date: '2026-04-05', revenue: 0 },
    { date: '2026-04-06', revenue: 380 },
    { date: '2026-04-07', revenue: 420 },
    { date: '2026-04-08', revenue: 480 },
    { date: '2026-04-09', revenue: 530 },
    { date: '2026-04-10', revenue: 610 },
    { date: '2026-04-11', revenue: 780 },
    { date: '2026-04-12', revenue: 0 },
    { date: '2026-04-13', revenue: 620 },
  ],

  bookings_by_service: [
    { name: 'Cut & Blow Dry', count: 34 },
    { name: 'Trim', count: 28 },
    { name: 'Root Colour', count: 22 },
    { name: 'Toner', count: 19 },
    { name: 'Balayage', count: 18 },
    { name: 'Full Highlights', count: 15 },
    { name: 'Keratin Treatment', count: 12 },
  ],

  bookings_by_day: [
    { name: 'Mon', count: 18 },
    { name: 'Tue', count: 21 },
    { name: 'Wed', count: 23 },
    { name: 'Thu', count: 24 },
    { name: 'Fri', count: 28 },
    { name: 'Sat', count: 24 },
    { name: 'Sun', count: 0 },
  ],

  heatmap: {
    'Mon-9': 2, 'Mon-10': 3, 'Mon-11': 3, 'Mon-12': 2, 'Mon-13': 1, 'Mon-14': 3, 'Mon-15': 3, 'Mon-16': 2, 'Mon-17': 2, 'Mon-18': 1, 'Mon-19': 0,
    'Tue-9': 2, 'Tue-10': 4, 'Tue-11': 3, 'Tue-12': 2, 'Tue-13': 2, 'Tue-14': 3, 'Tue-15': 4, 'Tue-16': 3, 'Tue-17': 2, 'Tue-18': 1, 'Tue-19': 0,
    'Wed-9': 3, 'Wed-10': 4, 'Wed-11': 4, 'Wed-12': 2, 'Wed-13': 2, 'Wed-14': 4, 'Wed-15': 4, 'Wed-16': 3, 'Wed-17': 2, 'Wed-18': 1, 'Wed-19': 0,
    'Thu-9': 3, 'Thu-10': 4, 'Thu-11': 4, 'Thu-12': 3, 'Thu-13': 2, 'Thu-14': 4, 'Thu-15': 5, 'Thu-16': 3, 'Thu-17': 2, 'Thu-18': 1, 'Thu-19': 0,
    'Fri-9': 3, 'Fri-10': 5, 'Fri-11': 5, 'Fri-12': 3, 'Fri-13': 2, 'Fri-14': 5, 'Fri-15': 5, 'Fri-16': 4, 'Fri-17': 3, 'Fri-18': 1, 'Fri-19': 0,
    'Sat-9': 4, 'Sat-10': 6, 'Sat-11': 5, 'Sat-12': 3, 'Sat-13': 3, 'Sat-14': 5, 'Sat-15': 5, 'Sat-16': 4, 'Sat-17': 2, 'Sat-18': 0, 'Sat-19': 0,
  },

  staff_performance: [
    { name: 'Sarah', bookings: 52, revenue: 4840 },
    { name: 'Emma', bookings: 48, revenue: 2980 },
    { name: 'Kate', bookings: 38, revenue: 4920 },
  ],
};

const METRIC_CONFIG = [
  { key: 'total_revenue', label: 'Total Revenue', fmt: v => `€${Number(v).toLocaleString()}`, icon: Euro, color: 'bg-blue-500/10 text-blue-400', mono: true },
  { key: 'total_bookings', label: 'Total Bookings', fmt: v => v, icon: CalendarCheck, color: 'bg-emerald-500/10 text-emerald-400', mono: true },
  { key: 'avg_booking_value', label: 'Avg Value', fmt: v => `€${v}`, icon: TrendingUp, color: 'bg-purple-500/10 text-purple-400', mono: true },
  { key: 'busiest_day', label: 'Busiest Day', fmt: v => v, icon: Calendar, color: 'bg-amber-500/10 text-amber-400', mono: false },
  { key: 'most_popular_service', label: 'Top Service', fmt: v => v, icon: Flame, color: 'bg-rose-500/10 text-rose-400', mono: false },
  { key: 'most_booked_staff', label: 'Top Staff', fmt: v => v, icon: Crown, color: 'bg-blue-500/10 text-blue-400', mono: false },
  { key: 'no_show_rate', label: 'No-Show Rate', fmt: v => `${v}%`, icon: UserX, color: null, mono: true },
  { key: 'cancellation_rate', label: 'Cancellation Rate', fmt: v => `${v}%`, icon: XCircle, color: 'bg-zinc-500/10 text-zinc-400', mono: true },
];

function noShowColor(rate) {
  if (rate > 10) return 'bg-red-500/10 text-red-400';
  if (rate > 5) return 'bg-amber-500/10 text-amber-400';
  return 'bg-zinc-500/10 text-zinc-400';
}

function MetricCard({ label, value, icon: Icon, color, delay, mono }) {
  return (
    <div className={`bg-[#111113] border border-white/[0.06] rounded-xl p-4 opacity-0 animate-fade-in-up stagger-${delay} hover:border-white/[0.1] transition-colors`}>
      <div className="flex items-center gap-3">
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${color}`}>
          <Icon size={16} />
        </div>
        <div className="min-w-0">
          <p className={`text-white text-lg truncate ${mono ? 'font-mono' : 'font-medium'}`}>{value}</p>
          <p className="text-[#52525b] text-[11px]">{label}</p>
        </div>
      </div>
    </div>
  );
}

function RevenueChart({ data }) {
  if (!data || data.length < 2)
    return <p className="text-[#52525b] text-xs text-center py-12">Not enough data to chart</p>;

  const width = 600;
  const height = 220;
  const pad = { top: 20, right: 16, bottom: 32, left: 52 };
  const w = width - pad.left - pad.right;
  const h = height - pad.top - pad.bottom;
  const max = Math.max(...data.map(d => d.revenue), 1);

  const pts = data.map((d, i) => ({
    x: pad.left + (i / (data.length - 1)) * w,
    y: pad.top + h - (d.revenue / max) * h,
  }));

  const line = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
  const area = `${line} L${pts[pts.length - 1].x},${pad.top + h} L${pts[0].x},${pad.top + h} Z`;

  const ticks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
      <defs>
        <linearGradient id="rev-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a1a1aa" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#a1a1aa" stopOpacity="0" />
        </linearGradient>
      </defs>
      {ticks.map(pct => {
        const y = pad.top + h * (1 - pct);
        return (
          <g key={pct}>
            <line x1={pad.left} y1={y} x2={pad.left + w} y2={y} stroke="#1a1a1e" strokeWidth="1" />
            <text x={pad.left - 8} y={y + 3} textAnchor="end" fill="#52525b" fontSize="9" fontFamily="monospace">
              €{Math.round(max * pct)}
            </text>
          </g>
        );
      })}
      <path d={area} fill="url(#rev-fill)" />
      <path d={line} fill="none" stroke="#a1a1aa" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      {pts.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="3" fill="#09090b" stroke="#a1a1aa" strokeWidth="1.5" />
          <text x={p.x} y={pad.top + h + 18} textAnchor="middle" fill="#52525b" fontSize="9" fontFamily="monospace">
            {data[i].date?.slice(5) || ''}
          </text>
        </g>
      ))}
    </svg>
  );
}

function ServiceBars({ data }) {
  if (!data || data.length === 0)
    return <p className="text-[#52525b] text-xs text-center py-12">No data</p>;

  const max = Math.max(...data.map(d => d.count), 1);

  return (
    <div className="space-y-2.5">
      {data.map((d, i) => {
        const color = CHART_COLORS[i % CHART_COLORS.length];
        const pct = (d.count / max) * 100;
        return (
          <div key={i} className="flex items-center gap-3">
            <span className="text-[#a1a1aa] text-xs w-28 truncate text-right">{d.name}</span>
            <div className="flex-1 h-6 bg-[#09090b] rounded-md overflow-hidden relative">
              <div
                className="h-full rounded-md transition-all duration-700"
                style={{ width: `${pct}%`, background: color }}
              />
              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-white font-mono">
                {d.count}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Heatmap({ data }) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const hours = Array.from({ length: 11 }, (_, i) => 9 + i);

  const allVals = [];
  days.forEach(d => hours.forEach(h => allVals.push(data?.[`${d}-${h}`] || 0)));
  const maxVal = Math.max(...allVals, 1);

  return (
    <div>
      <div className="flex gap-0.5 mb-1 ml-10">
        {hours.map(h => (
          <div key={h} className="flex-1 text-center text-[9px] text-[#52525b] font-mono">{h}:00</div>
        ))}
      </div>
      {days.map(day => (
        <div key={day} className="flex gap-0.5 mb-0.5 items-center">
          <span className="w-10 text-[10px] text-[#52525b] text-right pr-2">{day}</span>
          {hours.map(h => {
            const val = data?.[`${day}-${h}`] || 0;
            const intensity = val / maxVal;
            const opacity = val > 0 ? 0.05 + intensity * 0.35 : 0;
            return (
              <div
                key={h}
                className="flex-1 h-6 rounded-sm"
                style={{ background: val > 0 ? `rgba(255,255,255,${opacity})` : '#09090b' }}
                title={`${day} ${h}:00 — ${val} bookings`}
              />
            );
          })}
        </div>
      ))}
      <div className="flex items-center justify-end gap-2 mt-3">
        <span className="text-[9px] text-[#52525b]">Quiet</span>
        <div className="flex gap-0.5">
          {[0.05, 0.12, 0.2, 0.3, 0.4].map(o => (
            <div key={o} className="w-4 h-3 rounded-sm" style={{ background: `rgba(255,255,255,${o})` }} />
          ))}
        </div>
        <span className="text-[9px] text-[#52525b]">Busy</span>
      </div>
    </div>
  );
}

function StaffPerformance({ data }) {
  if (!data || data.length === 0)
    return <p className="text-[#52525b] text-xs text-center py-12">No data</p>;

  const maxBook = Math.max(...data.map(d => d.bookings), 1);
  const maxRev = Math.max(...data.map(d => d.revenue), 1);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 text-[10px] text-[#52525b]">
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[#3b82f6]" />Bookings</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[#a855f7]" />Revenue</span>
      </div>
      {data.map((d, i) => (
        <div key={i} className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-white text-xs font-medium">{d.name}</span>
            <span className="text-[#52525b] text-[10px] font-mono">{d.bookings} bookings · €{d.revenue}</span>
          </div>
          <div className="flex gap-1.5 h-5">
            <div className="flex-1 bg-[#09090b] rounded-md overflow-hidden">
              <div
                className="h-full bg-[#3b82f6]/70 rounded-md transition-all duration-700"
                style={{ width: `${(d.bookings / maxBook) * 100}%` }}
              />
            </div>
            <div className="flex-1 bg-[#09090b] rounded-md overflow-hidden">
              <div
                className="h-full bg-[#a855f7]/70 rounded-md transition-all duration-700"
                style={{ width: `${(d.revenue / maxRev) * 100}%` }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Insights() {
  const [period, setPeriod] = useState('this_month');

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl font-medium text-white">Insights</h1>
          <p className="text-[#52525b] text-sm mt-1">14 Mar — 13 Apr 2026</p>
        </div>
        <div className="flex bg-[#111113] border border-white/[0.06] rounded-lg p-0.5">
          {PERIODS.map(p => (
            <button
              key={p.value}
              onClick={() => setPeriod(p.value)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all btn-press ${
                period === p.value
                  ? 'bg-white/[0.08] text-white'
                  : 'text-[#52525b] hover:text-[#a1a1aa]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
        {METRIC_CONFIG.slice(0, 4).map((m, i) => (
          <MetricCard
            key={m.key}
            label={m.label}
            value={m.fmt(DATA[m.key])}
            icon={m.icon}
            color={m.color}
            mono={m.mono}
            delay={i + 1}
          />
        ))}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {METRIC_CONFIG.slice(4).map((m, i) => {
          const color = m.key === 'no_show_rate' ? noShowColor(DATA[m.key]) : m.color;
          return (
            <MetricCard
              key={m.key}
              label={m.label}
              value={m.fmt(DATA[m.key])}
              icon={m.icon}
              color={color}
              mono={m.mono}
              delay={i + 5}
            />
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-[#111113] border border-white/[0.06] rounded-xl p-5 opacity-0 animate-fade-in-up stagger-5">
          <h3 className="text-white text-sm font-medium mb-4">Revenue Over Time</h3>
          <RevenueChart data={DATA.revenue_over_time} />
        </div>

        <div className="bg-[#111113] border border-white/[0.06] rounded-xl p-5 opacity-0 animate-fade-in-up stagger-6">
          <h3 className="text-white text-sm font-medium mb-4">Bookings by Service</h3>
          <ServiceBars data={DATA.bookings_by_service} />
        </div>

        <div className="bg-[#111113] border border-white/[0.06] rounded-xl p-5 opacity-0 animate-fade-in-up stagger-7">
          <h3 className="text-white text-sm font-medium mb-4">Busiest Times</h3>
          <Heatmap data={DATA.heatmap} />
        </div>

        <div className="bg-[#111113] border border-white/[0.06] rounded-xl p-5 opacity-0 animate-fade-in-up stagger-8">
          <h3 className="text-white text-sm font-medium mb-4">Staff Performance</h3>
          <StaffPerformance data={DATA.staff_performance} />
        </div>
      </div>
    </div>
  );
}
