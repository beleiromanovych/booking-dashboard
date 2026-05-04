'use client';
import { useState, useEffect, useRef } from 'react';
import { useToast } from '@/app/admin/layout';
import {
  Search, X, Users, ChevronRight, Copy, Calendar, Tag, Clock,
  ArrowUpDown, Star, Mail, Phone, FileText, AlertTriangle, Plus,
  Check
} from 'lucide-react';

const FILTERS = [
  { label: 'All', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'Lapsed', value: 'lapsed' },
  { label: 'VIP', value: 'vip' },
];

const SORTS = [
  { label: 'Name', value: 'name' },
  { label: 'Last Visit', value: 'last_visit' },
  { label: 'Total Spend', value: 'total_spent' },
  { label: 'Most Visits', value: 'visits' },
];

const COLS = ['CLIENT', 'VISITS', 'LAST VISIT', 'SPENT', 'STATUS'];

const CLIENTS_DATA = [
  { id:'c1', first_name:'Aoife', last_name:'Murphy', email:'aoife.murphy@gmail.com', phone:'087 234 5678', total_visits:12, total_spent:980, avg_spend:82, last_visit:'2026-04-10', tags:['Colour Client','Regular'], notes:'Prefers Sarah for colour. Likes a warm blonde tone.', created_at:'2024-10-15',
    bookings:[
      { id:'b1-1', service_name:'Full Head Colour', service_price:120, staff_name:'Sarah', date:'2026-04-10', start_time:'10:00', status:'completed' },
      { id:'b1-2', service_name:'Cut & Blow Dry', service_price:65, staff_name:'Sarah', date:'2026-03-18', start_time:'11:30', status:'completed' },
      { id:'b1-3', service_name:'Half Head Highlights', service_price:95, staff_name:'Sarah', date:'2026-02-22', start_time:'09:00', status:'completed' },
      { id:'b1-4', service_name:'Toner Refresh', service_price:55, staff_name:'Sarah', date:'2026-01-15', start_time:'14:00', status:'completed' },
      { id:'b1-5', service_name:'Cut & Blow Dry', service_price:65, staff_name:'Emma', date:'2025-12-10', start_time:'10:30', status:'completed' },
    ]},
  { id:'c2', first_name:'Ciara', last_name:"O'Brien", email:'ciara.obrien@hotmail.com', phone:'086 345 6789', total_visits:8, total_spent:620, avg_spend:78, last_visit:'2026-04-08', tags:['Regular'], notes:'Sensitive scalp — use gentle products.', created_at:'2024-12-01',
    bookings:[
      { id:'b2-1', service_name:'Cut & Blow Dry', service_price:65, staff_name:'Emma', date:'2026-04-08', start_time:'13:00', status:'completed' },
      { id:'b2-2', service_name:'Deep Conditioning Treatment', service_price:45, staff_name:'Emma', date:'2026-03-12', start_time:'11:00', status:'completed' },
      { id:'b2-3', service_name:'Cut & Blow Dry', service_price:65, staff_name:'Emma', date:'2026-02-05', start_time:'14:30', status:'completed' },
      { id:'b2-4', service_name:'Scalp Treatment', service_price:50, staff_name:'Sarah', date:'2026-01-08', start_time:'10:00', status:'completed' },
    ]},
  { id:'c3', first_name:'Niamh', last_name:'Kelly', email:'niamh.kelly@gmail.com', phone:'085 456 7890', total_visits:15, total_spent:1240, avg_spend:83, last_visit:'2026-04-07', tags:['VIP','Colour Client','Regular'], notes:'Birthday in June. VIP — always books premium services.', created_at:'2024-06-20',
    bookings:[
      { id:'b3-1', service_name:'Balayage', service_price:160, staff_name:'Sarah', date:'2026-04-07', start_time:'09:00', status:'completed' },
      { id:'b3-2', service_name:'Cut & Blow Dry', service_price:65, staff_name:'Sarah', date:'2026-03-20', start_time:'10:00', status:'completed' },
      { id:'b3-3', service_name:'Keratin Treatment', service_price:140, staff_name:'Sarah', date:'2026-02-28', start_time:'11:00', status:'completed' },
      { id:'b3-4', service_name:'Full Head Colour', service_price:120, staff_name:'Sarah', date:'2026-01-25', start_time:'09:30', status:'completed' },
      { id:'b3-5', service_name:'Toner Refresh', service_price:55, staff_name:'Emma', date:'2025-12-18', start_time:'15:00', status:'completed' },
      { id:'b3-6', service_name:'Cut & Blow Dry', service_price:65, staff_name:'Sarah', date:'2025-11-10', start_time:'10:00', status:'completed' },
    ]},
  { id:'c4', first_name:'Siobhan', last_name:'Walsh', email:'siobhan.walsh@gmail.com', phone:'087 567 8901', total_visits:6, total_spent:480, avg_spend:80, last_visit:'2026-04-06', tags:[], notes:'', created_at:'2025-01-10',
    bookings:[
      { id:'b4-1', service_name:'Cut & Blow Dry', service_price:65, staff_name:'Emma', date:'2026-04-06', start_time:'12:00', status:'completed' },
      { id:'b4-2', service_name:'Blow Dry', service_price:35, staff_name:'Emma', date:'2026-03-10', start_time:'09:00', status:'completed' },
      { id:'b4-3', service_name:'Cut & Blow Dry', service_price:65, staff_name:'Sarah', date:'2026-02-14', start_time:'11:30', status:'completed' },
    ]},
  { id:'c5', first_name:'Fiona', last_name:'McCarthy', email:'fiona.mc@outlook.com', phone:'086 678 9012', total_visits:3, total_spent:225, avg_spend:75, last_visit:'2026-03-30', tags:['New Client'], notes:'Allergic to ammonia-based dyes.', created_at:'2026-02-15',
    bookings:[
      { id:'b5-1', service_name:'Cut & Blow Dry', service_price:65, staff_name:'Sarah', date:'2026-03-30', start_time:'14:00', status:'completed' },
      { id:'b5-2', service_name:'Deep Conditioning Treatment', service_price:45, staff_name:'Emma', date:'2026-03-10', start_time:'10:00', status:'completed' },
      { id:'b5-3', service_name:'Consultation & Patch Test', service_price:0, staff_name:'Sarah', date:'2026-02-20', start_time:'16:00', status:'completed' },
    ]},
  { id:'c6', first_name:'Roisin', last_name:'Byrne', email:'roisin.byrne@gmail.com', phone:'085 789 0123', total_visits:19, total_spent:1680, avg_spend:88, last_visit:'2026-04-13', tags:['VIP','Regular'], notes:'Prefers morning appointments.', created_at:'2024-05-10',
    bookings:[
      { id:'b6-1', service_name:'Balayage', service_price:160, staff_name:'Sarah', date:'2026-04-13', start_time:'09:00', status:'completed' },
      { id:'b6-2', service_name:'Cut & Blow Dry', service_price:65, staff_name:'Sarah', date:'2026-03-28', start_time:'09:30', status:'completed' },
      { id:'b6-3', service_name:'Full Head Colour', service_price:120, staff_name:'Sarah', date:'2026-03-05', start_time:'09:00', status:'completed' },
      { id:'b6-4', service_name:'Keratin Treatment', service_price:140, staff_name:'Sarah', date:'2026-02-10', start_time:'09:00', status:'completed' },
      { id:'b6-5', service_name:'Cut & Blow Dry', service_price:65, staff_name:'Emma', date:'2026-01-18', start_time:'09:30', status:'completed' },
    ]},
  { id:'c7', first_name:'Grainne', last_name:"O'Sullivan", email:'grainne.os@gmail.com', phone:'087 890 1234', total_visits:4, total_spent:195, avg_spend:49, last_visit:'2026-04-06', tags:[], notes:'Prefers early morning appointments.', created_at:'2025-06-20',
    bookings:[
      { id:'b7-1', service_name:'Blow Dry', service_price:35, staff_name:'Emma', date:'2026-04-06', start_time:'08:30', status:'completed' },
      { id:'b7-2', service_name:'Cut & Blow Dry', service_price:65, staff_name:'Emma', date:'2026-03-02', start_time:'08:30', status:'completed' },
      { id:'b7-3', service_name:'Blow Dry', service_price:35, staff_name:'Emma', date:'2026-01-25', start_time:'09:00', status:'completed' },
    ]},
  { id:'c8', first_name:'Aisling', last_name:'Doyle', email:'aisling.doyle@hotmail.com', phone:'086 901 2345', total_visits:11, total_spent:890, avg_spend:81, last_visit:'2026-04-08', tags:['Colour Client'], notes:'', created_at:'2024-09-05',
    bookings:[
      { id:'b8-1', service_name:'Half Head Highlights', service_price:95, staff_name:'Sarah', date:'2026-04-08', start_time:'10:00', status:'completed' },
      { id:'b8-2', service_name:'Cut & Blow Dry', service_price:65, staff_name:'Sarah', date:'2026-03-15', start_time:'11:00', status:'completed' },
      { id:'b8-3', service_name:'Full Head Colour', service_price:120, staff_name:'Sarah', date:'2026-02-20', start_time:'09:30', status:'completed' },
      { id:'b8-4', service_name:'Toner Refresh', service_price:55, staff_name:'Emma', date:'2026-01-10', start_time:'14:00', status:'completed' },
    ]},
  { id:'c9', first_name:'Maeve', last_name:'Fitzgerald', email:'maeve.fitz@gmail.com', phone:'085 012 3456', total_visits:7, total_spent:560, avg_spend:80, last_visit:'2026-04-13', tags:[], notes:'Referred by Aoife Murphy.', created_at:'2025-07-15',
    bookings:[
      { id:'b9-1', service_name:'Cut & Blow Dry', service_price:65, staff_name:'Emma', date:'2026-04-13', start_time:'11:00', status:'completed' },
      { id:'b9-2', service_name:'Cut & Blow Dry', service_price:65, staff_name:'Emma', date:'2026-03-22', start_time:'13:00', status:'completed' },
      { id:'b9-3', service_name:'Deep Conditioning Treatment', service_price:45, staff_name:'Sarah', date:'2026-02-28', start_time:'10:00', status:'completed' },
      { id:'b9-4', service_name:'Blow Dry', service_price:35, staff_name:'Emma', date:'2026-01-30', start_time:'15:00', status:'completed' },
    ]},
  { id:'c10', first_name:'Orla', last_name:'Ryan', email:'orla.ryan@gmail.com', phone:'087 123 4567', total_visits:5, total_spent:380, avg_spend:76, last_visit:'2026-04-06', tags:[], notes:'', created_at:'2025-08-20',
    bookings:[
      { id:'b10-1', service_name:'Cut & Blow Dry', service_price:65, staff_name:'Sarah', date:'2026-04-06', start_time:'14:00', status:'completed' },
      { id:'b10-2', service_name:'Cut & Blow Dry', service_price:65, staff_name:'Sarah', date:'2026-03-01', start_time:'10:30', status:'completed' },
      { id:'b10-3', service_name:'Blow Dry', service_price:35, staff_name:'Emma', date:'2026-02-05', start_time:'16:00', status:'completed' },
    ]},
  { id:'c11', first_name:'Chloe', last_name:'Burke', email:'chloe.burke@outlook.com', phone:'086 234 5678', total_visits:2, total_spent:95, avg_spend:48, last_visit:'2026-04-06', tags:['No Show Risk'], notes:'Prefers Emma for cuts.', created_at:'2026-01-10',
    bookings:[
      { id:'b11-1', service_name:'Cut & Blow Dry', service_price:65, staff_name:'Emma', date:'2026-04-06', start_time:'15:00', status:'completed' },
      { id:'b11-2', service_name:'Blow Dry', service_price:30, staff_name:'Emma', date:'2026-02-20', start_time:'11:00', status:'completed' },
    ]},
  { id:'c12', first_name:'Sinead', last_name:'Brennan', email:'sinead.brennan@gmail.com', phone:'085 345 6789', total_visits:9, total_spent:720, avg_spend:80, last_visit:'2026-03-23', tags:[], notes:'', created_at:'2024-08-01',
    bookings:[
      { id:'b12-1', service_name:'Cut & Blow Dry', service_price:65, staff_name:'Emma', date:'2026-03-23', start_time:'10:00', status:'completed' },
      { id:'b12-2', service_name:'Deep Conditioning Treatment', service_price:45, staff_name:'Emma', date:'2026-02-18', start_time:'14:00', status:'completed' },
      { id:'b12-3', service_name:'Cut & Blow Dry', service_price:65, staff_name:'Sarah', date:'2026-01-22', start_time:'09:00', status:'completed' },
      { id:'b12-4', service_name:'Cut & Blow Dry', service_price:65, staff_name:'Sarah', date:'2025-12-15', start_time:'11:00', status:'completed' },
    ]},
  { id:'c13', first_name:'Lauren', last_name:'Quinn', email:'lauren.quinn@gmail.com', phone:'087 456 7890', total_visits:14, total_spent:1120, avg_spend:80, last_visit:'2026-04-13', tags:['VIP','Regular'], notes:'Loves keratin treatments. Books monthly.', created_at:'2024-07-01',
    bookings:[
      { id:'b13-1', service_name:'Keratin Treatment', service_price:140, staff_name:'Sarah', date:'2026-04-13', start_time:'10:00', status:'completed' },
      { id:'b13-2', service_name:'Cut & Blow Dry', service_price:65, staff_name:'Sarah', date:'2026-03-25', start_time:'09:30', status:'completed' },
      { id:'b13-3', service_name:'Keratin Treatment', service_price:140, staff_name:'Sarah', date:'2026-03-01', start_time:'10:00', status:'completed' },
      { id:'b13-4', service_name:'Cut & Blow Dry', service_price:65, staff_name:'Emma', date:'2026-02-08', start_time:'14:00', status:'completed' },
      { id:'b13-5', service_name:'Keratin Treatment', service_price:140, staff_name:'Sarah', date:'2026-01-12', start_time:'10:00', status:'completed' },
    ]},
  { id:'c14', first_name:'Rachel', last_name:'Dunne', email:'rachel.dunne@hotmail.com', phone:'086 567 8901', total_visits:6, total_spent:430, avg_spend:72, last_visit:'2026-04-09', tags:[], notes:'Works shift pattern — prefers Saturday bookings.', created_at:'2025-04-15',
    bookings:[
      { id:'b14-1', service_name:'Cut & Blow Dry', service_price:65, staff_name:'Emma', date:'2026-04-09', start_time:'10:00', status:'completed' },
      { id:'b14-2', service_name:'Blow Dry', service_price:35, staff_name:'Emma', date:'2026-03-15', start_time:'09:30', status:'completed' },
      { id:'b14-3', service_name:'Cut & Blow Dry', service_price:65, staff_name:'Sarah', date:'2026-02-22', start_time:'11:00', status:'completed' },
      { id:'b14-4', service_name:'Deep Conditioning Treatment', service_price:45, staff_name:'Sarah', date:'2026-01-18', start_time:'14:00', status:'completed' },
    ]},
  { id:'c15', first_name:'Hannah', last_name:'Carroll', email:'hannah.carroll@gmail.com', phone:'085 678 9012', total_visits:3, total_spent:240, avg_spend:80, last_visit:'2026-04-09', tags:['New Client'], notes:'', created_at:'2026-03-01',
    bookings:[
      { id:'b15-1', service_name:'Cut & Blow Dry', service_price:65, staff_name:'Emma', date:'2026-04-09', start_time:'13:00', status:'completed' },
      { id:'b15-2', service_name:'Cut & Blow Dry', service_price:65, staff_name:'Emma', date:'2026-03-22', start_time:'11:00', status:'completed' },
      { id:'b15-3', service_name:'Consultation & Patch Test', service_price:0, staff_name:'Sarah', date:'2026-03-05', start_time:'16:30', status:'completed' },
    ]},
];

function daysBetween(dateStr) {
  if (!dateStr) return null;
  const ref = new Date('2026-04-13');
  return Math.floor((ref.getTime() - new Date(dateStr).getTime()) / 86400000);
}

function clientStatus(client) {
  if (client.tags?.includes('VIP')) return 'vip';
  const days = daysBetween(client.last_visit);
  if (days === null || days > 90) return 'lapsed';
  return 'active';
}

function StatusDot({ status }) {
  if (status === 'vip') {
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-amber-300">
        <Star size={12} fill="currentColor" className="text-amber-400" />
        VIP
      </span>
    );
  }
  if (status === 'lapsed') {
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-amber-400/80">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
        Lapsed
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-400/80">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
      Active
    </span>
  );
}

function LastVisitCell({ lastVisit }) {
  const days = daysBetween(lastVisit);
  if (!lastVisit) return <span className="text-[#52525b] text-xs">Never</span>;

  return (
    <div className="flex flex-col items-end gap-0.5">
      <span className="text-[#a1a1aa] text-xs">
        {new Date(lastVisit).toLocaleDateString('en-IE', { day: 'numeric', month: 'short' })}
      </span>
      {days > 90 ? (
        <span className="text-[10px] px-1.5 py-px rounded-full bg-red-500/10 text-red-400 border border-red-500/20 font-medium">Lapsed</span>
      ) : days > 60 ? (
        <span className="text-[10px] px-1.5 py-px rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 font-medium">{days}d ago</span>
      ) : (
        <span className="text-[#52525b] text-[10px]">{days}d ago</span>
      )}
    </div>
  );
}

function Initials({ name, size = 32 }) {
  const parts = name.split(' ');
  const letters = (parts[0]?.[0] || '') + (parts[1]?.[0] || '');
  const dim = size === 64 ? 'w-16 h-16 text-xl' : 'w-8 h-8 text-xs';
  return (
    <div className={`${dim} rounded-full bg-white/[0.06] flex items-center justify-center flex-shrink-0`}>
      <span className="text-white font-medium tracking-wide">{letters.toUpperCase()}</span>
    </div>
  );
}

function CopyButton({ text, label }) {
  const { addToast } = useToast();
  const [copied, setCopied] = useState(false);

  const copy = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopied(true);
    addToast(`${label} copied`);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={copy}
      className="group/copy inline-flex items-center gap-1.5 px-3 py-2 bg-[#1a1a1e] border border-white/[0.06] rounded-lg text-xs text-[#a1a1aa] hover:text-white hover:border-white/[0.1] transition-all"
    >
      {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
      <span className="truncate max-w-[180px]">{text}</span>
    </button>
  );
}

function ProfilePanel({ client, onClose, onUpdateClient }) {
  const { addToast } = useToast();
  const [notes, setNotes] = useState(client.notes || '');
  const [tags, setTags] = useState(client.tags || []);
  const [newTag, setNewTag] = useState('');
  const [showTagInput, setShowTagInput] = useState(false);
  const tagInputRef = useRef(null);

  useEffect(() => {
    setNotes(client.notes || '');
    setTags(client.tags || []);
  }, [client]);

  useEffect(() => {
    if (showTagInput) tagInputRef.current?.focus();
  }, [showTagInput]);

  const saveTags = (newTags) => {
    setTags(newTags);
    onUpdateClient(client.id, { tags: newTags });
    addToast('Tags updated');
  };

  const addTag = () => {
    const val = newTag.trim();
    if (!val || tags.includes(val)) return;
    setNewTag('');
    setShowTagInput(false);
    saveTags([...tags, val]);
  };

  const removeTag = (tag) => saveTags(tags.filter(t => t !== tag));

  const saveNotes = () => {
    onUpdateClient(client.id, { notes });
    addToast('Notes saved');
  };

  const status = clientStatus(client);
  const days = daysBetween(client.last_visit);

  return (
    <div className="fixed right-0 top-0 bottom-0 w-full max-w-[460px] bg-[#111113] border-l border-white/[0.06] z-40 overflow-auto animate-slide-in-right flex flex-col">
      <div className="sticky top-0 bg-[#111113]/95 backdrop-blur-sm border-b border-white/[0.06] px-6 h-14 flex items-center justify-between z-10 flex-shrink-0">
        <h3 className="text-white text-sm font-medium">Client Profile</h3>
        <button onClick={onClose} className="text-[#71717a] hover:text-white transition-colors"><X size={16} /></button>
      </div>

      <div className="flex-1 p-6 space-y-6 overflow-auto">
        {/* Identity */}
        <div className="flex items-center gap-4 animate-fade-in-up">
          <Initials name={`${client.first_name} ${client.last_name}`} size={64} />
          <div className="min-w-0">
            <p className="text-white text-lg font-medium truncate">{client.first_name} {client.last_name}</p>
            <p className="text-[#52525b] text-xs mt-0.5">
              Member since {new Date(client.created_at).toLocaleDateString('en-IE', { month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-3 gap-2 animate-fade-in-up stagger-1">
          {[
            { label: 'Visits', value: client.total_visits ?? 0 },
            { label: 'Total Spent', value: `€${client.total_spent ?? 0}` },
            { label: 'Avg Spend', value: `€${client.avg_spend ?? 0}` },
          ].map(s => (
            <div key={s.label} className="bg-[#1a1a1e] border border-white/[0.06] rounded-xl p-3 text-center">
              <p className="text-white text-lg font-mono font-medium">{s.value}</p>
              <p className="text-[#52525b] text-[10px] mt-0.5 uppercase tracking-wide">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Contact */}
        <div className="flex flex-wrap gap-2 animate-fade-in-up stagger-2">
          {client.email && <CopyButton text={client.email} label="Email" />}
          {client.phone && <CopyButton text={client.phone} label="Phone" />}
        </div>

        {/* Lapsed alert */}
        {status === 'lapsed' && days !== null && (
          <div className="bg-amber-500/[0.06] border border-amber-500/20 rounded-xl p-4 animate-fade-in-up stagger-2">
            <div className="flex items-center gap-2 mb-1.5">
              <AlertTriangle size={14} className="text-amber-400" />
              <span className="text-amber-300 text-xs font-medium">Re-engagement Opportunity</span>
            </div>
            <p className="text-[#a1a1aa] text-xs leading-relaxed">
              This client hasn&apos;t visited in {days} days. Consider sending a personalised message or special offer.
            </p>
          </div>
        )}

        {/* Tags */}
        <div className="animate-fade-in-up stagger-3">
          <h4 className="text-white text-xs font-medium uppercase tracking-wider mb-3 flex items-center gap-2">
            <Tag size={13} className="text-[#71717a]" />Tags
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {tags.map(t => (
              <span key={t} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/[0.1] text-white text-xs">
                {t}
                <button onClick={() => removeTag(t)} className="text-[#71717a] hover:text-white transition-colors ml-0.5"><X size={10} /></button>
              </span>
            ))}
            {showTagInput ? (
              <div className="inline-flex items-center gap-1 bg-[#1a1a1e] border border-white/[0.1] rounded-full px-2.5 py-1">
                <input
                  ref={tagInputRef}
                  value={newTag}
                  onChange={e => setNewTag(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') addTag(); if (e.key === 'Escape') { setShowTagInput(false); setNewTag(''); } }}
                  onBlur={() => { if (!newTag.trim()) setShowTagInput(false); }}
                  placeholder="Tag name…"
                  className="bg-transparent text-white text-xs w-20 focus:outline-none placeholder:text-[#52525b]"
                />
                <button onClick={addTag} className="text-[#71717a] hover:text-white"><Check size={10} /></button>
              </div>
            ) : (
              <button
                onClick={() => setShowTagInput(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-dashed border-white/[0.1] text-[#71717a] hover:text-white hover:border-white/[0.2] text-xs transition-all"
              >
                <Plus size={10} />Add tag
              </button>
            )}
          </div>
        </div>

        {/* Notes */}
        <div className="animate-fade-in-up stagger-4">
          <h4 className="text-white text-xs font-medium uppercase tracking-wider mb-3 flex items-center gap-2">
            <FileText size={13} className="text-[#71717a]" />Notes
          </h4>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            onBlur={saveNotes}
            rows={3}
            placeholder="Add notes about this client…"
            className="w-full bg-[#1a1a1e] border border-white/[0.06] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-white/[0.1] resize-none placeholder:text-[#52525b] transition-colors"
          />
        </div>

        {/* Visit History */}
        <div className="animate-fade-in-up stagger-5">
          <h4 className="text-white text-xs font-medium uppercase tracking-wider mb-3 flex items-center gap-2">
            <Calendar size={13} className="text-[#71717a]" />Visit History
          </h4>
          {(!client.bookings || client.bookings.length === 0) ? (
            <div className="text-center py-8">
              <Calendar size={20} className="text-[#52525b] mx-auto mb-2" />
              <p className="text-[#52525b] text-xs">No visit history yet</p>
            </div>
          ) : (
            <div className="relative pl-4 border-l border-white/[0.06] space-y-0">
              {client.bookings.map((b) => (
                <div key={b.id} className="relative pb-4 last:pb-0">
                  <div className="absolute -left-[calc(1rem+3px)] top-1.5 w-1.5 h-1.5 rounded-full bg-white/20" />
                  <div className="bg-[#1a1a1e] border border-white/[0.06] rounded-lg p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-white text-xs font-medium">{b.service_name}</p>
                        <p className="text-[#52525b] text-[10px] mt-1">
                          {b.date} · {b.start_time} · {b.staff_name}
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-white text-xs font-mono font-medium">€{b.service_price}</p>
                        <span className={`text-[10px] capitalize ${
                          b.status === 'completed' ? 'text-emerald-400/70' :
                          b.status === 'cancelled' ? 'text-red-400/70' :
                          b.status === 'no_show' ? 'text-amber-400/70' :
                          'text-[#71717a]'
                        }`}>{b.status?.replace('_', ' ')}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Clients() {
  const [data, setData] = useState(CLIENTS_DATA);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('name');
  const [selected, setSelected] = useState(null);
  const searchRef = useRef(null);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
      if (e.key === '/' && searchRef.current) { e.preventDefault(); searchRef.current.focus(); }
      if (e.key === 'Escape') { setSelected(null); }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const updateClient = (id, updates) => {
    setData(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
    if (selected?.id === id) {
      setSelected(prev => ({ ...prev, ...updates }));
    }
  };

  const openProfile = (c) => {
    setSelected(c);
  };

  const refDate = new Date('2026-04-13');
  const ninetyDaysAgo = new Date(refDate);
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

  const searched = data.filter(c => {
    if (!search) return true;
    const q = search.toLowerCase();
    const fullName = `${c.first_name} ${c.last_name}`.toLowerCase();
    return fullName.includes(q) || (c.email && c.email.toLowerCase().includes(q)) || (c.phone && c.phone.includes(q));
  });

  const filtered = searched
    .filter(c => {
      if (filter === 'active') return c.last_visit && new Date(c.last_visit) >= ninetyDaysAgo;
      if (filter === 'lapsed') return !c.last_visit || new Date(c.last_visit) < ninetyDaysAgo;
      if (filter === 'vip') return c.tags?.includes('VIP');
      return true;
    })
    .sort((a, b) => {
      if (sort === 'name') return `${a.first_name} ${a.last_name}`.localeCompare(`${b.first_name} ${b.last_name}`);
      if (sort === 'last_visit') return (b.last_visit || '').localeCompare(a.last_visit || '');
      if (sort === 'total_spent') return (b.total_spent || 0) - (a.total_spent || 0);
      if (sort === 'visits') return (b.total_visits || 0) - (a.total_visits || 0);
      return 0;
    });

  return (
    <div className="flex gap-0 animate-fade-in-up">
      <div className={`flex-1 min-w-0 transition-all duration-300 ${selected ? 'lg:mr-[460px]' : ''}`}>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-white text-xl font-medium">Clients</h1>
            <p className="text-[#52525b] text-xs mt-1">{data.length} total</p>
          </div>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#52525b]" />
            <input
              ref={searchRef}
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search clients…"
              className="bg-[#111113] border border-white/[0.06] rounded-lg pl-9 pr-8 py-2 text-white text-sm w-64 focus:outline-none focus:border-white/[0.1] placeholder:text-[#52525b] transition-colors"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#52525b] hover:text-white transition-colors">
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Filter row */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex bg-[#111113] border border-white/[0.06] rounded-lg p-0.5">
            {FILTERS.map(f => (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-all ${
                  filter === f.value
                    ? 'bg-white/[0.08] text-white'
                    : 'text-[#71717a] hover:text-[#a1a1aa]'
                }`}
              >
                {f.label}
                {f.value === 'all' && (
                  <span className="ml-1.5 text-[10px] text-[#52525b]">{data.length}</span>
                )}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5 text-[#71717a]">
            <ArrowUpDown size={12} />
            <select
              value={sort}
              onChange={e => setSort(e.target.value)}
              className="bg-transparent text-xs focus:outline-none text-[#71717a] cursor-pointer hover:text-[#a1a1aa] transition-colors"
            >
              {SORTS.map(s => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Table */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 bg-[#111113] border border-white/[0.06] rounded-xl">
            <div className="w-14 h-14 rounded-full bg-white/[0.04] flex items-center justify-center mb-4">
              <Users size={24} className="text-[#52525b]" />
            </div>
            <p className="text-[#71717a] text-sm font-medium">No clients found</p>
            <p className="text-[#52525b] text-xs mt-1">
              {search ? 'Try a different search term' : 'Clients will appear here after their first booking'}
            </p>
          </div>
        ) : (
          <div className="bg-[#111113] border border-white/[0.06] rounded-xl overflow-hidden">
            {/* Table header */}
            <div className="hidden lg:grid grid-cols-[1fr_80px_120px_100px_90px] gap-2 px-5 h-10 items-center border-b border-white/[0.06]">
              {COLS.map(col => (
                <span key={col} className="text-[#52525b] text-[10px] font-medium tracking-wider uppercase">{col}</span>
              ))}
            </div>

            {/* Table rows */}
            {filtered.map((c) => {
              const status = clientStatus(c);
              const isSelected = selected?.id === c.id;

              return (
                <div
                  key={c.id}
                  onClick={() => openProfile(c)}
                  className={`grid lg:grid-cols-[1fr_80px_120px_100px_90px] gap-2 px-5 h-[52px] items-center border-b border-white/[0.04] last:border-0 cursor-pointer transition-colors group ${
                    isSelected ? 'bg-white/[0.04]' : 'hover:bg-white/[0.02]'
                  }`}
                >
                  {/* CLIENT */}
                  <div className="flex items-center gap-3 min-w-0">
                    <Initials name={`${c.first_name} ${c.last_name}`} />
                    <div className="min-w-0">
                      <p className="text-white text-sm font-medium truncate">{c.first_name} {c.last_name}</p>
                      <div className="flex items-center gap-2 mt-px">
                        {c.email && <span className="text-[#52525b] text-[10px] truncate">{c.email}</span>}
                        {c.phone && <span className="text-[#52525b] text-[10px] hidden xl:inline">· {c.phone}</span>}
                      </div>
                    </div>
                  </div>

                  {/* VISITS */}
                  <div className="hidden lg:block">
                    <span className="text-white text-sm font-mono">{c.total_visits ?? 0}</span>
                  </div>

                  {/* LAST VISIT */}
                  <div className="hidden lg:flex justify-end">
                    <LastVisitCell lastVisit={c.last_visit} />
                  </div>

                  {/* SPENT */}
                  <div className="hidden lg:block text-right">
                    <span className="text-white text-sm font-mono font-medium">€{c.total_spent ?? 0}</span>
                  </div>

                  {/* STATUS */}
                  <div className="hidden lg:flex justify-end items-center gap-2">
                    <StatusDot status={status} />
                    <ChevronRight size={14} className="text-[#52525b] opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>

                  {/* Mobile summary */}
                  <div className="flex lg:hidden items-center gap-3 col-span-full -mt-1 mb-1">
                    <span className="text-[#71717a] text-[10px]">{c.total_visits ?? 0} visits</span>
                    <span className="text-[#52525b]">·</span>
                    <span className="text-[#71717a] text-[10px]">€{c.total_spent ?? 0}</span>
                    <span className="flex-1" />
                    <StatusDot status={status} />
                  </div>
                </div>
              );
            })}

            {/* Footer count */}
            <div className="px-5 h-9 flex items-center border-t border-white/[0.06]">
              <span className="text-[#52525b] text-[10px]">Showing {filtered.length} of {data.length} clients</span>
            </div>
          </div>
        )}
      </div>

      {/* Profile panel */}
      {selected && (
        <ProfilePanel
          client={selected}
          onClose={() => setSelected(null)}
          onUpdateClient={updateClient}
        />
      )}
    </div>
  );
}
