'use client';
import { useRouter } from 'next/navigation';
import { Calendar, LayoutDashboard, ArrowRight, Scissors, Globe } from 'lucide-react';
import { motion } from 'framer-motion';
import { GlowCard } from '@/components/ui/spotlight-card';

export default function Home() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#000000] flex flex-col items-center justify-center px-4 py-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-14"
      >
        <h1 className="font-serif text-4xl md:text-5xl font-bold text-[#ffffff] mb-3">Vexo</h1>
        <p className="text-[#ffffff73] text-lg max-w-lg mx-auto leading-relaxed">
          Interactive Demo &mdash; See exactly what your business would get
        </p>
      </motion.div>

      <div className="flex flex-col md:flex-row items-center justify-center gap-6 mb-16 w-full max-w-[700px]">
        {[
          {
            icon: Calendar,
            title: 'Customer Booking Page',
            description: 'The full booking experience your clients use — service selection, stylist choice, date and time picker.',
            button: 'View Booking Page',
            href: '/book',
          },
          {
            icon: LayoutDashboard,
            title: 'Business Admin Panel',
            description: 'Your complete management dashboard — bookings, calendar, clients, insights and more.',
            button: 'View Admin Panel',
            href: '/admin',
          },
        ].map((card, i) => (
          <motion.div
            key={card.href}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.12, duration: 0.5 }}
            className="hover:-translate-y-1 hover:shadow-2xl transition-all duration-300 w-full md:w-auto"
          >
            <GlowCard glowColor="orange" customSize width={320} height={380}>
              <div className="flex flex-col h-full p-7">
                <div className="mb-5">
                  <card.icon size={48} className="text-[#ffffff]" strokeWidth={1.5} />
                </div>
                <h2 className="text-white text-2xl font-bold mb-2">{card.title}</h2>
                <p className="text-[#ffffff73] text-sm leading-relaxed flex-1">{card.description}</p>
                <button
                  onClick={() => router.push(card.href)}
                  className="mt-6 w-full bg-[#ffffff] text-[#000000] py-3 rounded-xl text-sm font-semibold hover:bg-[#ffffffd9] transition-colors flex items-center justify-center gap-2"
                >
                  {card.button} <ArrowRight size={14} />
                </button>
              </div>
            </GlowCard>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.5 }}
        className="w-full max-w-3xl mb-16"
      >
        <div className="text-center mb-8">
          <h2 className="font-serif text-2xl text-white mb-2">Also included: Website Booking Widget</h2>
          <p className="text-[#ffffff73] text-sm">The booking system lives inside YOUR website &mdash; your branding, your domain</p>
        </div>

        <div className="bg-[#050505] border border-[#ffffff12] rounded-2xl overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-2.5 bg-[#111111] border-b border-[#ffffff12]">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-[#ffffff33]" />
              <div className="w-3 h-3 rounded-full bg-[#ffffff33]" />
              <div className="w-3 h-3 rounded-full bg-[#ffffff33]" />
            </div>
            <div className="flex-1 mx-8">
              <div className="bg-[#000000] border border-[#ffffff12] rounded-md px-3 py-1 text-[10px] text-[#ffffff59] text-center">yoursalon.ie</div>
            </div>
          </div>

          <div className="relative h-[280px] flex">
            <div className="flex-1 p-6 flex flex-col justify-center opacity-40 blur-[1px]">
              <div className="flex items-center gap-2 mb-6">
                <Scissors size={16} className="text-[#ffffff]" />
                <span className="font-serif text-[#ffffff] text-sm">Your Salon Name</span>
              </div>
              <div className="h-3 bg-[#ffffff12] rounded w-3/4 mb-3" />
              <div className="h-3 bg-[#ffffff12] rounded w-1/2 mb-3" />
              <div className="h-3 bg-[#ffffff12] rounded w-2/3 mb-6" />
              <div className="h-8 bg-[#ffffff12] rounded w-32" />
            </div>

            <div className="w-[220px] bg-[#000000] border-l border-[#ffffff]/30 p-4 flex flex-col">
              <div className="flex items-center gap-1.5 mb-3 pb-2.5 border-b border-[#ffffff]/20">
                <Scissors size={10} className="text-[#ffffff]" />
                <span className="font-serif text-[#ffffff] text-[10px]">Book Appointment</span>
              </div>
              <div className="flex gap-1 mb-3 justify-center">
                {[1, 2, 3, 4, 5].map(n => (
                  <div key={n} className={`w-1.5 h-1.5 rounded-full ${n === 1 ? 'bg-[#ffffff]' : 'bg-[#ffffff12]'}`} />
                ))}
              </div>
              <div className="h-2 bg-[#111111] rounded w-3/4 mb-2" />
              <div className="h-2 bg-[#111111] rounded w-1/2 mb-3" />
              <div className="space-y-1.5 flex-1">
                {['Cut & Blow Dry', 'Balayage', 'Root Colour'].map(s => (
                  <div key={s} className="bg-[#111111] border border-[#ffffff12] rounded-lg px-2.5 py-1.5 flex justify-between items-center">
                    <span className="text-white text-[8px]">{s}</span>
                    <span className="text-[#ffffff] text-[8px] font-serif">&euro;55</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="absolute left-1/2 top-1/2 -translate-y-1/2 -translate-x-[120px] hidden md:block">
              <div className="bg-[#000000]/80 backdrop-blur px-2.5 py-1 rounded text-[10px] text-[#ffffff73] border border-[#ffffff12] whitespace-nowrap">
                &larr; Your website stays visible
              </div>
            </div>
            <div className="absolute right-[230px] top-8 hidden md:block">
              <div className="bg-[#ffffff]/10 backdrop-blur px-2.5 py-1 rounded text-[10px] text-[#ffffff] border border-[#ffffff]/20 whitespace-nowrap">
                Booking widget slides in &rarr;
              </div>
            </div>
          </div>
        </div>

        <div className="text-center mt-6">
          <button
            onClick={() => router.push('/widget-demo')}
            className="border border-[#ffffff] text-[#ffffff] px-8 py-3 rounded-xl text-sm font-semibold hover:bg-[#ffffff]/10 transition-colors inline-flex items-center gap-2"
          >
            <Globe size={16} /> See Widget Demo
          </button>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="text-center"
      >
        <p className="text-[#ffffff73] text-sm mb-2">Want this for your business?</p>
        <a href="mailto:hello@vexo.ie" className="text-[#ffffff] text-lg font-serif hover:underline">hello@vexo.ie</a>
        <p className="text-[#ffffff40] text-xs mt-6">Built by Vexo &mdash; Dublin, Ireland</p>
      </motion.div>
    </div>
  );
}
