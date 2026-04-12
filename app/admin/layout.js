'use client';
import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { LayoutDashboard, CalendarCheck, CalendarDays, Users, Scissors, UserCircle, Settings, LogOut, ChevronLeft, ChevronRight } from 'lucide-react';
import { getAdminToken, adminLogout } from '@/lib/auth';

const navItems = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Bookings', href: '/admin/bookings', icon: CalendarCheck },
  { label: 'Calendar', href: '/admin/calendar', icon: CalendarDays },
  { label: 'Clients', href: '/admin/clients', icon: Users },
  { label: 'Services', href: '/admin/services', icon: Scissors },
  { label: 'Staff', href: '/admin/staff', icon: UserCircle },
  { label: 'Settings', href: '/admin/settings', icon: Settings },
];

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isAuth, setIsAuth] = useState(false);
  const [checking, setChecking] = useState(true);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (pathname === '/admin/login') {
      setChecking(false);
      return;
    }
    const token = getAdminToken();
    if (token) {
      setIsAuth(true);
    } else {
      router.push('/admin/login');
    }
    setChecking(false);
  }, [pathname, router]);

  if (pathname === '/admin/login') {
    return <div className="min-h-screen bg-[#0a0a0a]">{children}</div>;
  }

  if (checking) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#C8A97E] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuth) return null;

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex">
      {/* Sidebar */}
      <aside className={`${collapsed ? 'w-16' : 'w-64'} bg-[#0d0d0d] border-r border-[#2a2a2a] flex flex-col transition-all duration-300 flex-shrink-0`}>
        {/* Logo */}
        <div className="p-4 border-b border-[#2a2a2a]">
          {!collapsed && (
            <div>
              <h2 className="font-serif text-[#C8A97E] text-lg">The Strand Salon</h2>
              <p className="text-[#a0a0a0] text-[10px] uppercase tracking-wider mt-1">Powered by Vexo</p>
            </div>
          )}
          {collapsed && <Scissors className="w-6 h-6 text-[#C8A97E] mx-auto" />}
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-2 space-y-1">
          {navItems.map(item => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-all ${
                  isActive
                    ? 'bg-[#C8A97E]/10 text-[#C8A97E]'
                    : 'text-[#a0a0a0] hover:text-white hover:bg-[#1a1a1a]'
                }`}
              >
                <Icon size={18} />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Collapse toggle + Logout */}
        <div className="p-2 border-t border-[#2a2a2a] space-y-1">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm text-[#a0a0a0] hover:text-white hover:bg-[#1a1a1a] w-full transition-colors"
          >
            {collapsed ? <ChevronRight size={18} /> : <><ChevronLeft size={18} /><span>Collapse</span></>}
          </button>
          <button
            onClick={adminLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm text-red-400 hover:text-red-300 hover:bg-red-400/10 w-full transition-colors"
          >
            <LogOut size={18} />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <div className="p-6 lg:p-8 max-w-[1400px]">{children}</div>
      </main>
    </div>
  );
}
