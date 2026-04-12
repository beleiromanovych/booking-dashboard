'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import PublicLayout from '@/components/PublicLayout';
import { Clock, MapPin, Phone, Mail, ArrowRight } from 'lucide-react';

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 }
};

export default function HomePage() {
  const [services, setServices] = useState([]);
  const [staff, setStaff] = useState([]);

  useEffect(() => {
    fetch('/api/services').then(r => r.json()).then(d => setServices(d.data || []));
    fetch('/api/staff').then(r => r.json()).then(d => setStaff(d.data || []));
  }, []);

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(200,169,126,0.08),transparent_70%)]" />
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-[#C8A97E]/5 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 text-center px-4">
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: 'easeOut' }}>
            <p className="text-[#C8A97E] tracking-[0.3em] uppercase text-xs sm:text-sm mb-6 font-medium">Dublin's Premier Salon</p>
            <h1 className="font-serif text-5xl sm:text-7xl md:text-8xl lg:text-9xl text-white mb-4 leading-[0.9] tracking-tight">
              The Strand
            </h1>
            <h1 className="font-serif text-5xl sm:text-7xl md:text-8xl lg:text-9xl text-white mb-8 leading-[0.9] tracking-tight">
              Salon
            </h1>
            <div className="w-16 h-px bg-[#C8A97E] mx-auto mb-6" />
            <p className="text-[#a0a0a0] text-lg md:text-xl mb-10 max-w-md mx-auto font-light">
              Premium Hair in the Heart of Dublin
            </p>
            <Link
              href="/book"
              className="inline-flex items-center gap-2 bg-[#C8A97E] text-[#0a0a0a] px-10 py-4 rounded-md text-lg font-semibold hover:bg-[#d4b88e] transition-all hover:shadow-lg hover:shadow-[#C8A97E]/20 hover:gap-3"
            >
              Book Now <ArrowRight size={20} />
            </Link>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-10 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <div className="w-5 h-8 rounded-full border-2 border-[#C8A97E]/30 flex items-start justify-center p-1">
            <div className="w-1 h-2 bg-[#C8A97E]/50 rounded-full" />
          </div>
        </motion.div>
      </section>

      {/* About */}
      <section className="py-24 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div {...fadeInUp}>
            <p className="text-[#C8A97E] tracking-[0.2em] uppercase text-xs mb-4 font-medium">About Us</p>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-white mb-8">Where Style Meets Sophistication</h2>
            <p className="text-[#a0a0a0] text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
              Nestled on Dublin's iconic Grafton Street, The Strand Salon is where artistry meets expertise.
              Our team of award-winning stylists brings years of experience and a passion for creating looks
              that are uniquely you. From precision cuts to bespoke colour, every visit is a premium experience.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Services Preview */}
      <section className="py-24 px-4 bg-[#111111]">
        <div className="max-w-7xl mx-auto">
          <motion.div {...fadeInUp} className="text-center mb-16">
            <p className="text-[#C8A97E] tracking-[0.2em] uppercase text-xs mb-4 font-medium">What We Offer</p>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-white">Our Services</h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {services.slice(0, 4).map((service, i) => (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
              >
                <Link href="/book" className="block bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-6 hover:border-[#C8A97E]/40 transition-all duration-300 h-full group">
                  <div className="flex items-center gap-2 text-[#a0a0a0] text-xs mb-4">
                    <Clock size={14} />
                    <span>{service.duration_mins} mins</span>
                  </div>
                  <h3 className="text-white font-medium text-lg mb-3 group-hover:text-[#C8A97E] transition-colors">{service.name}</h3>
                  <p className="text-[#a0a0a0] text-sm mb-4 line-clamp-2">{service.description}</p>
                  <p className="text-[#C8A97E] text-2xl font-serif">&euro;{service.price}</p>
                </Link>
              </motion.div>
            ))}
          </div>

          <motion.div {...fadeInUp} className="text-center mt-10">
            <Link href="/services" className="inline-flex items-center gap-2 text-[#C8A97E] hover:gap-3 transition-all text-sm font-medium">
              View All Services <ArrowRight size={16} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Staff */}
      <section className="py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div {...fadeInUp} className="text-center mb-16">
            <p className="text-[#C8A97E] tracking-[0.2em] uppercase text-xs mb-4 font-medium">The Team</p>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-white">Meet Our Stylists</h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {staff.map((member, i) => (
              <motion.div
                key={member.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, duration: 0.5 }}
                className="text-center group"
              >
                <div className="w-36 h-36 mx-auto mb-5 rounded-full bg-gradient-to-br from-[#1a1a1a] to-[#252525] border-2 border-[#C8A97E]/20 group-hover:border-[#C8A97E]/50 transition-colors flex items-center justify-center">
                  <span className="text-[#C8A97E] text-4xl font-serif">{member.name[0]}</span>
                </div>
                <h3 className="text-white font-medium text-xl mb-1">{member.name}</h3>
                <p className="text-[#C8A97E] text-sm capitalize mb-3">{member.speciality}</p>
                <p className="text-[#a0a0a0] text-sm max-w-xs mx-auto">{member.bio}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Location */}
      <section className="py-24 px-4 bg-[#111111]">
        <div className="max-w-5xl mx-auto">
          <motion.div {...fadeInUp} className="text-center mb-16">
            <p className="text-[#C8A97E] tracking-[0.2em] uppercase text-xs mb-4 font-medium">Find Us</p>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-white">Visit Our Salon</h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <motion.div {...fadeInUp} className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-8 text-center">
              <MapPin className="w-6 h-6 text-[#C8A97E] mx-auto mb-4" />
              <h4 className="text-white font-medium mb-2">Address</h4>
              <p className="text-[#a0a0a0] text-sm">14 Grafton Street<br />Dublin 2</p>
            </motion.div>
            <motion.div {...fadeInUp} className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-8 text-center">
              <Phone className="w-6 h-6 text-[#C8A97E] mx-auto mb-4" />
              <h4 className="text-white font-medium mb-2">Contact</h4>
              <p className="text-[#a0a0a0] text-sm">+353 1 234 5678<br />hello@strandsalon.ie</p>
            </motion.div>
            <motion.div {...fadeInUp} className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-8 text-center">
              <Clock className="w-6 h-6 text-[#C8A97E] mx-auto mb-4" />
              <h4 className="text-white font-medium mb-2">Hours</h4>
              <p className="text-[#a0a0a0] text-sm">Mon — Sat: 9am — 7pm<br />Sunday: Closed</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <motion.div {...fadeInUp}>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-white mb-6">Ready for a New Look?</h2>
            <p className="text-[#a0a0a0] text-lg mb-10">Book your appointment today and let our expert team transform your hair.</p>
            <Link
              href="/book"
              className="inline-flex items-center gap-2 bg-[#C8A97E] text-[#0a0a0a] px-10 py-4 rounded-md text-lg font-semibold hover:bg-[#d4b88e] transition-all hover:shadow-lg hover:shadow-[#C8A97E]/20"
            >
              Book Your Appointment <ArrowRight size={20} />
            </Link>
          </motion.div>
        </div>
      </section>
    </PublicLayout>
  );
}
