'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Clock, ChevronLeft, ChevronRight, User, ArrowRight, Loader2, CheckCircle2, X, Scissors } from 'lucide-react';

function fmtDate(d) { return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
function displayDate(s) { const [y,m,d]=s.split('-').map(Number); return new Date(y,m-1,d).toLocaleDateString('en-IE',{weekday:'long',day:'numeric',month:'long',year:'numeric'}); }

export default function BookPage() {
  const [bannerOpen, setBannerOpen] = useState(true);
  const [step, setStep] = useState(1);
  const [services, setServices] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [selService, setSelService] = useState(null);
  const [selStaff, setSelStaff] = useState(null);
  const [selDate, setSelDate] = useState(null);
  const [selTime, setSelTime] = useState(null);
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '' });
  const [booking, setBooking] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/services').then(r=>r.json()).then(d=>setServices(d.data||[]));
    fetch('/api/staff').then(r=>r.json()).then(d=>setStaffList(d.data||[]));
  }, []);

  const fetchSlots = useCallback(async (date) => {
    if (!selService || !selStaff) return;
    setLoadingSlots(true); setSlots([]); setSelTime(null);
    const p = new URLSearchParams({ date: fmtDate(date), service_id: selService.id, staff_id: selStaff.id || 'any' });
    const r = await fetch(`/api/availability?${p}`); const d = await r.json();
    setSlots(d.slots || []); setLoadingSlots(false);
  }, [selService, selStaff]);

  useEffect(() => { if (selDate) fetchSlots(selDate); }, [selDate, fetchSlots]);

  const confirm = async () => {
    setSubmitting(true); setError('');
    try {
      const slot = slots.find(s => s.time === selTime);
      const res = await fetch('/api/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ service_id: selService.id, staff_id: selStaff.id === 'any' ? (slot?.staff_id || 'any') : selStaff.id, date: fmtDate(selDate), start_time: selTime, customer: form })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      setBooking(data.data); setStep(6);
    } catch (e) { setError(e.message); }
    setSubmitting(false);
  };

  const labels = ['Service', 'Stylist', 'Date & Time', 'Details', 'Confirm'];
  const canNext = () => {
    if (step===1) return !!selService;
    if (step===2) return !!selStaff;
    if (step===3) return !!selDate && !!selTime;
    if (step===4) return form.firstName && form.lastName && form.email;
    return true;
  };

  const reset = () => { setStep(1); setSelService(null); setSelStaff(null); setSelDate(null); setSelTime(null); setBooking(null); setForm({firstName:'',lastName:'',email:''}); };

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* Banner */}
      {bannerOpen && (
        <div className="bg-[#C8A97E] text-[#0a0a0a] text-center text-xs py-1.5 px-4 relative">
          Demo by <strong>Vexo</strong> — <a href="https://vexo.ie" target="_blank" rel="noopener noreferrer" className="underline font-semibold">vexo.ie</a>
          <button onClick={()=>setBannerOpen(false)} className="absolute right-3 top-1/2 -translate-y-1/2 opacity-50 hover:opacity-100"><X size={14}/></button>
        </div>
      )}

      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-1">
            <Scissors className="w-5 h-5 text-[#C8A97E]" />
            <span className="font-serif text-[#C8A97E] text-xl tracking-wide">The Strand Salon</span>
          </div>
          {step <= 5 && <p className="text-[#a0a0a0] text-xs">Book your appointment</p>}
        </div>

        {/* Progress — only show for steps 1-5 */}
        {step <= 5 && (
          <div className="flex items-center justify-center mb-10">
            {labels.map((l, i) => (
              <div key={i} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-all ${
                    step > i+1 ? 'bg-[#C8A97E] text-[#0a0a0a]' : step === i+1 ? 'bg-[#C8A97E] text-[#0a0a0a]' : 'bg-[#1a1a1a] text-[#a0a0a0] border border-[#2a2a2a]'
                  }`}>{step > i+1 ? <Check size={14}/> : i+1}</div>
                  <span className={`text-[10px] mt-1 hidden sm:block ${step >= i+1 ? 'text-[#C8A97E]' : 'text-[#a0a0a0]/40'}`}>{l}</span>
                </div>
                {i < labels.length-1 && <div className={`w-8 sm:w-14 h-px mx-1 ${step > i+1 ? 'bg-[#C8A97E]' : 'bg-[#2a2a2a]'}`}/>}
              </div>
            ))}
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{opacity:0,x:20}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-20}} transition={{duration:0.25}}>

            {/* Step 1: Service */}
            {step === 1 && (
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl text-white text-center mb-6">Pick a Service</h2>
                <div className="grid grid-cols-2 gap-3">
                  {services.map(s => (
                    <button key={s.id} onClick={()=>setSelService(s)} className={`text-left p-5 rounded-lg border transition-all ${selService?.id===s.id ? 'bg-[#C8A97E]/10 border-[#C8A97E] ring-1 ring-[#C8A97E]' : 'bg-[#1a1a1a] border-[#2a2a2a] hover:border-[#C8A97E]/40'}`}>
                      <h3 className="text-white font-medium text-sm sm:text-base mb-2">{s.name}</h3>
                      <div className="flex items-center justify-between">
                        <span className="text-[#a0a0a0] text-xs flex items-center gap-1"><Clock size={12}/>{s.duration_mins}min</span>
                        <span className="text-[#C8A97E] font-serif text-lg">€{s.price}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 2: Staff */}
            {step === 2 && (
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl text-white text-center mb-6">Pick a Stylist</h2>
                <div className="space-y-3">
                  <button onClick={()=>setSelStaff({id:'any',name:'No Preference',speciality:'Best available'})} className={`w-full text-left p-4 rounded-lg border flex items-center gap-4 transition-all ${selStaff?.id==='any' ? 'bg-[#C8A97E]/10 border-[#C8A97E] ring-1 ring-[#C8A97E]' : 'bg-[#1a1a1a] border-[#2a2a2a] hover:border-[#C8A97E]/40'}`}>
                    <div className="w-12 h-12 rounded-full bg-[#2a2a2a] flex items-center justify-center flex-shrink-0"><User size={20} className="text-[#a0a0a0]"/></div>
                    <div><h3 className="text-white font-medium">No Preference</h3><p className="text-[#a0a0a0] text-sm">Best available stylist</p></div>
                    {selStaff?.id==='any' && <Check size={18} className="text-[#C8A97E] ml-auto"/>}
                  </button>
                  {staffList.map(s => (
                    <button key={s.id} onClick={()=>setSelStaff(s)} className={`w-full text-left p-4 rounded-lg border flex items-center gap-4 transition-all ${selStaff?.id===s.id ? 'bg-[#C8A97E]/10 border-[#C8A97E] ring-1 ring-[#C8A97E]' : 'bg-[#1a1a1a] border-[#2a2a2a] hover:border-[#C8A97E]/40'}`}>
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#1a1a1a] to-[#252525] border border-[#C8A97E]/20 flex items-center justify-center flex-shrink-0">
                        <span className="text-[#C8A97E] text-lg font-serif">{s.name[0]}</span>
                      </div>
                      <div><h3 className="text-white font-medium">{s.name}</h3><p className="text-[#C8A97E] text-sm">{s.speciality}</p></div>
                      {selStaff?.id===s.id && <Check size={18} className="text-[#C8A97E] ml-auto"/>}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 3: Date & Time */}
            {step === 3 && (
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl text-white text-center mb-6">Pick a Date & Time</h2>
                <MiniCal selected={selDate} onSelect={d=>{setSelDate(d);setSelTime(null);}}/>
                {selDate && (
                  <div className="mt-8">
                    <p className="text-white text-sm text-center mb-4">{selDate.toLocaleDateString('en-IE',{weekday:'long',day:'numeric',month:'long'})}</p>
                    {loadingSlots ? <div className="flex justify-center py-6"><Loader2 className="w-5 h-5 text-[#C8A97E] animate-spin"/></div>
                    : slots.length === 0 ? <p className="text-[#a0a0a0] text-sm text-center py-4">No slots available. Try another day.</p>
                    : <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">{slots.map(s=>(
                        <button key={s.time} onClick={()=>setSelTime(s.time)} className={`py-2.5 rounded-md text-sm font-medium transition-all ${selTime===s.time ? 'bg-[#C8A97E] text-[#0a0a0a]' : 'bg-[#1a1a1a] text-white border border-[#2a2a2a] hover:border-[#C8A97E]/50'}`}>{s.time}</button>
                      ))}</div>}
                  </div>
                )}
              </div>
            )}

            {/* Step 4: Details */}
            {step === 4 && (
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl text-white text-center mb-6">Your Details</h2>
                <div className="max-w-sm mx-auto space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className="block text-[#a0a0a0] text-xs mb-1">First Name</label><input value={form.firstName} onChange={e=>setForm(p=>({...p,firstName:e.target.value}))} className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-4 py-3 text-white text-sm focus:outline-none focus:border-[#C8A97E] focus:ring-1 focus:ring-[#C8A97E]" placeholder="Aoife"/></div>
                    <div><label className="block text-[#a0a0a0] text-xs mb-1">Last Name</label><input value={form.lastName} onChange={e=>setForm(p=>({...p,lastName:e.target.value}))} className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-4 py-3 text-white text-sm focus:outline-none focus:border-[#C8A97E] focus:ring-1 focus:ring-[#C8A97E]" placeholder="Murphy"/></div>
                  </div>
                  <div><label className="block text-[#a0a0a0] text-xs mb-1">Email</label><input type="email" value={form.email} onChange={e=>setForm(p=>({...p,email:e.target.value}))} className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-md px-4 py-3 text-white text-sm focus:outline-none focus:border-[#C8A97E] focus:ring-1 focus:ring-[#C8A97E]" placeholder="aoife@email.com"/></div>
                </div>
              </div>
            )}

            {/* Step 5: Confirm */}
            {step === 5 && (
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl text-white text-center mb-6">Confirm Booking</h2>
                <div className="max-w-sm mx-auto bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg overflow-hidden">
                  <div className="p-5 space-y-3">
                    {[['Service', selService?.name], ['Stylist', selStaff?.id==='any' ? 'Best Available' : selStaff?.name],
                      ['Date', selDate && displayDate(fmtDate(selDate))], ['Time', selTime], ['Duration', `${selService?.duration_mins} min`],
                      ['Name', `${form.firstName} ${form.lastName}`], ['Email', form.email]].map(([k,v])=>(
                      <div key={k} className="flex justify-between text-sm"><span className="text-[#a0a0a0]">{k}</span><span className="text-white font-medium">{v}</span></div>
                    ))}
                  </div>
                  <div className="bg-[#131313] p-5 flex justify-between items-center border-t border-[#2a2a2a]">
                    <span className="text-[#a0a0a0] text-sm">Total</span>
                    <span className="text-[#C8A97E] text-2xl font-serif">€{selService?.price}</span>
                  </div>
                </div>
                {error && <p className="text-red-400 text-center mt-3 text-sm">{error}</p>}
              </div>
            )}

            {/* Step 6: Success */}
            {step === 6 && booking && (
              <div className="text-center py-8">
                <motion.div initial={{scale:0}} animate={{scale:1}} transition={{type:'spring',stiffness:200}}>
                  <CheckCircle2 className="w-16 h-16 text-[#C8A97E] mx-auto mb-5"/>
                </motion.div>
                <h2 className="font-serif text-3xl text-white mb-2">Booking Confirmed</h2>
                <p className="text-[#a0a0a0] text-sm mb-6">Confirmation sent to {booking.customer_email}</p>
                <div className="inline-block bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg px-5 py-2.5 mb-6">
                  <p className="text-[#a0a0a0] text-[10px] uppercase tracking-wider">Reference</p>
                  <p className="text-[#C8A97E] text-xl font-mono font-bold">{booking.reference}</p>
                </div>
                <div className="max-w-xs mx-auto bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-4 text-left text-sm space-y-2 mb-8">
                  <div className="flex justify-between"><span className="text-[#a0a0a0]">Service</span><span className="text-white">{booking.service_name}</span></div>
                  <div className="flex justify-between"><span className="text-[#a0a0a0]">Stylist</span><span className="text-white">{booking.staff_name}</span></div>
                  <div className="flex justify-between"><span className="text-[#a0a0a0]">Date & Time</span><span className="text-white">{displayDate(booking.date)}, {booking.start_time}</span></div>
                  <div className="flex justify-between"><span className="text-[#a0a0a0]">Price</span><span className="text-[#C8A97E] font-serif">€{booking.service_price}</span></div>
                </div>
                <button onClick={reset} className="bg-[#C8A97E] text-[#0a0a0a] px-8 py-3 rounded-md text-sm font-semibold hover:bg-[#d4b88e] transition-colors">Book Another</button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Nav buttons */}
        {step >= 1 && step <= 5 && (
          <div className="flex justify-between mt-8">
            {step > 1 ? <button onClick={()=>setStep(s=>s-1)} className="text-[#a0a0a0] hover:text-white text-sm flex items-center gap-1"><ChevronLeft size={16}/>Back</button> : <div/>}
            {step < 5 ? (
              <button disabled={!canNext()} onClick={()=>setStep(s=>s+1)} className="bg-[#C8A97E] text-[#0a0a0a] px-7 py-2.5 rounded-md text-sm font-semibold hover:bg-[#d4b88e] disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1.5">Next <ArrowRight size={15}/></button>
            ) : (
              <button onClick={confirm} disabled={submitting} className="bg-[#C8A97E] text-[#0a0a0a] px-7 py-2.5 rounded-md text-sm font-semibold hover:bg-[#d4b88e] disabled:opacity-50 flex items-center gap-1.5">{submitting ? <><Loader2 size={15} className="animate-spin"/>Booking...</> : <>Confirm Booking <Check size={15}/></>}</button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function MiniCal({ selected, onSelect }) {
  const [cur, setCur] = useState(new Date());
  const today = new Date(); today.setHours(0,0,0,0);
  const y = cur.getFullYear(), m = cur.getMonth();
  const first = new Date(y,m,1), last = new Date(y,m+1,0);
  const off = first.getDay() === 0 ? 6 : first.getDay()-1;
  const days = [...Array(off).fill(null), ...Array.from({length:last.getDate()},(_,i)=>new Date(y,m,i+1))];
  const dis = d => { if(!d) return true; const x=new Date(d); x.setHours(0,0,0,0); return x<today||x.getDay()===0; };
  const sel = d => d && selected && d.toDateString()===selected.toDateString();
  const td = d => d && d.toDateString()===today.toDateString();
  const canPrev = new Date(y,m,1) > today;

  return (
    <div className="max-w-xs mx-auto">
      <div className="flex items-center justify-between mb-3">
        <button onClick={()=>setCur(new Date(y,m-1,1))} disabled={!canPrev} className="p-1.5 text-[#a0a0a0] hover:text-white disabled:opacity-20"><ChevronLeft size={18}/></button>
        <span className="text-white text-sm font-medium">{cur.toLocaleDateString('en-IE',{month:'long',year:'numeric'})}</span>
        <button onClick={()=>setCur(new Date(y,m+1,1))} className="p-1.5 text-[#a0a0a0] hover:text-white"><ChevronRight size={18}/></button>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {['M','T','W','T','F','S','S'].map((d,i)=><div key={i} className="text-center text-[#a0a0a0] text-[10px] py-1.5 font-medium">{d}</div>)}
        {days.map((d,i)=>(
          <button key={i} disabled={dis(d)} onClick={()=>d&&!dis(d)&&onSelect(d)} className={`py-2 rounded-md text-sm transition-all ${!d?'invisible':''} ${dis(d)?'text-[#a0a0a0]/20 cursor-not-allowed':'text-white hover:bg-[#C8A97E]/20 cursor-pointer'} ${sel(d)?'bg-[#C8A97E] text-[#0a0a0a] font-bold hover:bg-[#C8A97E]':''} ${td(d)&&!sel(d)?'ring-1 ring-[#C8A97E]/40':''}`}>
            {d?.getDate()}
          </button>
        ))}
      </div>
    </div>
  );
}
