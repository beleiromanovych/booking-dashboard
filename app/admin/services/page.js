'use client';
import { useState } from 'react';
import { Plus, Pencil, X, Check, Scissors, Palette, Sparkles, Package, Clock, ToggleLeft, ToggleRight } from 'lucide-react';

const CATEGORIES = [
  { value: 'hair', label: 'Hair Cuts', icon: Scissors },
  { value: 'colour', label: 'Colour Services', icon: Palette },
  { value: 'treatment', label: 'Treatments', icon: Sparkles },
  { value: 'addon', label: 'Add-ons', icon: Package },
  { value: 'other', label: 'Other', icon: Package },
];

const DURATIONS = [15, 30, 45, 60, 75, 90, 120, 150, 180];
const BUFFERS = [0, 5, 10, 15];

const DEFAULT_FORM = {
  name: '', duration_mins: 60, price: 0, description: '',
  category: 'hair', staff_ids: [], buffer_mins: 0, active: true,
};

const INITIAL_SERVICES = [
  { id: 'svc-1', name: 'Cut & Blow Dry', duration_mins: 60, price: 55, description: 'Precision cut and professional blow dry.', category: 'hair', active: true, sort_order: 1, bookings_this_month: 34, staff_ids: [] },
  { id: 'svc-2', name: 'Balayage', duration_mins: 150, price: 120, description: 'Hand-painted highlights for a natural sun-kissed look.', category: 'colour', active: true, sort_order: 2, bookings_this_month: 18, staff_ids: [] },
  { id: 'svc-3', name: 'Root Colour', duration_mins: 90, price: 85, description: 'Seamless root touch-up to keep colour fresh.', category: 'colour', active: true, sort_order: 3, bookings_this_month: 22, staff_ids: [] },
  { id: 'svc-4', name: 'Keratin Treatment', duration_mins: 120, price: 180, description: 'Smoothing treatment for frizz-free, silky hair.', category: 'treatment', active: true, sort_order: 4, bookings_this_month: 12, staff_ids: [] },
  { id: 'svc-5', name: 'Full Highlights', duration_mins: 120, price: 140, description: 'Complete foil highlights for dimension and lift.', category: 'colour', active: true, sort_order: 5, bookings_this_month: 15, staff_ids: [] },
  { id: 'svc-6', name: 'Trim', duration_mins: 30, price: 35, description: 'Quick shape-up between full appointments.', category: 'hair', active: true, sort_order: 6, bookings_this_month: 28, staff_ids: [] },
  { id: 'svc-7', name: 'Toner', duration_mins: 45, price: 45, description: 'Gloss toner to refresh and enhance colour.', category: 'colour', active: true, sort_order: 7, bookings_this_month: 19, staff_ids: [] },
];

const STAFF = [
  { id: 'sarah', name: 'Sarah', speciality: 'Colour Specialist' },
  { id: 'emma', name: 'Emma', speciality: 'Cuts & Styling' },
  { id: 'kate', name: 'Kate', speciality: 'Treatments' },
];

function formatDuration(mins) {
  if (mins >= 60) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  }
  return `${mins} min`;
}

export default function Services() {
  const [data, setData] = useState(INITIAL_SERVICES);
  const [panelOpen, setPanelOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ ...DEFAULT_FORM });

  const save = () => {
    if (!form.name.trim()) return;
    if (editing) {
      setData(prev => prev.map(s => s.id === editing ? { ...s, ...form } : s));
    } else {
      const newService = {
        ...form,
        id: `svc-${Date.now()}`,
        sort_order: data.length + 1,
        bookings_this_month: 0,
      };
      setData(prev => [...prev, newService]);
    }
    closePanel();
  };

  const handleDelete = () => {
    if (!editing) return;
    setData(prev => prev.filter(s => s.id !== editing));
    closePanel();
  };

  const toggle = (s) => {
    setData(prev => prev.map(item => item.id === s.id ? { ...item, active: !item.active } : item));
  };

  const edit = (s) => {
    setEditing(s.id);
    setForm({
      name: s.name,
      duration_mins: s.duration_mins,
      price: s.price,
      description: s.description || '',
      category: s.category || 'other',
      staff_ids: s.staff_ids || [],
      buffer_mins: s.buffer_mins || 0,
      active: s.active !== false,
    });
    setPanelOpen(true);
  };

  const openNew = () => {
    setEditing(null);
    setForm({ ...DEFAULT_FORM });
    setPanelOpen(true);
  };

  const closePanel = () => {
    setPanelOpen(false);
    setEditing(null);
    setForm({ ...DEFAULT_FORM });
  };

  const grouped = {};
  CATEGORIES.forEach(c => { grouped[c.value] = data.filter(s => (s.category || 'other') === c.value); });

  const totalActive = data.filter(s => s.active !== false).length;
  const catForValue = (v) => CATEGORIES.find(c => c.value === v) || CATEGORIES[4];

  const inputCls = 'w-full bg-[#1a1a1e] border border-white/[0.06] rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-white/20 transition-colors placeholder:text-[#52525b]';
  const labelCls = 'text-[#71717a] text-[11px] font-medium tracking-wide uppercase block mb-2';

  return (
    <div className="animate-fade-in-up">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-xl font-medium text-white">Services</h1>
          <p className="text-[#52525b] text-sm mt-1">
            {totalActive} active service{totalActive !== 1 ? 's' : ''}
          </p>
        </div>
        <button
          onClick={openNew}
          className="bg-white text-[#09090b] h-9 px-4 rounded-lg text-sm font-semibold hover:bg-white/90 flex items-center gap-2 btn-press transition-colors"
        >
          <Plus size={15} strokeWidth={2.5} />
          Add Service
        </button>
      </div>

      {/* Empty State */}
      {data.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 bg-[#111113] border border-white/[0.06] rounded-xl animate-scale-in">
          <div className="w-16 h-16 rounded-2xl bg-[#1a1a1e] border border-white/[0.06] flex items-center justify-center mb-5">
            <Scissors size={28} strokeWidth={1.5} className="text-[#52525b]" />
          </div>
          <p className="text-white text-sm font-medium mb-1">No services yet</p>
          <p className="text-[#52525b] text-sm mb-6">Create your first service to start taking bookings</p>
          <button
            onClick={openNew}
            className="bg-white text-[#09090b] h-9 px-5 rounded-lg text-sm font-semibold hover:bg-white/90 flex items-center gap-2 btn-press transition-colors"
          >
            <Plus size={15} strokeWidth={2.5} />
            Add your first service
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {CATEGORIES.map(cat => {
            const items = grouped[cat.value];
            if (!items || items.length === 0) return null;
            const CatIcon = cat.icon;
            return (
              <div key={cat.value} className="animate-fade-in-up">
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="w-7 h-7 rounded-lg bg-white/[0.04] border border-white/[0.06] flex items-center justify-center">
                    <CatIcon size={14} className="text-[#a1a1aa]" />
                  </div>
                  <h2 className="text-white text-sm font-medium">{cat.label}</h2>
                  <span className="text-[#52525b] text-xs tabular-nums">{items.length}</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                  {items
                    .sort((a, b) => (a.sort_order || 999) - (b.sort_order || 999))
                    .map(s => {
                      const inactive = s.active === false;
                      const sCat = catForValue(s.category || 'other');
                      return (
                        <div
                          key={s.id}
                          className={`group bg-[#111113] border border-white/[0.06] rounded-xl p-5 transition-all duration-200 hover:border-white/[0.1] ${inactive ? 'opacity-40' : ''}`}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <h3 className="text-white text-sm font-medium leading-tight pr-3">{s.name}</h3>
                            <p className="text-white font-mono text-xl font-light flex-shrink-0">
                              €{s.price}
                            </p>
                          </div>

                          {s.description && (
                            <p className="text-[#71717a] text-xs leading-relaxed line-clamp-2 mb-4">{s.description}</p>
                          )}
                          {!s.description && <div className="mb-4" />}

                          <div className="flex items-center gap-2 text-[#71717a] font-mono text-xs mb-4">
                            <Clock size={12} className="flex-shrink-0" />
                            <span>{s.duration_mins} min</span>
                            {s.buffer_mins > 0 && (
                              <span className="text-[#52525b]">+{s.buffer_mins}m buffer</span>
                            )}
                          </div>

                          <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.04] text-[#71717a] border border-white/[0.06]">
                                {sCat.label}
                              </span>
                              <button
                                onClick={() => toggle(s)}
                                className="flex items-center gap-1 text-[11px] transition-colors"
                              >
                                {!inactive ? (
                                  <>
                                    <ToggleRight size={14} className="text-emerald-500" />
                                    <span className="text-emerald-400/80">Active</span>
                                  </>
                                ) : (
                                  <>
                                    <ToggleLeft size={14} className="text-[#52525b]" />
                                    <span className="text-[#52525b]">Inactive</span>
                                  </>
                                )}
                              </button>
                            </div>
                            <button
                              onClick={() => edit(s)}
                              className="flex items-center gap-1.5 text-xs text-[#52525b] hover:text-white transition-colors btn-press opacity-0 group-hover:opacity-100"
                            >
                              <Pencil size={12} />
                              Edit
                            </button>
                          </div>

                          <p className="text-[#52525b] text-[11px] mt-3">{s.bookings_this_month} bookings this month</p>
                        </div>
                      );
                    })}

                  {cat.value === CATEGORIES.filter(c => grouped[c.value]?.length > 0).at(-1)?.value && (
                    <button
                      onClick={openNew}
                      className="border-2 border-dashed border-white/[0.06] rounded-xl flex flex-col items-center justify-center gap-3 min-h-[180px] transition-all duration-200 hover:border-white/[0.15] hover:bg-white/[0.02] group"
                    >
                      <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center group-hover:bg-white/[0.06] transition-colors">
                        <Plus size={18} className="text-[#52525b] group-hover:text-[#a1a1aa] transition-colors" />
                      </div>
                      <span className="text-[#52525b] text-sm group-hover:text-[#71717a] transition-colors">Add Service</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Slide-in Panel */}
      {panelOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" onClick={closePanel}>
          <div className="panel-overlay absolute inset-0" />
          <div
            className="relative w-full max-w-md bg-[#111113] border-l border-white/[0.06] h-full flex flex-col animate-slide-in-right"
            onClick={e => e.stopPropagation()}
          >
            {/* Panel Header */}
            <div className="flex-shrink-0 h-16 flex items-center justify-between px-6 border-b border-white/[0.06]">
              <h3 className="text-white text-sm font-medium">
                {editing ? 'Edit Service' : 'New Service'}
              </h3>
              <button
                onClick={closePanel}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-[#71717a] hover:text-white hover:bg-white/[0.06] transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Panel Body */}
            <div className="flex-1 overflow-auto p-6 space-y-5">
              <div>
                <label className={labelCls}>Service Name</label>
                <input
                  value={form.name}
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Cut & Blow Dry"
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Description</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                  rows={3}
                  placeholder="Shown on the booking page"
                  className={`${inputCls} resize-none`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Duration</label>
                  <select
                    value={form.duration_mins}
                    onChange={e => setForm(p => ({ ...p, duration_mins: +e.target.value }))}
                    className={inputCls}
                  >
                    {DURATIONS.map(d => (
                      <option key={d} value={d}>{formatDuration(d)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Price (€)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={e => setForm(p => ({ ...p, price: +e.target.value }))}
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Category</label>
                  <select
                    value={form.category}
                    onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
                    className={inputCls}
                  >
                    {CATEGORIES.map(c => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Buffer After</label>
                  <select
                    value={form.buffer_mins}
                    onChange={e => setForm(p => ({ ...p, buffer_mins: +e.target.value }))}
                    className={inputCls}
                  >
                    {BUFFERS.map(m => (
                      <option key={m} value={m}>{m === 0 ? 'No buffer' : `${m} min`}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={labelCls}>Staff who can perform this</label>
                <div className="space-y-1.5">
                  {STAFF.map(s => {
                    const checked = form.staff_ids.includes(s.id);
                    return (
                      <label
                        key={s.id}
                        className={`flex items-center gap-3 p-2.5 rounded-lg cursor-pointer transition-colors border ${
                          checked
                            ? 'bg-white/[0.04] border-white/[0.1]'
                            : 'bg-[#1a1a1e] border-white/[0.06] hover:border-white/[0.1]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={e => {
                            const ids = e.target.checked
                              ? [...form.staff_ids, s.id]
                              : form.staff_ids.filter(id => id !== s.id);
                            setForm(p => ({ ...p, staff_ids: ids }));
                          }}
                          className="rounded border-white/10 bg-[#232328] text-white focus:ring-white/20 w-3.5 h-3.5 accent-white"
                        />
                        <div className="flex-1 min-w-0">
                          <span className="text-white text-xs">{s.name}</span>
                          {s.speciality && (
                            <span className="text-[#52525b] text-[10px] ml-2">{s.speciality}</span>
                          )}
                        </div>
                      </label>
                    );
                  })}
                </div>
                <p className="text-[#52525b] text-[10px] mt-1.5">Leave all unchecked to allow any staff member</p>
              </div>

              <div className="pt-1">
                <label className="flex items-center justify-between cursor-pointer group">
                  <div>
                    <p className="text-white text-sm">Active</p>
                    <p className="text-[#52525b] text-xs mt-0.5">Visible on the booking page</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setForm(p => ({ ...p, active: !p.active }))}
                    className="flex-shrink-0"
                  >
                    {form.active ? (
                      <ToggleRight size={28} className="text-emerald-500" />
                    ) : (
                      <ToggleLeft size={28} className="text-[#52525b]" />
                    )}
                  </button>
                </label>
              </div>
            </div>

            {/* Panel Footer */}
            <div className="flex-shrink-0 border-t border-white/[0.06] p-6 space-y-3">
              <button
                onClick={save}
                disabled={!form.name.trim()}
                className="w-full bg-white text-[#09090b] h-11 rounded-lg text-sm font-semibold hover:bg-white/90 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2 btn-press transition-colors"
              >
                <Check size={15} />
                {editing ? 'Save Changes' : 'Create Service'}
              </button>
              {editing && (
                <button
                  onClick={handleDelete}
                  className="w-full text-red-400 hover:text-red-300 text-sm py-2 transition-colors"
                >
                  Delete this service
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
