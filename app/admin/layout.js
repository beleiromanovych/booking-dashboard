'use client';
import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { LayoutDashboard, CalendarCheck, CalendarDays, Users, Scissors, UserCircle, LogOut, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { getAdminToken, adminLogout } from '@/lib/auth';

const nav = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Bookings', href: '/admin/bookings', icon: CalendarCheck },
  { label: 'Calendar', href: '/admin/calendar', icon: CalendarDays },
  { label: 'Clients', href: '/admin/clients', icon: Users },
  { label: 'Services', href: '/admin/services', icon: Scissors },
  { label: 'Staff', href: '/admin/staff', icon: UserCircle },
];

export default function AdminLayout({ children }) {
  const path = usePathname();
  const router = useRouter();
  const [ok, setOk] = useState(false);
  const [loading, setLoading] = useState(true);
  const [col, setCol] = useState(false);
  const [bannerOpen, setBannerOpen] = useState(true);

  useEffect(() => {
    if (path === '/admin/login') { setLoading(false); return; }
    const t = getAdminToken();
    if (t) setOk(true); else router.push('/admin/login');
    setLoading(false);
  }, [path, router]);

  if (path === '/admin/login') return <div className="min-h-screen bg-[#0a0a0a]">{bannerOpen && <Banner onClose={()=>setBannerOpen(false)}/>}{children}</div>;
  if (loading) return <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center"><div className="w-7 h-7 border-2 border-[#C8A97E] border-t-transparent rounded-full animate-spin"/></div>;
  if (!ok) return null;

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col">
      {bannerOpen && <Banner onClose={()=>setBannerOpen(false)}/>}
      <div className="flex flex-1">
        <aside className={`${col?'w-14':'w-56'} bg-[#0d0d0d] border-r border-[#2a2a2a] flex flex-col transition-all duration-200 flex-shrink-0`}>
          <div className="p-3 border-b border-[#2a2a2a]">
            {!col ? <><p className="font-serif text-[#C8A97E] text-sm">The Strand Salon</p><p className="text-[#a0a0a0] text-[9px] uppercase tracking-wider">Admin Panel</p></> : <Scissors className="w-4 h-4 text-[#C8A97E] mx-auto"/>}
          </div>
          <nav className="flex-1 py-3 px-1.5 space-y-0.5">
            {nav.map(n => { const active = path === n.href || path.startsWith(n.href+'/'); const I = n.icon;
              return <Link key={n.href} href={n.href} className={`flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm transition-all ${active?'bg-[#C8A97E]/10 text-[#C8A97E]':'text-[#a0a0a0] hover:text-white hover:bg-[#1a1a1a]'}`}><I size={16}/>{!col&&<span>{n.label}</span>}</Link>;
            })}
          </nav>
          <div className="p-1.5 border-t border-[#2a2a2a] space-y-0.5">
            <button onClick={()=>setCol(!col)} className="flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs text-[#a0a0a0] hover:text-white hover:bg-[#1a1a1a] w-full">{col?<ChevronRight size={14}/>:<><ChevronLeft size={14}/><span>Collapse</span></>}</button>
            <button onClick={adminLogout} className="flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs text-red-400 hover:bg-red-400/10 w-full"><LogOut size={14}/>{!col&&<span>Logout</span>}</button>
          </div>
        </aside>
        <main className="flex-1 overflow-auto"><div className="p-5 lg:p-7 max-w-[1400px]">{children}</div></main>
      </div>
    </div>
  );
}

function Banner({onClose}) {
  return <div className="bg-[#C8A97E] text-[#0a0a0a] text-center text-xs py-1.5 px-4 relative z-50">Demo by <strong>Vexo</strong> — <a href="https://vexo.ie" target="_blank" rel="noopener noreferrer" className="underline font-semibold">vexo.ie</a><button onClick={onClose} className="absolute right-3 top-1/2 -translate-y-1/2 opacity-50 hover:opacity-100"><X size={14}/></button></div>;
}
