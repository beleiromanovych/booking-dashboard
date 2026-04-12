'use client';
import Link from 'next/link';
import { Scissors, CalendarCheck, LayoutDashboard, X } from 'lucide-react';
import { useState } from 'react';

export default function Home() {
  const [bannerOpen, setBannerOpen] = useState(true);

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {bannerOpen && (
        <div className="bg-[#C8A97E] text-[#0a0a0a] text-center text-xs py-1.5 px-4 relative">
          Demo by <strong>Vexo</strong> — <a href="https://vexo.ie" target="_blank" rel="noopener noreferrer" className="underline font-semibold">vexo.ie</a>
          <button onClick={() => setBannerOpen(false)} className="absolute right-3 top-1/2 -translate-y-1/2 opacity-50 hover:opacity-100"><X size={14} /></button>
        </div>
      )}

      <div className="flex items-center justify-center min-h-[calc(100vh-30px)] px-4">
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Scissors className="w-6 h-6 text-[#C8A97E]" />
            <h1 className="font-serif text-[#C8A97E] text-3xl tracking-wide">The Strand Salon</h1>
          </div>
          <p className="text-[#a0a0a0] text-sm mb-12">Demo built by Vexo — Dublin's Web Agency</p>

          <div className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto">
            <Link
              href="/book"
              className="flex-1 bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-8 hover:border-[#C8A97E]/50 transition-all group text-center"
            >
              <CalendarCheck className="w-10 h-10 text-[#C8A97E] mx-auto mb-4 group-hover:scale-110 transition-transform" />
              <h2 className="text-white font-medium text-lg mb-1">Booking Page</h2>
              <p className="text-[#a0a0a0] text-sm">Customer-facing booking flow</p>
            </Link>

            <Link
              href="/admin"
              className="flex-1 bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-8 hover:border-[#C8A97E]/50 transition-all group text-center"
            >
              <LayoutDashboard className="w-10 h-10 text-[#C8A97E] mx-auto mb-4 group-hover:scale-110 transition-transform" />
              <h2 className="text-white font-medium text-lg mb-1">Admin Panel</h2>
              <p className="text-[#a0a0a0] text-sm">Business management dashboard</p>
            </Link>
          </div>

          <p className="text-[#a0a0a0]/40 text-xs mt-12">Powered by <span className="text-[#C8A97E]/60">Vexo</span></p>
        </div>
      </div>
    </div>
  );
}
