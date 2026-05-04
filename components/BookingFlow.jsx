'use client';
import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CalendarDays, Check, ChevronLeft, ChevronRight, Clock, Lock, Scissors, Shield, Sparkles, User, UserCircle } from "lucide-react";

const DEMO_SERVICES = [
  { id: "1", name: "Cut & Blow Dry", duration: 60, price: 55, category: "Hair", description: "Precision cut and professional blow dry" },
  { id: "2", name: "Balayage", duration: 150, price: 120, category: "Colour", description: "Hand-painted highlights for a natural sun-kissed look" },
  { id: "3", name: "Root Colour", duration: 90, price: 85, category: "Colour", description: "Full root colour application and toner" },
  { id: "4", name: "Keratin Treatment", duration: 120, price: 180, category: "Treatment", description: "Smoothing treatment for frizz-free shiny hair" },
  { id: "5", name: "Trim", duration: 30, price: 35, category: "Hair", description: "Quick tidy up and style" },
  { id: "6", name: "Full Highlights", duration: 120, price: 140, category: "Colour", description: "Full head foil highlights" },
  { id: "7", name: "Toner", duration: 45, price: 45, category: "Treatment", description: "Gloss and tone treatment" },
];

const DEMO_STAFF = [
  { id: "1", name: "Sarah", speciality: "Colour Specialist", nextAvailable: "Today at 2:00 PM" },
  { id: "2", name: "Emma", speciality: "Cuts & Styling", nextAvailable: "Today at 3:30 PM" },
  { id: "3", name: "Kate", speciality: "Treatments", nextAvailable: "Tomorrow at 10:00 AM" },
];

const BLOCKED = new Set(["11:00", "14:00", "15:30"]);
const STEPS = ["Service", "Stylist", "Date & Time", "Details", "Confirm"];
const CATS = ["All", "Hair", "Colour", "Treatment"];

function fmtDate(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`}
function showDate(s){const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d).toLocaleDateString("en-IE",{weekday:"long",day:"numeric",month:"long"})}
function showDateShort(s){const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d).toLocaleDateString("en-IE",{weekday:"short",day:"numeric",month:"short"})}

const slide = { enter:(d)=>({x:d>0?70:-70,opacity:0}), center:{x:0,opacity:1}, exit:(d)=>({x:d>0?-70:70,opacity:0}) };

function Calendar({ selected, onSelect, compact }) {
  const [cur, setCur] = useState(new Date());
  const today = new Date(); today.setHours(0,0,0,0);
  const y = cur.getFullYear(), m = cur.getMonth();
  const first = new Date(y,m,1); const last = new Date(y,m+1,0);
  const offset = first.getDay()===0?6:first.getDay()-1;
  const days=[...Array(offset).fill(null),...Array.from({length:last.getDate()},(_,i)=>new Date(y,m,i+1))];
  const disabled = (d)=>{ if(!d) return true; const x=new Date(d);x.setHours(0,0,0,0); return x<today || x.getDay()===0; };
  const isSel = (d)=>d&&selected&&d.toDateString()===selected.toDateString();
  const isToday = (d)=>d&&d.toDateString()===today.toDateString();
  const canPrev = new Date(y,m,1) > today;

  return (
    <div className={compact?"":"bg-[#050505] border border-[#ffffff12] rounded-2xl p-5"}>
      <div className={`flex items-center justify-between ${compact?"mb-3":"mb-4"}`}>
        <button disabled={!canPrev} onClick={()=>setCur(new Date(y,m-1,1))} className="p-1.5 text-[#ffffff73] hover:text-white disabled:opacity-20"><ChevronLeft size={16}/></button>
        <span className={`text-white ${compact?"text-xs":"text-sm"}`}>{cur.toLocaleDateString("en-IE",{month:"long",year:"numeric"})}</span>
        <button onClick={()=>setCur(new Date(y,m+1,1))} className="p-1.5 text-[#ffffff73] hover:text-white"><ChevronRight size={16}/></button>
      </div>
      <div className={`grid grid-cols-7 ${compact?"gap-0.5":"gap-1"}`}>
        {["Mo","Tu","We","Th","Fr","Sa","Su"].map((d,i)=><div key={i} className={`text-center ${compact?"text-[9px] py-1":"text-[10px] py-1.5"} ${i===6?"text-[#ffffff40]":"text-[#ffffff59]"}`}>{d}</div>)}
        {days.map((d,i)=>(
          <button key={i} disabled={disabled(d)} onClick={()=>d&&!disabled(d)&&onSelect(d)}
            className={`${compact?"py-1.5 text-xs rounded-md":"py-2.5 text-sm rounded-full"} ${!d?"invisible":""} transition-all ${disabled(d)?"text-[#ffffff40] cursor-not-allowed":"text-white hover:bg-[#ffffff]/10"} ${isSel(d)?"bg-[#ffffff] text-[#000000] font-bold":""} ${isToday(d)&&!isSel(d)?"ring-1 ring-[#ffffff]/40":""}`}>
            {d?.getDate()}
          </button>
        ))}
      </div>
    </div>
  );
}

function TimeGroup({ label, slots, sel, onPick, compact }) {
  return (
    <div className={compact?"mb-3":"mb-5"}>
      <p className={`text-[#ffffff59] text-[10px] uppercase tracking-widest ${compact?"mb-1.5":"mb-2.5"}`}>{label}</p>
      <div className="flex flex-wrap gap-2">
        {slots.map((t,i)=>{
          const available=!BLOCKED.has(t);
          const active=sel===t;
          return <motion.button key={t} initial={{opacity:0,y:4}} animate={{opacity:1,y:0}} transition={{delay:i*0.02}}
            disabled={!available} onClick={()=>available&&onPick(t)} title={!available?"Booked":""}
            className={`${compact?"px-3 py-1.5 text-xs":"px-4 py-2 text-sm"} rounded-lg font-medium transition-all ${!available?"bg-[#050505] border border-[#111111] text-[#ffffff40] line-through":active?"bg-[#ffffff] text-[#000000]":"bg-[#0b0b0b] border border-[#ffffff12] text-white hover:border-[#ffffff]/50"}`}>{t}</motion.button>
        })}
      </div>
    </div>
  );
}

export default function BookingFlow({ variant="page", onComplete }) {
  const compact = variant === "widget";
  const [step,setStep]=useState(1); const [dir,setDir]=useState(1);
  const [cat,setCat]=useState("All");
  const [service,setService]=useState(null);
  const [staff,setStaff]=useState(null);
  const [date,setDate]=useState(null);
  const [time,setTime]=useState(null);
  const [createAccount,setCreateAccount]=useState(false);
  const [password,setPassword]=useState("");
  const [submitting,setSubmitting]=useState(false);
  const [booking,setBooking]=useState(null);
  const [form,setForm]=useState({firstName:"",lastName:"",email:"",phone:""});

  const services=useMemo(()=>cat==="All"?DEMO_SERVICES:DEMO_SERVICES.filter(s=>s.category===cat),[cat]);
  const slots=useMemo(()=>{
    const arr=[]; for(let h=9;h<=18;h++){for(let m=0;m<60;m+=30){if(h===18&&m>30)continue; arr.push(`${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}`)}}
    return arr;
  },[]);
  const morning=slots.filter(t=>parseInt(t)<12), afternoon=slots.filter(t=>parseInt(t)>=12&&parseInt(t)<17), evening=slots.filter(t=>parseInt(t)>=17);

  const go=(n)=>{setDir(n>step?1:-1);setStep(n)};
  const canNext=step===1?!!service:step===2?!!staff:step===3?!!date&&!!time:step===4?!!form.firstName&&!!form.lastName&&!!form.email:true;

  async function confirm(){
    setSubmitting(true);
    await new Promise(r=>setTimeout(r,900));
    const b={reference:`STR-${Math.floor(1000+Math.random()*9000)}`,service_name:service.name,service_price:service.price,staff_name:staff.id==="any"?"Best Available":staff.name,date:fmtDate(date),start_time:time,customer_email:form.email};
    setBooking(b); go(6); setSubmitting(false); onComplete&&onComplete(b);
  }

  const content=(
    <AnimatePresence mode="wait" custom={dir}>
      <motion.div key={step} custom={dir} variants={slide} initial="enter" animate="center" exit="exit" transition={{duration:0.3}}>
        {step===1&&<div>
          <h2 className={`font-serif ${compact?"text-lg":"text-3xl"} text-white mb-1`}>What would you like today?</h2>
          <p className={`text-[#ffffff73] ${compact?"text-xs mb-4":"text-sm mb-8"}`}>Choose a service to get started</p>
          <div className={`flex flex-wrap gap-2 ${compact?"mb-4":"mb-6"}`}>{CATS.map(c=><button key={c} onClick={()=>setCat(c)} className={`px-4 py-2 rounded-full text-xs ${cat===c?"bg-[#ffffff] text-[#000000]":"border border-[#ffffff12] text-[#ffffff73] hover:text-white"}`}>{c}</button>)}</div>
          <div className={compact?"space-y-2 max-h-[50vh] overflow-auto":"grid grid-cols-1 sm:grid-cols-2 gap-3"}>
            {services.map((s,i)=><motion.button key={s.id} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:i*0.05}} onClick={()=>setService(s)} className={`${compact?"p-4":"p-5"} text-left rounded-xl border transition-all ${service?.id===s.id?"bg-[#ffffff]/8 border-[#ffffff]":"bg-[#0b0b0b] border-[#ffffff12] hover:border-[#ffffff]/50"}`}><div className="flex justify-between"><div className="pr-2"><h3 className="text-white font-medium">{s.name}</h3><p className={`text-[#ffffff59] ${compact?"text-[11px]":"text-xs mt-1"}`}>{s.description}</p></div><div className="text-right"><p className="text-[#ffffff] font-serif">€{s.price}</p><p className="text-[#ffffff59] text-[10px]">{s.duration}min</p></div></div></motion.button>)}
          </div>
        </div>}

        {step===2&&<div>
          <h2 className={`font-serif ${compact?"text-lg":"text-3xl"} text-white mb-1`}>Choose your stylist</h2>
          <p className={`text-[#ffffff73] ${compact?"text-xs mb-4":"text-sm mb-8"}`}>Or let us assign the best available</p>
          <div className={compact?"space-y-2":"space-y-3"}>
            <button onClick={()=>setStaff({id:"any",name:"Any Available"})} className={`${compact?"p-4":"p-5"} w-full text-left rounded-xl border-2 border-dashed transition-all ${staff?.id==="any"?"border-[#ffffff] bg-[#ffffff]/8":"border-[#ffffff12] bg-[#0b0b0b]"}`}><div className="flex items-center gap-3"><Sparkles size={18} className="text-[#ffffff]"/><div><p className="text-white font-medium">Any Available Stylist</p><p className="text-[#ffffff59] text-xs">We will assign the best stylist</p></div></div></button>
            <div className={compact?"space-y-2":"grid grid-cols-1 sm:grid-cols-3 gap-3"}>{DEMO_STAFF.map(s=><button key={s.id} onClick={()=>setStaff(s)} className={`${compact?"p-4":"p-5 text-center"} rounded-xl border transition-all ${staff?.id===s.id?"border-[#ffffff] bg-[#ffffff]/8":"border-[#ffffff12] bg-[#0b0b0b]"}`}><div className={`${compact?"flex items-center gap-3":""}`}><div className={`${compact?"w-10 h-10":"w-14 h-14 mx-auto mb-2"} rounded-full bg-[#ffffff]/20 flex items-center justify-center`}><span className="text-[#ffffff] font-serif">{s.name[0]}</span></div><div><p className="text-white font-medium">{s.name}</p><p className="text-[#ffffff] text-xs">{s.speciality}</p><p className="text-[#ffffff59] text-[11px]">{s.nextAvailable}</p></div></div></button>)}</div>
          </div>
        </div>}

        {step===3&&<div>
          <h2 className={`font-serif ${compact?"text-lg":"text-3xl"} text-white mb-1`}>When works for you?</h2>
          <p className={`text-[#ffffff73] ${compact?"text-xs mb-4":"text-sm mb-8"}`}>Select a date and time slot</p>
          <div className={compact?"":"grid grid-cols-2 gap-8"}>
            <Calendar selected={date} onSelect={(d)=>{setDate(d);setTime(null);}} compact={compact}/>
            {date && <div className={compact?"mt-4":""}><TimeGroup label="Morning" slots={morning} sel={time} onPick={setTime} compact={compact}/><TimeGroup label="Afternoon" slots={afternoon} sel={time} onPick={setTime} compact={compact}/><TimeGroup label="Evening" slots={evening} sel={time} onPick={setTime} compact={compact}/></div>}
          </div>
        </div>}

        {step===4&&<div>
          <h2 className={`font-serif ${compact?"text-lg":"text-3xl"} text-white mb-1`}>Almost there</h2>
          <p className={`text-[#ffffff73] ${compact?"text-xs mb-4":"text-sm mb-8"}`}>Just a few details to confirm</p>
          <div className={compact?"space-y-3":"max-w-lg space-y-4"}>
            <div className="grid grid-cols-2 gap-3"><input value={form.firstName} onChange={e=>setForm(f=>({...f,firstName:e.target.value}))} placeholder="First name" className="w-full bg-[#0b0b0b] border border-[#ffffff12] rounded-xl px-4 py-3 text-white"/><input value={form.lastName} onChange={e=>setForm(f=>({...f,lastName:e.target.value}))} placeholder="Last name" className="w-full bg-[#0b0b0b] border border-[#ffffff12] rounded-xl px-4 py-3 text-white"/></div>
            <input value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))} placeholder="Email" className="w-full bg-[#0b0b0b] border border-[#ffffff12] rounded-xl px-4 py-3 text-white"/>
            <input value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))} placeholder="087 123 4567" className="w-full bg-[#0b0b0b] border border-[#ffffff12] rounded-xl px-4 py-3 text-white"/>
            <div className="bg-[#050505] border border-[#ffffff12] rounded-xl p-4"><label className="flex items-center gap-2 text-sm text-white"><input type="checkbox" checked={createAccount} onChange={e=>setCreateAccount(e.target.checked)} className="accent-[#ffffff]"/>Save details for faster booking next time</label>{createAccount&&<input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" className="w-full mt-3 bg-[#0b0b0b] border border-[#ffffff12] rounded-xl px-4 py-3 text-white"/>}</div>
          </div>
        </div>}

        {step===5&&<div>
          <h2 className={`font-serif ${compact?"text-lg":"text-3xl"} text-white mb-1`}>Review your booking</h2>
          <p className={`text-[#ffffff73] ${compact?"text-xs mb-4":"text-sm mb-8"}`}>Everything look right?</p>
          <div className={compact?"":"max-w-lg"}><div className={`bg-[#050505] border border-[#ffffff12] ${compact?"rounded-xl p-4":"rounded-2xl overflow-hidden border-t-[3px] border-t-[#ffffff]"}`}>{!compact&&<div className="p-6 border-b border-[#ffffff12]"><div className="flex items-center gap-2"><Scissors size={14} className="text-[#ffffff]"/><span className="text-[#ffffff] font-serif">The Strand Salon</span></div><p className="text-[#ffffff59] text-xs ml-5">14 Grafton Street, Dublin 2</p></div>}<div className={compact?"space-y-2 text-xs":"p-6 space-y-3"}>{[["Service",service?.name],["With",staff?.id==="any"?"Best Available":staff?.name],["Date",date?showDate(fmtDate(date)):""],["Time",time],["Duration",service?`${service.duration} minutes`:""]].map(([k,v])=><div key={k} className="flex justify-between"><span className="text-[#ffffff73]">{k}</span><span className="text-white">{v}</span></div>)}</div><div className={compact?"pt-2 mt-2 border-t border-[#ffffff12]":"p-6 border-t border-[#ffffff12]"}><div className="flex justify-between"><span className="text-[#ffffff73]">Total</span><span className="text-[#ffffff] font-serif text-2xl">€{service?.price||0}</span></div></div></div></div>
        </div>}

        {step===6&&booking&&<div className={`text-center ${compact?"py-6":"py-12"}`}><motion.svg width="80" height="80" viewBox="0 0 80 80" className="mx-auto mb-6"><motion.circle cx="40" cy="40" r="36" fill="none" stroke="#ffffff" strokeWidth="2" initial={{pathLength:0}} animate={{pathLength:1}} transition={{duration:0.6}}/><motion.path d="M24 40 L35 51 L56 30" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" initial={{pathLength:0}} animate={{pathLength:1}} transition={{duration:0.4,delay:0.5}}/></motion.svg><h2 className={`font-serif ${compact?"text-xl":"text-4xl"} text-white mb-2`}>You&apos;re all booked!</h2><div className="inline-block bg-[#050505] border border-[#ffffff12] rounded-xl px-6 py-3 mb-5"><p className="text-[#ffffff59] text-[10px] uppercase tracking-widest">Booking Reference</p><p className="text-[#ffffff] font-mono font-bold text-2xl">{booking.reference}</p></div>{!compact&&<div className="flex flex-col sm:flex-row gap-3 justify-center"><button onClick={()=>{setStep(1);setService(null);setStaff(null);setDate(null);setTime(null);setBooking(null);}} className="border border-[#ffffff] text-[#ffffff] px-6 py-3 rounded-xl">Book Another Appointment</button><Link href="/" className="text-[#ffffff73] px-4 py-3">Return to Demo Hub</Link></div>}</div>}
      </motion.div>
    </AnimatePresence>
  );

  const nav = step>=1&&step<=5&&(
    <div className={`flex items-center ${step>1?"justify-between":"justify-end"} ${compact?"mt-4":"mt-10"}`}>
      {step>1&&<button onClick={()=>go(step-1)} className="text-[#ffffff73] hover:text-white flex items-center gap-1 text-sm"><ChevronLeft size={16}/>Back</button>}
      {step<5?
        <button disabled={!canNext} onClick={()=>go(step+1)} className={`${compact?"px-6 py-2.5 text-sm":"px-8 py-3.5 text-sm"} bg-[#ffffff] text-[#000000] rounded-xl font-semibold disabled:opacity-30 flex items-center gap-2`}>Continue <ArrowRight size={14}/></button>
        :<button disabled={submitting} onClick={confirm} className={`${compact?"px-6 py-2.5 text-sm":"px-10 py-4 text-sm w-full"} btn-shimmer text-[#000000] rounded-xl font-bold`}>{submitting?"Booking...":"Confirm Booking"}</button>}
    </div>
  );

  if (compact) {
    return <><div className="flex justify-center gap-2 mb-5">{STEPS.map((_,i)=><div key={i} className={`w-2 h-2 rounded-full ${step===i+1?"bg-[#ffffff] scale-125":step>i+1?"bg-[#ffffff]/70":"bg-[#ffffff12]"}`}/>)}</div>{content}{nav}</>;
  }

  return (
    <div className="flex min-h-screen">
      {step<=5 && <div className="hidden lg:block w-[38%] bg-[#050505] border-r border-[#111111] border-t-[3px] border-t-[#ffffff]"><div className="sticky top-0 h-screen p-10 flex flex-col"><div className="pb-6 border-b border-[#ffffff]/20"><p className="font-serif text-[#ffffff] text-xl">The Strand Salon</p><p className="text-[#ffffff59] text-sm">14 Grafton Street, Dublin 2</p></div><div className="space-y-4 my-6"><p className="text-sm text-[#ffffff73]"><Scissors size={14} className="inline mr-2 text-[#ffffff]"/>{service?.name||"No service selected"}</p><p className="text-sm text-[#ffffff73]"><UserCircle size={14} className="inline mr-2 text-[#ffffff]"/>{staff?.name||"Any available stylist"}</p><p className="text-sm text-[#ffffff73]"><CalendarDays size={14} className="inline mr-2 text-[#ffffff]"/>{date&&time?`${showDateShort(fmtDate(date))} at ${time}`:"Not selected"}</p></div><div className="py-5 border-y border-[#ffffff12]"><div className="flex justify-between"><span className="text-[#ffffff73] text-sm">Total</span><span className="text-[#ffffff] text-3xl font-serif">€{service?.price||0}</span></div>{service&&<p className="text-[#ffffff59] text-xs mt-1">{service.duration} min</p>}</div><div className="mt-6 space-y-2">{STEPS.map((s,i)=><div key={s} className="flex items-center gap-3"><div className={`w-6 h-6 rounded-full text-xs flex items-center justify-center ${step>i+1?"bg-[#ffffff] text-[#000000]":step===i+1?"bg-[#ffffff] text-[#000000]":"border border-[#ffffff12] text-[#ffffff59]"}`}>{step>i+1?<Check size={12}/>:i+1}</div><span className={step===i+1?"text-[#ffffff] text-sm":"text-[#ffffff59] text-sm"}>{s}</span></div>)}</div><div className="mt-auto pt-6 text-xs text-[#ffffff59] space-y-2"><p><Lock size={12} className="inline mr-2 text-[#ffffff]"/>Secure booking</p><p><Shield size={12} className="inline mr-2 text-[#ffffff]"/>Free cancellation 24hrs before</p></div></div></div>}
      <div className={`flex-1 bg-[#000000] ${step<=5?"lg:p-[60px_50px] p-6 pt-20 lg:pt-[60px]":"p-6 lg:p-12"}`}>{content}{nav}</div>
    </div>
  );
}
