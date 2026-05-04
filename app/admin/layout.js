'use client';
import { useState, useEffect, useCallback, createContext, useContext } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard, CalendarDays, CalendarCheck, Users, Scissors,
  UserCircle, Settings, BarChart3, LogOut, ChevronsLeft, ChevronsRight,
  X, Plus, Search, Menu, Command, Keyboard
} from 'lucide-react';
import { getAdminToken, adminLogout, adminFetch } from '@/lib/auth';
import { BrandingProvider, useBranding } from '@/app/admin/branding-context';

const NAV_GROUPS = [
  {
    label: 'OVERVIEW',
    items: [
      { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
      { label: 'Calendar', href: '/admin/calendar', icon: CalendarDays },
    ],
  },
  {
    label: 'MANAGEMENT',
    items: [
      { label: 'Bookings', href: '/admin/bookings', icon: CalendarCheck },
      { label: 'Clients', href: '/admin/clients', icon: Users },
    ],
  },
  {
    label: 'BUSINESS',
    items: [
      { label: 'Services', href: '/admin/services', icon: Scissors },
      { label: 'Staff', href: '/admin/staff', icon: UserCircle },
      { label: 'Insights', href: '/admin/insights', icon: BarChart3 },
      { label: 'Settings', href: '/admin/settings', icon: Settings },
    ],
  },
];

const ToastContext = createContext({ addToast: () => {} });
export function useToast() { return useContext(ToastContext); }

function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts(t => [...t, { id, message, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4000);
  }, []);
  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 pointer-events-none">
        {toasts.map(t => (
          <div key={t.id} className="animate-toast-in pointer-events-auto flex items-stretch rounded-lg overflow-hidden bg-[#111113] border border-white/[0.06] shadow-2xl">
            <div className={`w-1 flex-shrink-0 ${t.type === 'success' ? 'bg-emerald-500' : t.type === 'error' ? 'bg-red-500' : 'bg-amber-500'}`} />
            <span className="px-4 py-3 text-sm text-white">{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

const QuickBookContext = createContext({ openQuickBook: () => {} });
export function useQuickBook() { return useContext(QuickBookContext); }

function QuickBookModal({ open, onClose }) {
  const [services, setServices] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [form, setForm] = useState({ client: '', service_id: '', staff_id: '', date: '', time: '' });
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    if (!open) return;
    adminFetch('/api/admin/services').then(r => r.json()).then(d => setServices((d.data || []).filter(s => s.active !== false)));
    adminFetch('/api/admin/staff').then(r => r.json()).then(d => setStaffList((d.data || []).filter(s => s.available !== false)));
    const today = new Date();
    setForm(f => ({ ...f, date: `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}` }));
  }, [open]);

  const handleSave = async () => {
    if (!form.service_id || !form.staff_id || !form.date || !form.time) return;
    setSaving(true);
    try {
      const nameParts = form.client.trim().split(' ');
      const firstName = nameParts[0] || 'Walk';
      const lastName = nameParts.slice(1).join(' ') || 'In';
      const res = await adminFetch('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          service_id: form.service_id, staff_id: form.staff_id, date: form.date, start_time: form.time,
          customer: { firstName, lastName, email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@walk.in`, phone: '' }
        })
      });
      if (res.ok) {
        addToast('Booking created');
        onClose();
        setForm({ client: '', service_id: '', staff_id: '', date: '', time: '' });
      } else {
        const d = await res.json();
        addToast(d.error || 'Failed to create booking', 'error');
      }
    } catch { addToast('Failed to create booking', 'error'); }
    setSaving(false);
  };

  if (!open) return null;
  const inputCls = 'w-full bg-[#1a1a1e] border border-white/[0.06] rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-white/20 transition-colors';
  return (
    <div className="fixed inset-0 panel-overlay z-[90] flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-[#111113] border border-white/[0.06] rounded-xl w-full max-w-md animate-scale-in shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 h-14 border-b border-white/[0.06]">
          <h3 className="text-white text-sm font-medium">New Booking</h3>
          <button onClick={onClose} className="text-[#71717a] hover:text-white transition-colors"><X size={16} /></button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="text-[#71717a] text-[11px] font-medium tracking-wide uppercase block mb-2">Client Name</label>
            <input value={form.client} onChange={e => setForm(f => ({ ...f, client: e.target.value }))} placeholder="Search or enter name..." className={inputCls} />
          </div>
          <div>
            <label className="text-[#71717a] text-[11px] font-medium tracking-wide uppercase block mb-2">Service</label>
            <select value={form.service_id} onChange={e => setForm(f => ({ ...f, service_id: e.target.value }))} className={inputCls}>
              <option value="">Select service...</option>
              {services.map(s => <option key={s.id} value={s.id}>{s.name} — €{s.price} ({s.duration_mins}min)</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[#71717a] text-[11px] font-medium tracking-wide uppercase block mb-2">Staff</label>
              <select value={form.staff_id} onChange={e => setForm(f => ({ ...f, staff_id: e.target.value }))} className={inputCls}>
                <option value="">Select...</option>
                {staffList.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[#71717a] text-[11px] font-medium tracking-wide uppercase block mb-2">Date</label>
              <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} className={inputCls} />
            </div>
          </div>
          <div>
            <label className="text-[#71717a] text-[11px] font-medium tracking-wide uppercase block mb-2">Time</label>
            <select value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} className={inputCls}>
              <option value="">Select time...</option>
              {Array.from({ length: 21 }, (_, i) => { const h = 9 + Math.floor(i / 2); const m = i % 2 === 0 ? '00' : '30'; return `${String(h).padStart(2, '0')}:${m}`; }).map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>
        <div className="px-6 pb-6">
          <button onClick={handleSave} disabled={saving || !form.service_id || !form.staff_id || !form.date || !form.time} className="w-full bg-white text-[#09090b] h-10 rounded-lg text-sm font-semibold hover:bg-white/90 disabled:opacity-30 btn-press transition-colors">
            {saving ? 'Creating...' : 'Create Booking'}
          </button>
        </div>
      </div>
    </div>
  );
}

function ShortcutsModal({ open, onClose }) {
  if (!open) return null;
  const shortcuts = [
    { keys: ['N'], desc: 'New booking' },
    { keys: ['/'], desc: 'Focus search' },
    { keys: ['Esc'], desc: 'Close panel / modal' },
    { keys: ['?'], desc: 'Show keyboard shortcuts' },
  ];
  return (
    <div className="fixed inset-0 panel-overlay z-[95] flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-[#111113] border border-white/[0.06] rounded-xl w-full max-w-sm animate-scale-in shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 h-14 border-b border-white/[0.06]">
          <h3 className="text-white text-sm font-medium flex items-center gap-2"><Keyboard size={16} className="text-[#71717a]" />Keyboard Shortcuts</h3>
          <button onClick={onClose} className="text-[#71717a] hover:text-white transition-colors"><X size={16} /></button>
        </div>
        <div className="p-4">
          {shortcuts.map(s => (
            <div key={s.desc} className="flex items-center justify-between py-3 px-2">
              <span className="text-[#a1a1aa] text-sm">{s.desc}</span>
              <div className="flex gap-1">
                {s.keys.map(k => (
                  <kbd key={k} className="min-w-[28px] h-7 flex items-center justify-center rounded-md bg-[#1a1a1e] border border-white/[0.06] text-[#a1a1aa] text-xs font-mono px-2">{k}</kbd>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SidebarBrand({ collapsed }) {
  const { businessName } = useBranding();
  if (collapsed) {
    return (
      <div className="flex items-center justify-center">
        <div className="w-8 h-8 rounded-lg bg-white/[0.06] flex items-center justify-center">
          <Scissors className="w-4 h-4 text-white" />
        </div>
      </div>
    );
  }
  return (
    <div>
      <p className="text-white text-[15px] font-medium tracking-tight truncate">{businessName}</p>
      <p className="text-[#52525b] text-xs mt-0.5">Admin Dashboard</p>
    </div>
  );
}

function AdminShell({ children }) {
  const path = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickBookOpen, setQuickBookOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
      if (e.key === 'n' || e.key === 'N') { e.preventDefault(); setQuickBookOpen(true); }
      if (e.key === '?') { e.preventDefault(); setShortcutsOpen(true); }
      if (e.key === 'Escape') { setQuickBookOpen(false); setShortcutsOpen(false); }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const renderNavItems = (isMobile = false) => (
    NAV_GROUPS.map(group => (
      <div key={group.label} className="mb-6">
        {!collapsed && (
          <p className="text-[#52525b] text-[10px] font-medium tracking-[0.1em] uppercase px-3 mb-1.5">{group.label}</p>
        )}
        <div className="space-y-0.5">
          {group.items.map(item => {
            const active = path === item.href || path.startsWith(item.href + '/');
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={isMobile ? () => setMobileOpen(false) : undefined}
                className={`relative flex items-center gap-3 h-10 ${collapsed && !isMobile ? 'justify-center px-0' : 'px-3'} rounded-lg text-[13px] transition-all duration-150 ${active ? 'bg-white/[0.06] text-white font-medium' : 'text-[#71717a] hover:text-[#a1a1aa] hover:bg-white/[0.03]'}`}
              >
                {active && <div className="absolute left-0 top-2 bottom-2 w-0.5 bg-white rounded-full" />}
                <Icon size={18} strokeWidth={active ? 2 : 1.5} className="flex-shrink-0" />
                {(!collapsed || isMobile) && <span>{item.label}</span>}
              </Link>
            );
          })}
        </div>
      </div>
    ))
  );

  return (
    <QuickBookContext.Provider value={{ openQuickBook: () => setQuickBookOpen(true) }}>
      <div className="min-h-screen bg-[#09090b] flex">
        {/* Desktop Sidebar */}
        <aside className={`${collapsed ? 'w-14' : 'w-60'} bg-[#09090b] border-r border-white/[0.06] flex-col transition-all duration-200 flex-shrink-0 hidden lg:flex`}>
          <div className={`h-16 flex items-center border-b border-white/[0.06] ${collapsed ? 'px-3 justify-center' : 'px-5'}`}>
            <SidebarBrand collapsed={collapsed} />
          </div>
          <nav className="flex-1 py-4 px-2 overflow-auto">
            {renderNavItems()}
          </nav>
          <div className="px-2 py-3 border-t border-white/[0.06] space-y-0.5">
            <button onClick={() => setCollapsed(!collapsed)} className={`flex items-center gap-3 h-9 ${collapsed ? 'justify-center px-0' : 'px-3'} rounded-lg text-[12px] text-[#52525b] hover:text-[#71717a] hover:bg-white/[0.03] w-full transition-colors`}>
              {collapsed ? <ChevronsRight size={16} /> : <><ChevronsLeft size={16} /><span>Collapse</span></>}
            </button>
            <div className={`flex items-center gap-3 h-10 ${collapsed ? 'justify-center px-0' : 'px-3'}`}>
              <div className="w-6 h-6 rounded-full bg-emerald-500/15 flex items-center justify-center flex-shrink-0">
                <span className="text-emerald-400 text-[10px] font-bold">A</span>
              </div>
              {!collapsed && <span className="text-[#a1a1aa] text-xs flex-1">Admin</span>}
            </div>
            <button onClick={adminLogout} className={`flex items-center gap-3 h-9 ${collapsed ? 'justify-center px-0' : 'px-3'} rounded-lg text-[12px] text-[#52525b] hover:text-[#71717a] hover:bg-white/[0.03] w-full transition-colors`}>
              <LogOut size={15} />{!collapsed && <span>Logout</span>}
            </button>
          </div>
        </aside>

        {/* Mobile Sidebar Overlay */}
        {mobileOpen && <div className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm" onClick={() => setMobileOpen(false)} />}

        {/* Mobile Sidebar */}
        <aside className={`fixed inset-y-0 left-0 w-64 bg-[#09090b] border-r border-white/[0.06] flex flex-col z-50 lg:hidden transition-transform duration-300 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="h-16 flex items-center justify-between px-5 border-b border-white/[0.06]">
            <SidebarBrand collapsed={false} />
            <button onClick={() => setMobileOpen(false)} className="text-[#71717a] hover:text-white transition-colors"><X size={18} /></button>
          </div>
          <nav className="flex-1 py-4 px-2 overflow-auto">
            {renderNavItems(true)}
          </nav>
          <div className="px-3 py-3 border-t border-white/[0.06]">
            <button onClick={adminLogout} className="flex items-center gap-3 px-3 h-10 rounded-lg text-sm text-[#71717a] hover:text-white hover:bg-white/[0.03] w-full transition-colors">
              <LogOut size={16} /><span>Logout</span>
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-auto flex flex-col min-h-0">
          {/* Mobile Top Bar */}
          <div className="lg:hidden sticky top-0 z-30 bg-[#09090b]/80 backdrop-blur-xl border-b border-white/[0.06] h-14 flex items-center px-4 gap-3">
            <button onClick={() => setMobileOpen(true)} className="text-[#71717a] hover:text-white transition-colors"><Menu size={20} /></button>
            <span className="text-white text-sm font-medium flex-1">The Strand Salon</span>
            <button onClick={() => setQuickBookOpen(true)} className="bg-white text-[#09090b] h-8 px-3 rounded-lg text-xs font-semibold hover:bg-white/90 flex items-center gap-1.5 btn-press transition-colors">
              <Plus size={14} strokeWidth={2.5} />Book
            </button>
          </div>
          <div className="flex-1 p-4 lg:p-8 max-w-[1400px] w-full mx-auto">
            {children}
          </div>
        </main>
      </div>
      <QuickBookModal open={quickBookOpen} onClose={() => setQuickBookOpen(false)} />
      <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
    </QuickBookContext.Provider>
  );
}

export default function AdminLayout({ children }) {
  const path = usePathname();
  const router = useRouter();
  const [ok, setOk] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (path === '/admin/login') { setLoading(false); return; }
    const t = getAdminToken();
    if (t) setOk(true); else router.push('/admin/login');
    setLoading(false);
  }, [path, router]);

  if (path === '/admin/login') return <div className="min-h-screen bg-[#09090b]">{children}</div>;
  if (loading) return (
    <div className="min-h-screen bg-[#09090b] flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
    </div>
  );
  if (!ok) return null;

  return (
    <BrandingProvider>
      <ToastProvider>
        <AdminShell>{children}</AdminShell>
      </ToastProvider>
    </BrandingProvider>
  );
}
