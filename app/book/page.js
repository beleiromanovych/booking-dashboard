'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import PublicLayout from '@/components/PublicLayout';
import { Check, Clock, ChevronLeft, ChevronRight, User, Calendar, ArrowRight, Loader2, CheckCircle2 } from 'lucide-react';

function formatDateStr(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDisplayDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-IE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

const stepVariants = {
  enter: { opacity: 0, x: 30 },
  center: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -30 }
};

export default function BookPage() {
  const searchParams = useSearchParams();
  const preSelectedService = searchParams.get('service');

  const [step, setStep] = useState(1);
  const [services, setServices] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [formData, setFormData] = useState({ firstName: '', lastName: '', email: '', phone: '' });
  const [createAccount, setCreateAccount] = useState(false);
  const [password, setPassword] = useState('');
  const [booking, setBooking] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/services').then(r => r.json()).then(d => {
      const svcs = d.data || [];
      setServices(svcs);
      if (preSelectedService) {
        const found = svcs.find(s => s.id === preSelectedService);
        if (found) { setSelectedService(found); setStep(2); }
      }
    });
    fetch('/api/staff').then(r => r.json()).then(d => setStaffList(d.data || []));
  }, [preSelectedService]);

  const fetchSlots = useCallback(async (date) => {
    if (!selectedService || !selectedStaff) return;
    setLoadingSlots(true);
    setAvailableSlots([]);
    setSelectedTime(null);
    try {
      const params = new URLSearchParams({
        date: formatDateStr(date),
        service_id: selectedService.id,
        staff_id: selectedStaff.id || 'any'
      });
      const res = await fetch(`/api/availability?${params}`);
      const data = await res.json();
      setAvailableSlots(data.slots || []);
    } catch (e) {
      console.error(e);
    }
    setLoadingSlots(false);
  }, [selectedService, selectedStaff]);

  useEffect(() => {
    if (selectedDate && selectedService && selectedStaff) {
      fetchSlots(selectedDate);
    }
  }, [selectedDate, fetchSlots, selectedService, selectedStaff]);

  const handleConfirmBooking = async () => {
    setSubmitting(true);
    setError('');
    try {
      const timeSlot = availableSlots.find(s => s.time === selectedTime);
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: selectedService.id,
          staff_id: selectedStaff.id === 'any' ? (timeSlot?.staff_id || 'any') : selectedStaff.id,
          date: formatDateStr(selectedDate),
          start_time: selectedTime,
          customer: { ...formData, create_account: createAccount, password: createAccount ? password : undefined }
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Booking failed');
      setBooking(data.data);
      setStep(6);
    } catch (e) {
      setError(e.message);
    }
    setSubmitting(false);
  };

  const stepLabels = ['Service', 'Stylist', 'Date & Time', 'Details', 'Confirm', 'Booked'];

  const canProceed = () => {
    if (step === 1) return !!selectedService;
    if (step === 2) return !!selectedStaff;
    if (step === 3) return !!selectedDate && !!selectedTime;
    if (step === 4) return formData.firstName && formData.lastName && formData.email && formData.phone;
    return true;
  };

  return (
    <PublicLayout>
      <div className="min-h-[80vh] py-12 px-4">
        <div className="max-w-3xl mx-auto">
          {/* Progress */}
          <div className="flex items-center justify-center mb-12">
            {stepLabels.map((label, i) => (
              <div key={i} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-all ${
                    step > i + 1 ? 'bg-[#C8A97E] text-[#0a0a0a]' :
                    step === i + 1 ? 'bg-[#C8A97E] text-[#0a0a0a]' :
                    'bg-[#1a1a1a] text-[#a0a0a0] border border-[#2a2a2a]'
                  }`}>
                    {step > i + 1 ? <Check size={14} /> : i + 1}
                  </div>
                  <span className={`text-[10px] mt-1.5 hidden sm:block ${step >= i + 1 ? 'text-[#C8A97E]' : 'text-[#a0a0a0]/50'}`}>{label}</span>
                </div>
                {i < stepLabels.length - 1 && (
                  <div className={`w-6 sm:w-12 h-px mx-1 sm:mx-2 ${step > i + 1 ? 'bg-[#C8A97E]' : 'bg-[#2a2a2a]'}`} />
                )}
              </div>
            ))}
          </div>

          {/* Steps */}
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              variants={stepVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3 }}
            >
              {/* Step 1: Select Service */}
              {step === 1 && (
                <div>
                  <h2 className="font-serif text-3xl text-white text-center mb-2">Select a Service</h2>
                  <p className="text-[#a0a0a0] text-center mb-8">Choose the service you'd like to book</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {services.map(service => (
                      <button
                        key={service.id}
                        onClick={() => setSelectedService(service)}
                        className={`text-left p-5 rounded-lg border transition-all duration-200 ${
                          selectedService?.id === service.id
                            ? 'bg-[#C8A97E]/10 border-[#C8A97E] ring-1 ring-[#C8A97E]'
                            : 'bg-[#1a1a1a] border-[#2a2a2a] hover:border-[#C8A97E]/40'
                        }`}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="text-white font-medium">{service.name}</h3>
                          {selectedService?.id === service.id && <Check size={18} className="text-[#C8A97E] flex-shrink-0" />}
                        </div>
                        <div className="flex items-center gap-3 text-sm">
                          <span className="text-[#a0a0a0] flex items-center gap-1"><Clock size={13} /> {service.duration_mins} mins</span>
                          <span className="text-[#C8A97E] font-serif text-lg">&euro;{service.price}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 2: Select Staff */}
              {step === 2 && (
                <div>
                  <h2 className="font-serif text-3xl text-white text-center mb-2">Choose Your Stylist</h2>
                  <p className="text-[#a0a0a0] text-center mb-8">Select who you'd like to see</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* No preference option */}
                    <button
                      onClick={() => setSelectedStaff({ id: 'any', name: 'No Preference', speciality: 'auto-assigned', bio: 'We\'ll match you with the best available stylist for your chosen service.' })}
                      className={`text-left p-5 rounded-lg border transition-all duration-200 ${
                        selectedStaff?.id === 'any'
                          ? 'bg-[#C8A97E]/10 border-[#C8A97E] ring-1 ring-[#C8A97E]'
                          : 'bg-[#1a1a1a] border-[#2a2a2a] hover:border-[#C8A97E]/40'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-full bg-[#2a2a2a] flex items-center justify-center flex-shrink-0">
                          <User size={22} className="text-[#a0a0a0]" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-white font-medium">No Preference</h3>
                            {selectedStaff?.id === 'any' && <Check size={16} className="text-[#C8A97E]" />}
                          </div>
                          <p className="text-[#a0a0a0] text-sm">Best available stylist</p>
                        </div>
                      </div>
                    </button>
                    {staffList.map(member => (
                      <button
                        key={member.id}
                        onClick={() => setSelectedStaff(member)}
                        className={`text-left p-5 rounded-lg border transition-all duration-200 ${
                          selectedStaff?.id === member.id
                            ? 'bg-[#C8A97E]/10 border-[#C8A97E] ring-1 ring-[#C8A97E]'
                            : 'bg-[#1a1a1a] border-[#2a2a2a] hover:border-[#C8A97E]/40'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#1a1a1a] to-[#252525] border border-[#C8A97E]/20 flex items-center justify-center flex-shrink-0">
                            <span className="text-[#C8A97E] text-xl font-serif">{member.name[0]}</span>
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-white font-medium">{member.name}</h3>
                              {selectedStaff?.id === member.id && <Check size={16} className="text-[#C8A97E]" />}
                            </div>
                            <p className="text-[#C8A97E] text-sm capitalize">{member.speciality}</p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 3: Date & Time */}
              {step === 3 && (
                <div>
                  <h2 className="font-serif text-3xl text-white text-center mb-2">Pick a Date & Time</h2>
                  <p className="text-[#a0a0a0] text-center mb-8">Choose when you'd like to visit</p>
                  <MiniCalendar selectedDate={selectedDate} onSelectDate={(d) => { setSelectedDate(d); setSelectedTime(null); }} />
                  {selectedDate && (
                    <div className="mt-8">
                      <h3 className="text-white text-sm font-medium mb-4 text-center">
                        Available times for {selectedDate.toLocaleDateString('en-IE', { weekday: 'long', day: 'numeric', month: 'long' })}
                      </h3>
                      {loadingSlots ? (
                        <div className="flex justify-center py-8">
                          <Loader2 className="w-6 h-6 text-[#C8A97E] animate-spin" />
                        </div>
                      ) : availableSlots.length === 0 ? (
                        <p className="text-[#a0a0a0] text-center py-6">No available slots for this date. Try another day.</p>
                      ) : (
                        <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-w-lg mx-auto">
                          {availableSlots.map(slot => (
                            <button
                              key={slot.time}
                              onClick={() => setSelectedTime(slot.time)}
                              className={`py-2.5 px-2 rounded-md text-sm font-medium transition-all ${
                                selectedTime === slot.time
                                  ? 'bg-[#C8A97E] text-[#0a0a0a]'
                                  : 'bg-[#1a1a1a] text-white border border-[#2a2a2a] hover:border-[#C8A97E]/50'
                              }`}
                            >
                              {slot.time}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Step 4: Details */}
              {step === 4 && (
                <div>
                  <h2 className="font-serif text-3xl text-white text-center mb-2">Your Details</h2>
                  <p className="text-[#a0a0a0] text-center mb-8">Tell us a bit about yourself</p>
                  <div className="max-w-md mx-auto space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[#a0a0a0] text-sm mb-1.5">First Name</label>
                        <input
                          type="text"
                          value={formData.firstName}
                          onChange={e => setFormData(p => ({ ...p, firstName: e.target.value }))}
                          className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-4 py-3 text-white text-sm focus:outline-none focus:border-[#C8A97E] focus:ring-1 focus:ring-[#C8A97E] transition-colors"
                          placeholder="Aoife"
                        />
                      </div>
                      <div>
                        <label className="block text-[#a0a0a0] text-sm mb-1.5">Last Name</label>
                        <input
                          type="text"
                          value={formData.lastName}
                          onChange={e => setFormData(p => ({ ...p, lastName: e.target.value }))}
                          className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-4 py-3 text-white text-sm focus:outline-none focus:border-[#C8A97E] focus:ring-1 focus:ring-[#C8A97E] transition-colors"
                          placeholder="Murphy"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[#a0a0a0] text-sm mb-1.5">Email</label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={e => setFormData(p => ({ ...p, email: e.target.value }))}
                        className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-4 py-3 text-white text-sm focus:outline-none focus:border-[#C8A97E] focus:ring-1 focus:ring-[#C8A97E] transition-colors"
                        placeholder="aoife@email.com"
                      />
                    </div>
                    <div>
                      <label className="block text-[#a0a0a0] text-sm mb-1.5">Phone</label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={e => setFormData(p => ({ ...p, phone: e.target.value }))}
                        className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-4 py-3 text-white text-sm focus:outline-none focus:border-[#C8A97E] focus:ring-1 focus:ring-[#C8A97E] transition-colors"
                        placeholder="+353 87 123 4567"
                      />
                    </div>
                    <div className="pt-2">
                      <label className="flex items-center gap-3 cursor-pointer">
                        <div
                          onClick={() => setCreateAccount(!createAccount)}
                          className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors cursor-pointer ${
                            createAccount ? 'bg-[#C8A97E] border-[#C8A97E]' : 'border-[#2a2a2a] hover:border-[#C8A97E]/50'
                          }`}
                        >
                          {createAccount && <Check size={12} className="text-[#0a0a0a]" />}
                        </div>
                        <span className="text-white text-sm">Create an account to manage bookings</span>
                      </label>
                    </div>
                    {createAccount && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                        <label className="block text-[#a0a0a0] text-sm mb-1.5">Password</label>
                        <input
                          type="password"
                          value={password}
                          onChange={e => setPassword(e.target.value)}
                          className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-4 py-3 text-white text-sm focus:outline-none focus:border-[#C8A97E] focus:ring-1 focus:ring-[#C8A97E] transition-colors"
                          placeholder="Choose a password"
                        />
                      </motion.div>
                    )}
                  </div>
                </div>
              )}

              {/* Step 5: Confirmation */}
              {step === 5 && (
                <div>
                  <h2 className="font-serif text-3xl text-white text-center mb-2">Confirm Your Booking</h2>
                  <p className="text-[#a0a0a0] text-center mb-8">Review your appointment details</p>
                  <div className="max-w-md mx-auto bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg overflow-hidden">
                    <div className="p-6 space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-[#a0a0a0] text-sm">Service</span>
                        <span className="text-white font-medium">{selectedService?.name}</span>
                      </div>
                      <div className="h-px bg-[#2a2a2a]" />
                      <div className="flex justify-between items-center">
                        <span className="text-[#a0a0a0] text-sm">Stylist</span>
                        <span className="text-white font-medium">{selectedStaff?.name}{selectedStaff?.id === 'any' ? ' (Auto-assigned)' : ''}</span>
                      </div>
                      <div className="h-px bg-[#2a2a2a]" />
                      <div className="flex justify-between items-center">
                        <span className="text-[#a0a0a0] text-sm">Date</span>
                        <span className="text-white font-medium">{selectedDate && formatDisplayDate(formatDateStr(selectedDate))}</span>
                      </div>
                      <div className="h-px bg-[#2a2a2a]" />
                      <div className="flex justify-between items-center">
                        <span className="text-[#a0a0a0] text-sm">Time</span>
                        <span className="text-white font-medium">{selectedTime}</span>
                      </div>
                      <div className="h-px bg-[#2a2a2a]" />
                      <div className="flex justify-between items-center">
                        <span className="text-[#a0a0a0] text-sm">Duration</span>
                        <span className="text-white font-medium">{selectedService?.duration_mins} mins</span>
                      </div>
                      <div className="h-px bg-[#2a2a2a]" />
                      <div className="flex justify-between items-center">
                        <span className="text-[#a0a0a0] text-sm">Name</span>
                        <span className="text-white font-medium">{formData.firstName} {formData.lastName}</span>
                      </div>
                      <div className="h-px bg-[#2a2a2a]" />
                      <div className="flex justify-between items-center">
                        <span className="text-[#a0a0a0] text-sm">Email</span>
                        <span className="text-white font-medium">{formData.email}</span>
                      </div>
                    </div>
                    <div className="bg-[#151515] p-6 flex justify-between items-center">
                      <span className="text-[#a0a0a0]">Total</span>
                      <span className="text-[#C8A97E] text-3xl font-serif">&euro;{selectedService?.price}</span>
                    </div>
                  </div>
                  {error && <p className="text-red-400 text-center mt-4 text-sm">{error}</p>}
                </div>
              )}

              {/* Step 6: Success */}
              {step === 6 && booking && (
                <div className="text-center">
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200 }}>
                    <CheckCircle2 className="w-20 h-20 text-[#C8A97E] mx-auto mb-6" />
                  </motion.div>
                  <h2 className="font-serif text-4xl text-white mb-2">Booking Confirmed!</h2>
                  <p className="text-[#a0a0a0] mb-6">We've sent a confirmation to your email</p>

                  <div className="inline-block bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg px-6 py-3 mb-8">
                    <p className="text-[#a0a0a0] text-xs uppercase tracking-wider mb-1">Reference Number</p>
                    <p className="text-[#C8A97E] text-2xl font-mono font-bold">{booking.reference}</p>
                  </div>

                  <div className="max-w-sm mx-auto bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-6 text-left space-y-3 mb-8">
                    <div className="flex justify-between">
                      <span className="text-[#a0a0a0] text-sm">Service</span>
                      <span className="text-white text-sm">{booking.service_name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#a0a0a0] text-sm">Stylist</span>
                      <span className="text-white text-sm">{booking.staff_name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#a0a0a0] text-sm">Date & Time</span>
                      <span className="text-white text-sm">{formatDisplayDate(booking.date)} at {booking.start_time}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#a0a0a0] text-sm">Price</span>
                      <span className="text-[#C8A97E] font-serif text-lg">&euro;{booking.service_price}</span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    {createAccount && (
                      <Link href="/account/dashboard" className="bg-[#1a1a1a] border border-[#2a2a2a] text-white px-6 py-3 rounded-md text-sm font-medium hover:border-[#C8A97E]/40 transition-colors">
                        View My Bookings
                      </Link>
                    )}
                    <button
                      onClick={() => { setStep(1); setSelectedService(null); setSelectedStaff(null); setSelectedDate(null); setSelectedTime(null); setBooking(null); setFormData({ firstName: '', lastName: '', email: '', phone: '' }); }}
                      className="bg-[#C8A97E] text-[#0a0a0a] px-6 py-3 rounded-md text-sm font-semibold hover:bg-[#d4b88e] transition-colors"
                    >
                      Book Another Appointment
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navigation Buttons */}
          {step < 6 && (
            <div className="flex justify-between mt-10 max-w-md mx-auto">
              {step > 1 ? (
                <button
                  onClick={() => setStep(s => s - 1)}
                  className="text-[#a0a0a0] hover:text-white transition-colors text-sm flex items-center gap-1"
                >
                  <ChevronLeft size={16} /> Back
                </button>
              ) : <div />}

              {step < 5 ? (
                <button
                  disabled={!canProceed()}
                  onClick={() => setStep(s => s + 1)}
                  className="bg-[#C8A97E] text-[#0a0a0a] px-8 py-3 rounded-md text-sm font-semibold hover:bg-[#d4b88e] transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  Next <ArrowRight size={16} />
                </button>
              ) : step === 5 ? (
                <button
                  onClick={handleConfirmBooking}
                  disabled={submitting}
                  className="bg-[#C8A97E] text-[#0a0a0a] px-8 py-3 rounded-md text-sm font-semibold hover:bg-[#d4b88e] transition-all disabled:opacity-50 flex items-center gap-2"
                >
                  {submitting ? <><Loader2 size={16} className="animate-spin" /> Confirming...</> : <>Confirm Booking <Check size={16} />\</>}
                </button>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </PublicLayout>
  );
}

// Mini Calendar Component
function MiniCalendar({ selectedDate, onSelectDate }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startDow = firstDay.getDay();
  const startOffset = startDow === 0 ? 6 : startDow - 1;
  const totalDays = lastDay.getDate();

  const days = [];
  for (let i = 0; i < startOffset; i++) days.push(null);
  for (let d = 1; d <= totalDays; d++) days.push(new Date(year, month, d));

  const isDisabled = (date) => {
    if (!date) return true;
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    if (d < today) return true;
    if (d.getDay() === 0) return true;
    return false;
  };

  const isSelected = (date) => {
    if (!date || !selectedDate) return false;
    return date.toDateString() === selectedDate.toDateString();
  };

  const isToday = (date) => {
    if (!date) return false;
    return date.toDateString() === today.toDateString();
  };

  const prevMonth = () => setCurrentMonth(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentMonth(new Date(year, month + 1, 1));

  const canGoPrev = new Date(year, month, 1) > today;

  return (
    <div className="max-w-sm mx-auto">
      <div className="flex items-center justify-between mb-4">
        <button onClick={prevMonth} disabled={!canGoPrev} className="p-2 text-[#a0a0a0] hover:text-white disabled:opacity-20 disabled:cursor-not-allowed transition-colors">
          <ChevronLeft size={20} />
        </button>
        <span className="text-white font-medium">
          {currentMonth.toLocaleDateString('en-IE', { month: 'long', year: 'numeric' })}
        </span>
        <button onClick={nextMonth} className="p-2 text-[#a0a0a0] hover:text-white transition-colors">
          <ChevronRight size={20} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
          <div key={d} className="text-center text-[#a0a0a0] text-xs py-2 font-medium">{d}</div>
        ))}
        {days.map((date, i) => (
          <button
            key={i}
            disabled={isDisabled(date)}
            onClick={() => date && !isDisabled(date) && onSelectDate(date)}
            className={`py-2.5 rounded-md text-sm transition-all ${
              !date ? 'invisible' : ''
            } ${
              isDisabled(date) ? 'text-[#a0a0a0]/20 cursor-not-allowed' : 'text-white hover:bg-[#C8A97E]/20 cursor-pointer'
            } ${
              isSelected(date) ? 'bg-[#C8A97E] text-[#0a0a0a] font-bold hover:bg-[#C8A97E]' : ''
            } ${
              isToday(date) && !isSelected(date) ? 'ring-1 ring-[#C8A97E]/50' : ''
            }`}
          >
            {date?.getDate()}
          </button>
        ))}
      </div>
    </div>
  );
}
