'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Check, ChevronLeft, ArrowRight, Scissors,
  MapPin, Phone,
} from 'lucide-react';
import Link from 'next/link';
import BookingFlow from '@/components/BookingFlow';

function displayDateShort(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-IE', { weekday: 'short', day: 'numeric', month: 'short' });
}

export default function WidgetDemoPage() {
  const [widgetOpen, setWidgetOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [showTooltip, setShowTooltip] = useState(true);

  const closeWidget = useCallback(() => setWidgetOpen(false), []);

  useEffect(() => {
    const t = setTimeout(() => setShowTooltip(false), 4000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!widgetOpen) return;
    const onKey = (e) => { if (e.key === 'Escape') closeWidget(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [widgetOpen, closeWidget]);

  useEffect(() => {
    if (widgetOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [widgetOpen]);

  const handleBookingComplete = (booking) => {
    setTimeout(() => {
      closeWidget();
      setToast(`Booking confirmed! See you ${displayDateShort(booking.date)} at ${booking.start_time}`);
      setTimeout(() => setToast(null), 5000);
    }, 2500);
  };

  return (
    <div className="min-h-screen bg-[#050505] relative overflow-hidden">
      <div className="fixed top-10 left-4 z-[60]">
        <Link href="/" className="inline-flex items-center gap-1 text-[#ffffff73] hover:text-[#ffffff] text-xs transition-colors bg-[#000000]/70 backdrop-blur-sm px-3 py-1.5 rounded-full border border-[#ffffff12]">
          <ChevronLeft size={14} /> Back to Demo Hub
        </Link>
      </div>

      <div
        className={`transition-all duration-500 ${widgetOpen ? 'brightness-[0.4]' : ''}`}
        style={{ filter: widgetOpen ? 'blur(2px)' : 'none', pointerEvents: widgetOpen ? 'none' : 'auto' }}
      >
        <FakeSalonWebsite onBookClick={() => { setWidgetOpen(true); setShowTooltip(false); }} />
      </div>

      <AnimatePresence>
        {showTooltip && !widgetOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: [0, -6, 0] }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ y: { repeat: Infinity, duration: 1.5 }, opacity: { duration: 0.3 } }}
            className="fixed top-20 right-6 z-[60] pointer-events-none"
          >
            <div className="bg-[#ffffff] text-[#000000] text-xs font-medium px-4 py-2.5 rounded-xl max-w-[220px] text-center">
              Click &ldquo;Book Now&rdquo; to see the booking widget on your website
              <div className="absolute -bottom-1.5 right-6 w-3 h-3 bg-[#ffffff] rotate-45" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {widgetOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 z-[100]"
          onClick={closeWidget}
        />
      )}

      <AnimatePresence>
        {widgetOpen && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.15, ease: "easeOut" }}
            className="fixed top-0 right-0 bottom-0 z-[110] w-full sm:w-[480px] bg-[#000000] border-l border-[#111111] flex flex-col"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#ffffff]/20 flex-shrink-0">
              <div className="flex items-center gap-2.5">
                <Scissors className="w-4 h-4 text-[#ffffff]" />
                <span className="font-serif text-[#ffffff] text-sm">The Strand Salon</span>
              </div>
              <button onClick={closeWidget} className="text-[#ffffff73] hover:text-white p-1.5 hover:bg-[#111111] rounded-lg transition-all">
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-5">
              <BookingFlow variant="widget" onComplete={handleBookingComplete} />
            </div>

            <div className="text-center py-2.5 border-t border-[#111111] flex-shrink-0">
              <p className="text-[#ffffff40] text-[9px]">Powered by <span className="text-[#ffffff]/50">Vexo</span></p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 50, opacity: 0 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[90] bg-[#050505] border border-[#ffffff]/20 text-[#ffffff] px-5 py-3 rounded-xl text-sm flex items-center gap-2">
            <Check size={16} />{toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}


function FakeSalonWebsite({ onBookClick }) {
  return (
    <div className="min-h-screen">
      <nav className="bg-[#000000]/90 backdrop-blur-lg border-b border-[#111111] sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scissors className="w-5 h-5 text-[#ffffff]" />
            <span className="font-serif text-[#ffffff] text-lg tracking-wide">Luxury Hair Studio</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            {['Home', 'Services', 'About', 'Gallery', 'Contact'].map(l => (
              <span key={l} className="text-[#ffffff73] text-sm hover:text-white cursor-pointer transition-colors">{l}</span>
            ))}
          </div>
          <button onClick={onBookClick} className="bg-[#ffffff] text-[#000000] px-5 py-2 rounded-lg text-sm font-semibold hover:bg-[#ffffffd9] transition-colors">Book Now</button>
        </div>
      </nav>

      <section className="relative h-[85vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[#000000]" />
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle at 25% 25%, #ffffff 1px, transparent 1px), radial-gradient(circle at 75% 75%, #ffffff 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
        <div className="relative text-center max-w-3xl mx-auto px-6">
          <p className="text-[#ffffff] text-xs uppercase tracking-[0.3em] font-medium mb-6">Dublin City Centre</p>
          <h1 className="font-serif text-5xl md:text-7xl text-white leading-tight mb-6">Where Every Visit<br />is an <span className="text-[#ffffff]">Experience</span></h1>
          <p className="text-[#ffffff73] text-lg mb-10 max-w-lg mx-auto">Premium hair salon specialising in colour, cut, and transformative treatments.</p>
          <button onClick={onBookClick} className="bg-[#ffffff] text-[#000000] px-10 py-4 rounded-xl text-base font-semibold hover:bg-[#ffffffd9] transition-colors inline-flex items-center gap-2">
            Book Your Appointment <ArrowRight size={18} />
          </button>
        </div>
      </section>

      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <p className="text-[#ffffff] text-xs uppercase tracking-[0.3em] font-medium text-center mb-3">Our Services</p>
          <h2 className="font-serif text-3xl text-white text-center mb-12">Tailored to You</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: 'Cut & Style', desc: 'Precision cutting and professional styling for every hair type.', price: '55', time: '60 min' },
              { name: 'Colour Services', desc: 'From balayage to full head colour — expert colour that lasts.', price: '85+', time: '90-150 min' },
              { name: 'Treatments', desc: 'Deep conditioning, keratin smoothing, and scalp therapies.', price: '45+', time: '30-120 min' },
            ].map(s => (
              <div key={s.name} className="bg-[#0b0b0b] border border-[#111111] rounded-2xl p-8 text-center group hover:border-[#ffffff]/20 transition-all">
                <h3 className="text-white font-serif text-xl mb-2">{s.name}</h3>
                <p className="text-[#ffffff59] text-sm mb-4 leading-relaxed">{s.desc}</p>
                <p className="text-[#ffffff] font-serif text-2xl mb-1">&euro;{s.price}</p>
                <p className="text-[#ffffff59] text-xs">{s.time}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            <button onClick={onBookClick} className="text-[#ffffff] text-sm font-medium hover:underline inline-flex items-center gap-1">View all services &amp; book <ArrowRight size={14} /></button>
          </div>
        </div>
      </section>

      <section className="py-20 px-6 bg-[#050505]">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-16 items-center">
          <div>
            <p className="text-[#ffffff] text-xs uppercase tracking-[0.3em] font-medium mb-3">About Us</p>
            <h2 className="font-serif text-3xl text-white mb-4">A Studio Built on Craft</h2>
            <p className="text-[#ffffff73] text-sm leading-relaxed mb-4">Located in the heart of Dublin, Luxury Hair Studio has been transforming hair and boosting confidence since 2018.</p>
            <p className="text-[#ffffff73] text-sm leading-relaxed">Every visit starts with a thorough consultation — because your hair deserves more than a one-size-fits-all approach.</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[{ n: '3,500+', l: 'Happy Clients' }, { n: '8+', l: 'Years Experience' }, { n: '4.9\u2605', l: 'Google Rating' }, { n: '15+', l: 'Services Offered' }].map(s => (
              <div key={s.l} className="bg-[#0b0b0b] border border-[#111111] rounded-xl p-5 text-center">
                <p className="text-[#ffffff] font-serif text-2xl mb-1">{s.n}</p>
                <p className="text-[#ffffff59] text-xs">{s.l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="py-12 px-6 border-t border-[#111111]">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <Scissors className="w-4 h-4 text-[#ffffff]" />
            <span className="font-serif text-[#ffffff] text-sm">Luxury Hair Studio</span>
          </div>
          <div className="flex items-center gap-6 text-[#ffffff59] text-xs">
            <span className="flex items-center gap-1"><MapPin size={12} />Grafton Street, Dublin 2</span>
            <span className="flex items-center gap-1"><Phone size={12} />01 234 5678</span>
          </div>
          <p className="text-[#ffffff40] text-[10px]">Powered by <span className="text-[#ffffff]/40">Vexo</span></p>
        </div>
      </footer>
    </div>
  );
}
