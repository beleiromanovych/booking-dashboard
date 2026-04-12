'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import PublicLayout from '@/components/PublicLayout';
import { Clock, ArrowRight } from 'lucide-react';

export default function ServicesPage() {
  const [services, setServices] = useState([]);

  useEffect(() => {
    fetch('/api/services').then(r => r.json()).then(d => setServices(d.data || []));
  }, []);

  return (
    <PublicLayout>
      {/* Header */}
      <section className="py-20 px-4 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <p className="text-[#C8A97E] tracking-[0.2em] uppercase text-xs mb-4 font-medium">What We Offer</p>
          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl text-white mb-4">Our Services</h1>
          <p className="text-[#a0a0a0] text-lg max-w-xl mx-auto">From expert cuts to transformative colour, discover the full range of services at The Strand Salon.</p>
        </motion.div>
      </section>

      {/* Services Grid */}
      <section className="pb-24 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {services.map((service, i) => (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.5 }}
                className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-7 hover:border-[#C8A97E]/30 transition-all duration-300 group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-white font-medium text-xl mb-1 group-hover:text-[#C8A97E] transition-colors">{service.name}</h3>
                    <div className="flex items-center gap-2 text-[#a0a0a0] text-sm">
                      <Clock size={14} />
                      <span>{service.duration_mins} minutes</span>
                    </div>
                  </div>
                  <p className="text-[#C8A97E] text-3xl font-serif">&euro;{service.price}</p>
                </div>
                <p className="text-[#a0a0a0] text-sm mb-5 leading-relaxed">{service.description}</p>
                <Link
                  href={`/book?service=${service.id}`}
                  className="inline-flex items-center gap-2 text-[#C8A97E] text-sm font-medium hover:gap-3 transition-all"
                >
                  Book This Service <ArrowRight size={16} />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
