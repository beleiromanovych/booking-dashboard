'use client';
import { useState } from 'react';
import { Pencil, X, Check, Palette } from 'lucide-react';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAY_NUMS = [1, 2, 3, 4, 5, 6, 0];
const COLORS = ['#3b82f6', '#a855f7', '#22c55e', '#f59e0b', '#ef4444', '#71717a'];

const INITIAL_STAFF = [
  {
    id: 'sarah', name: 'Sarah', speciality: 'Colour Specialist', title: 'Senior Colourist',
    bio: 'Senior colourist with 8 years experience in balayage and creative colour.',
    color: '#3b82f6', available: true,
    bookings_today: 5, next_appointment: '14:30', next_client: 'Niamh Kelly',
    bookings_month: 52, revenue_month: 4840,
    availability: [
      { day_of_week: 1, start_time: '09:00', end_time: '19:00' },
      { day_of_week: 2, start_time: '09:00', end_time: '19:00' },
      { day_of_week: 3, start_time: '09:00', end_time: '19:00' },
      { day_of_week: 4, start_time: '09:00', end_time: '19:00' },
      { day_of_week: 5, start_time: '09:00', end_time: '19:00' },
      { day_of_week: 6, start_time: '09:00', end_time: '17:00' },
    ],
    services: [{ name: 'Cut & Blow Dry' }, { name: 'Balayage' }, { name: 'Root Colour' }, { name: 'Full Highlights' }, { name: 'Toner' }],
  },
  {
    id: 'emma', name: 'Emma', speciality: 'Cuts & Styling', title: 'Style Director',
    bio: 'Style director known for precision cuts, from classic bobs to modern layers.',
    color: '#a855f7', available: true,
    bookings_today: 7, next_appointment: '13:00', next_client: 'Maeve Fitzgerald',
    bookings_month: 48, revenue_month: 2980,
    availability: [
      { day_of_week: 1, start_time: '09:00', end_time: '19:00' },
      { day_of_week: 2, start_time: '09:00', end_time: '19:00' },
      { day_of_week: 3, start_time: '09:00', end_time: '19:00' },
      { day_of_week: 4, start_time: '09:00', end_time: '19:00' },
      { day_of_week: 5, start_time: '09:00', end_time: '19:00' },
      { day_of_week: 6, start_time: '09:00', end_time: '17:00' },
    ],
    services: [{ name: 'Cut & Blow Dry' }, { name: 'Trim' }, { name: 'Keratin Treatment' }],
  },
  {
    id: 'kate', name: 'Kate', speciality: 'Treatments', title: 'Treatment Specialist',
    bio: 'Treatment specialist focused on hair health and restorative care.',
    color: '#22c55e', available: true,
    bookings_today: 6, next_appointment: '13:30', next_client: 'Hannah Carroll',
    bookings_month: 38, revenue_month: 4920,
    availability: [
      { day_of_week: 2, start_time: '09:00', end_time: '19:00' },
      { day_of_week: 3, start_time: '09:00', end_time: '19:00' },
      { day_of_week: 4, start_time: '09:00', end_time: '19:00' },
      { day_of_week: 5, start_time: '09:00', end_time: '19:00' },
      { day_of_week: 6, start_time: '09:00', end_time: '17:00' },
    ],
    services: [{ name: 'Keratin Treatment' }, { name: 'Toner' }, { name: 'Root Colour' }, { name: 'Trim' }],
  },
];

function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function Staff() {
  const [data, setData] = useState(INITIAL_STAFF);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', speciality: '', title: '', bio: '', color: '#3b82f6' });

  const edit = (s) => {
    setEditing(s.id);
    setForm({
      name: s.name,
      speciality: s.speciality || '',
      title: s.title || '',
      bio: s.bio || '',
      color: s.color || '#3b82f6',
    });
  };

  const save = () => {
    setData(prev => prev.map(s => s.id === editing ? { ...s, ...form } : s));
    setEditing(null);
  };

  const toggle = (s) => {
    setData(prev => prev.map(m => m.id === s.id ? { ...m, available: !m.available } : m));
  };

  const activeCount = data.filter(s => s.available !== false).length;

  return (
    <div className="animate-fade-in-up">
      <div className="mb-6">
        <h1 className="text-xl font-medium text-white">Staff</h1>
        <p className="text-[#52525b] text-sm mt-1">{activeCount} active member{activeCount !== 1 ? 's' : ''}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {data.map((s, idx) => {
          const staffColor = s.color || '#3b82f6';
          const avDays = s.availability?.map(a => a.day_of_week) || [];
          const svcNames = s.services?.map(sv => sv.name) || [];
          const inactive = s.available === false;

          return (
            <div
              key={s.id}
              className={`bg-[#111113] border border-white/[0.06] rounded-xl overflow-hidden transition-all duration-300 hover:border-white/[0.1] ${inactive ? 'opacity-50' : ''}`}
              style={{ animationDelay: `${idx * 60}ms` }}
            >
              <div className="h-[2px]" style={{ background: staffColor }} />

              <div className="p-5">
                {/* Header */}
                <div className="flex items-center gap-3.5 mb-4">
                  <div
                    className="w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{
                      background: `${staffColor}26`,
                      border: `1.5px solid ${staffColor}4d`,
                    }}
                  >
                    <span className="text-base font-semibold tracking-tight" style={{ color: staffColor }}>
                      {getInitials(s.name)}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-medium truncate">{s.name}</h3>
                    <p className="text-xs truncate" style={{ color: staffColor }}>
                      {s.title || s.speciality}
                    </p>
                  </div>
                </div>

                {/* Today Stats */}
                <div className="flex items-center gap-4 mb-2 text-xs">
                  <div>
                    <span className="text-[#71717a]">Today: </span>
                    <span className="text-[#a1a1aa]">
                      {s.bookings_today} booking{s.bookings_today !== 1 ? 's' : ''}
                    </span>
                  </div>
                  {s.next_appointment && (
                    <div>
                      <span className="text-[#71717a]">Next: </span>
                      <span className="text-[#a1a1aa]">{s.next_appointment} — {s.next_client}</span>
                    </div>
                  )}
                </div>

                {/* Monthly Stats */}
                <div className="mb-4 text-xs">
                  <span className="text-[#71717a]">This month: </span>
                  <span className="text-[#a1a1aa]">
                    {s.bookings_month} bookings — €{s.revenue_month.toLocaleString()}
                  </span>
                </div>

                {/* Working Days */}
                <div className="mb-4">
                  <div className="flex gap-1">
                    {DAYS.map((d, i) => {
                      const dayNum = DAY_NUMS[i];
                      const has = avDays.includes(dayNum);
                      const avail = s.availability?.find(a => a.day_of_week === dayNum);
                      return (
                        <div
                          key={d}
                          className={`flex-1 text-center py-1.5 rounded-md transition-colors ${
                            has
                              ? 'bg-white/[0.06]'
                              : 'bg-[#09090b]'
                          }`}
                          title={avail ? `${avail.start_time} — ${avail.end_time}` : 'Off'}
                        >
                          <p className={`text-[9px] font-medium mb-0.5 ${has ? 'text-[#a1a1aa]' : 'text-[#52525b]/30'}`}>{d}</p>
                          {has ? (
                            <>
                              <div
                                className="w-1.5 h-1.5 rounded-full mx-auto"
                                style={{ background: staffColor }}
                              />
                              {avail && (
                                <p className="text-[8px] text-[#71717a] mt-0.5">
                                  {avail.start_time?.replace(':00', '')}-{avail.end_time?.replace(':00', '')}
                                </p>
                              )}
                            </>
                          ) : (
                            <div className="w-1.5 h-1.5 rounded-full mx-auto bg-[#52525b]/20" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Services */}
                {svcNames.length > 0 && (
                  <div className="mb-4">
                    <div className="flex flex-wrap gap-1">
                      {svcNames.slice(0, 4).map(name => (
                        <span
                          key={name}
                          className="text-[10px] px-2 py-0.5 rounded-full bg-[#09090b] border border-white/[0.06] text-[#71717a]"
                        >
                          {name}
                        </span>
                      ))}
                      {svcNames.length > 4 && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#09090b] text-[#52525b]">
                          +{svcNames.length - 4}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-2 pt-2 border-t border-white/[0.06]">
                  <button
                    onClick={() => edit(s)}
                    className="flex-1 flex items-center justify-center gap-1.5 h-9 text-xs text-[#a1a1aa] hover:text-white bg-[#1a1a1e] hover:bg-[#232328] rounded-lg transition-colors btn-press"
                  >
                    <Pencil size={12} />
                    Edit Profile
                  </button>
                  <button
                    onClick={() => toggle(s)}
                    className={`h-9 px-3 rounded-lg text-[10px] font-medium tracking-wide border transition-colors btn-press ${
                      inactive
                        ? 'text-[#71717a] border-white/[0.06] bg-[#1a1a1e] hover:bg-[#232328]'
                        : 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10 hover:bg-emerald-500/15'
                    }`}
                  >
                    {inactive ? 'Off' : 'Active'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit Panel */}
      {editing && (
        <div className="fixed inset-0 z-50 flex justify-end" onClick={() => setEditing(null)}>
          <div className="panel-overlay absolute inset-0" />
          <div
            className="relative w-full max-w-md bg-[#111113] border-l border-white/[0.06] h-full overflow-auto animate-slide-in-right flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            {/* Panel Header */}
            <div className="sticky top-0 bg-[#111113]/95 backdrop-blur-xl border-b border-white/[0.06] px-6 h-14 flex items-center justify-between z-10">
              <h3 className="text-white font-medium text-sm">Edit Staff Member</h3>
              <button onClick={() => setEditing(null)} className="text-[#71717a] hover:text-white transition-colors">
                <X size={18} />
              </button>
            </div>

            {/* Panel Body */}
            <div className="flex-1 p-6 space-y-5">
              <div>
                <label className="text-[#71717a] text-[11px] font-medium tracking-wide uppercase block mb-2">Name</label>
                <input
                  value={form.name}
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                  className="w-full bg-[#1a1a1e] border border-white/[0.06] rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-white/20 transition-colors"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[#71717a] text-[11px] font-medium tracking-wide uppercase block mb-2">Title</label>
                  <input
                    value={form.title}
                    onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                    placeholder="e.g. Senior Stylist"
                    className="w-full bg-[#1a1a1e] border border-white/[0.06] rounded-lg px-3 py-2.5 text-white text-sm placeholder:text-[#52525b] focus:outline-none focus:border-white/20 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-[#71717a] text-[11px] font-medium tracking-wide uppercase block mb-2">Speciality</label>
                  <input
                    value={form.speciality}
                    onChange={e => setForm(p => ({ ...p, speciality: e.target.value }))}
                    className="w-full bg-[#1a1a1e] border border-white/[0.06] rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-white/20 transition-colors"
                  />
                </div>
              </div>
              <div>
                <label className="text-[#71717a] text-[11px] font-medium tracking-wide uppercase block mb-2">Bio</label>
                <textarea
                  value={form.bio}
                  onChange={e => setForm(p => ({ ...p, bio: e.target.value }))}
                  rows={3}
                  className="w-full bg-[#1a1a1e] border border-white/[0.06] rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-white/20 transition-colors resize-none"
                />
              </div>
              <div>
                <label className="text-[#71717a] text-[11px] font-medium tracking-wide uppercase mb-2 flex items-center gap-1.5">
                  <Palette size={12} />Calendar Colour
                </label>
                <div className="flex gap-2.5 mt-2">
                  {COLORS.map(c => (
                    <button
                      key={c}
                      onClick={() => setForm(p => ({ ...p, color: c }))}
                      className={`w-9 h-9 rounded-full transition-all duration-150 ${
                        form.color === c
                          ? 'ring-2 ring-white ring-offset-2 ring-offset-[#111113] scale-110'
                          : 'hover:scale-105'
                      }`}
                      style={{ background: c }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Panel Footer */}
            <div className="sticky bottom-0 bg-[#111113]/95 backdrop-blur-xl border-t border-white/[0.06] p-6">
              <button
                onClick={save}
                disabled={!form.name.trim()}
                className="w-full bg-white text-[#09090b] h-11 rounded-lg text-sm font-semibold hover:bg-white/90 disabled:opacity-30 flex items-center justify-center gap-2 btn-press transition-colors"
              >
                <Check size={14} />
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
