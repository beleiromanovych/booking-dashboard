'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Menu, X, Scissors } from 'lucide-react';

export default function PublicLayout({ children }) {
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* Demo Banner */}
      {!bannerDismissed && (
        <div className="bg-[#C8A97E] text-[#0a0a0a] text-center text-sm py-2 px-4 relative z-[60]">
          <span className="font-medium">This is a demo site built by <strong>Vexo</strong>.</span>
          {' '}Want this for your business?{' '}
          <a href="https://vexo.ie" target="_blank" rel="noopener noreferrer" className="underline font-bold">vexo.ie</a>
          <button
            onClick={() => setBannerDismissed(true)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#0a0a0a]/60 hover:text-[#0a0a0a] transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-[#0a0a0a]/95 backdrop-blur-md border-b border-[#2a2a2a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2">
              <Scissors className="w-5 h-5 text-[#C8A97E]" />
              <span className="font-serif text-[#C8A97E] text-xl tracking-wide">The Strand Salon</span>
            </Link>

            {/* Desktop nav */}
            <div className="hidden md:flex items-center gap-8">
              <Link href="/" className="text-white/70 hover:text-white transition-colors text-sm">Home</Link>
              <Link href="/services" className="text-white/70 hover:text-white transition-colors text-sm">Services</Link>
              <Link href="/account/login" className="text-white/70 hover:text-white transition-colors text-sm">Account</Link>
              <Link
                href="/book"
                className="bg-[#C8A97E] text-[#0a0a0a] px-6 py-2 rounded-md font-medium text-sm hover:bg-[#d4b88e] transition-all hover:shadow-lg hover:shadow-[#C8A97E]/20"
              >
                Book Now
              </Link>
            </div>

            {/* Mobile hamburger */}
            <button
              className="md:hidden text-white/70 hover:text-white"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          {/* Mobile menu */}
          {mobileMenuOpen && (
            <div className="md:hidden border-t border-[#2a2a2a] py-4 space-y-1">
              <Link href="/" onClick={() => setMobileMenuOpen(false)} className="block text-white/70 hover:text-white py-2.5 px-2">Home</Link>
              <Link href="/services" onClick={() => setMobileMenuOpen(false)} className="block text-white/70 hover:text-white py-2.5 px-2">Services</Link>
              <Link href="/account/login" onClick={() => setMobileMenuOpen(false)} className="block text-white/70 hover:text-white py-2.5 px-2">Account</Link>
              <Link
                href="/book"
                onClick={() => setMobileMenuOpen(false)}
                className="block bg-[#C8A97E] text-[#0a0a0a] px-6 py-2.5 rounded-md font-medium text-center mt-3"
              >
                Book Now
              </Link>
            </div>
          )}
        </div>
      </nav>

      {/* Main content */}
      <main>{children}</main>

      {/* Footer */}
      <footer className="bg-[#0a0a0a] border-t border-[#2a2a2a] pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Scissors className="w-5 h-5 text-[#C8A97E]" />
                <h3 className="font-serif text-[#C8A97E] text-xl">The Strand Salon</h3>
              </div>
              <p className="text-[#a0a0a0] text-sm leading-relaxed">
                Premium hair care in the heart of Dublin. Where style meets sophistication.
              </p>
            </div>

            <div>
              <h4 className="text-white font-medium mb-4 text-sm uppercase tracking-wider">Quick Links</h4>
              <div className="space-y-2.5">
                <Link href="/" className="block text-[#a0a0a0] hover:text-[#C8A97E] text-sm transition-colors">Home</Link>
                <Link href="/services" className="block text-[#a0a0a0] hover:text-[#C8A97E] text-sm transition-colors">Services</Link>
                <Link href="/book" className="block text-[#a0a0a0] hover:text-[#C8A97E] text-sm transition-colors">Book Now</Link>
                <Link href="/account/login" className="block text-[#a0a0a0] hover:text-[#C8A97E] text-sm transition-colors">My Account</Link>
              </div>
            </div>

            <div>
              <h4 className="text-white font-medium mb-4 text-sm uppercase tracking-wider">Contact</h4>
              <div className="space-y-2.5 text-[#a0a0a0] text-sm">
                <p>14 Grafton Street, Dublin 2</p>
                <p>+353 1 234 5678</p>
                <p>hello@strandsalon.ie</p>
              </div>
            </div>

            <div>
              <h4 className="text-white font-medium mb-4 text-sm uppercase tracking-wider">Hours</h4>
              <div className="space-y-2.5 text-[#a0a0a0] text-sm">
                <p>Monday — Saturday</p>
                <p className="text-white">9:00 AM — 7:00 PM</p>
                <p className="mt-2">Sunday</p>
                <p className="text-white">Closed</p>
              </div>
            </div>
          </div>

          <div className="border-t border-[#2a2a2a] pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-[#a0a0a0] text-xs">
              &copy; {new Date().getFullYear()} The Strand Salon. All rights reserved.
            </p>
            <p className="text-[#a0a0a0] text-xs">
              Powered by <a href="https://vexo.ie" target="_blank" rel="noopener noreferrer" className="text-[#C8A97E] hover:underline font-medium">Vexo</a> — Dublin's Web Agency
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
