'use client';

import { useEffect, useState } from 'react';
import { adminFetch } from '@/lib/auth';
import { useBranding } from '@/app/admin/branding-context';
import { useToast } from '@/app/admin/layout';
import { Loader2, Check, Building2, Clock, Bell, Shield, CreditCard, Image, Info } from 'lucide-react';

const BUSINESS_TYPES = [
  { value: 'hair_salon', label: 'Hair Salon' },
  { value: 'barber', label: 'Barbershop' },
  { value: 'beauty', label: 'Beauty & Aesthetics' },
  { value: 'wellness', label: 'Wellness & Spa' },
  { value: 'clinic', label: 'Clinic / Medical Aesthetics' },
  { value: 'other', label: 'Other' },
];

const NOTICE_OPTIONS = [
  { value: 1, label: '1 hour' },
  { value: 2, label: '2 hours' },
  { value: 4, label: '4 hours' },
  { value: 24, label: '24 hours' },
  { value: 48, label: '48 hours' },
];

const MAX_ADVANCE = [
  { value: 7, label: '1 week' },
  { value: 14, label: '2 weeks' },
  { value: 30, label: '1 month' },
  { value: 90, label: '3 months' },
];

const SLOT_INTERVALS = [
  { value: 15, label: '15 minutes' },
  { value: 30, label: '30 minutes' },
  { value: 45, label: '45 minutes' },
  { value: 60, label: '60 minutes' },
];

const inputCls = 'w-full bg-[#1a1a1e] border border-white/[0.06] rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-white/20 transition-colors';

function Toggle({ checked, onChange, label, description, disabled, badge }) {
  return (
    <label className={`flex items-start gap-3 py-2 ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={`relative w-9 h-5 rounded-full transition-colors flex-shrink-0 mt-0.5 ${checked ? 'bg-white' : 'bg-white/[0.06]'}`}
      >
        <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full transition-transform ${checked ? 'translate-x-4 bg-[#09090b]' : 'bg-white/40'}`} />
      </button>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-white text-sm">{label}</span>
          {badge && (
            <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-white/[0.06] text-[#a1a1aa] border border-white/[0.06] font-medium tracking-wide uppercase">
              {badge}
            </span>
          )}
        </div>
        {description && <p className="text-[#52525b] text-[11px] mt-0.5">{description}</p>}
      </div>
    </label>
  );
}

function Section({ icon: Icon, title, description, children }) {
  return (
    <section className="bg-[#111113] border border-white/[0.06] rounded-xl overflow-hidden">
      <div className="px-6 h-14 flex items-center gap-3 border-b border-white/[0.06]">
        <div className="w-8 h-8 rounded-lg bg-white/[0.04] flex items-center justify-center flex-shrink-0">
          <Icon className="w-4 h-4 text-[#a1a1aa]" />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-white text-sm font-medium">{title}</h2>
          {description && <p className="text-[#52525b] text-[11px]">{description}</p>}
        </div>
      </div>
      <div className="p-6 space-y-5">{children}</div>
    </section>
  );
}

function Field({ label, hint, children }) {
  return (
    <div>
      <label className="text-[#71717a] text-[11px] font-medium tracking-wide uppercase block mb-2">{label}</label>
      {children}
      {hint && <p className="text-[#52525b] text-[10px] mt-1.5">{hint}</p>}
    </div>
  );
}

export default function SettingsPage() {
  const { settings, loading, refresh } = useBranding();
  const { addToast } = useToast();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    business_name: '',
    business_type: 'hair_salon',
    timezone: 'Europe/Dublin',
    address: '',
    phone: '',
    email: '',
    website: '',
    min_notice_hours: 2,
    max_advance_days: 90,
    slot_interval_mins: 30,
    allow_same_day: true,
    require_phone: true,
    allow_booking_notes: true,
    cancellation_hours: 24,
    cancellation_policy: '',
    show_cancellation_policy: true,
    reminders_enabled: true,
    reminder_hours_before: 24,
    reminder_2hr_enabled: true,
    sms_reminders: false,
    deposit_required: false,
    full_payment_upfront: false,
    buffer_between_appts_mins: 0,
  });

  useEffect(() => {
    if (settings) setForm(prev => ({ ...prev, ...settings }));
  }, [settings]);

  const set = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

  const save = async () => {
    setSaving(true);
    try {
      const r = await adminFetch('/api/admin/settings', { method: 'PUT', body: JSON.stringify(form) });
      if (!r.ok) throw new Error('save');
      await refresh();
      addToast('Settings saved');
    } catch {
      addToast('Failed to save settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading && !settings) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <Loader2 className="w-6 h-6 text-white/20 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-xl font-medium text-white mb-6">Settings</h1>

      <div className="space-y-6">
        {/* ── Business Profile ── */}
        <Section icon={Building2} title="Business Profile" description="Your salon's public identity">
          <Field label="Salon Name">
            <input
              value={form.business_name}
              onChange={e => set('business_name', e.target.value)}
              className={inputCls}
              placeholder="e.g. The Strand Salon"
            />
          </Field>

          <Field label="Business Type">
            <select value={form.business_type} onChange={e => set('business_type', e.target.value)} className={inputCls}>
              {BUSINESS_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </Field>

          <Field label="Address">
            <input value={form.address || ''} onChange={e => set('address', e.target.value)} className={inputCls} placeholder="42 Grafton Street, Dublin 2" />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Field label="Phone">
              <input value={form.phone || ''} onChange={e => set('phone', e.target.value)} className={inputCls} placeholder="+353 1 234 5678" />
            </Field>
            <Field label="Email">
              <input value={form.email || ''} onChange={e => set('email', e.target.value)} className={inputCls} placeholder="hello@yoursalon.ie" />
            </Field>
          </div>

          <Field label="Website">
            <input value={form.website || ''} onChange={e => set('website', e.target.value)} className={inputCls} placeholder="https://yoursalon.ie" />
          </Field>

          <div>
            <label className="text-[#71717a] text-[11px] font-medium tracking-wide uppercase block mb-2">Logo</label>
            <div className="border-2 border-dashed border-white/[0.06] rounded-xl p-8 text-center hover:border-white/[0.1] transition-colors cursor-pointer group">
              <Image className="w-8 h-8 text-[#52525b] mx-auto mb-2 group-hover:text-[#71717a] transition-colors" />
              <p className="text-[#71717a] text-xs">Click to upload your logo</p>
              <p className="text-[#52525b] text-[10px] mt-1">PNG, JPG up to 2 MB</p>
            </div>
          </div>
        </Section>

        {/* ── Booking Rules ── */}
        <Section icon={Clock} title="Booking Rules" description="Control how clients book appointments">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Field label="Slot Interval" hint="Time increments shown to clients">
              <select value={form.slot_interval_mins} onChange={e => set('slot_interval_mins', +e.target.value)} className={inputCls}>
                {SLOT_INTERVALS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </Field>
            <Field label="Minimum Notice" hint="How far in advance bookings must be made">
              <select value={form.min_notice_hours} onChange={e => set('min_notice_hours', +e.target.value)} className={inputCls}>
                {NOTICE_OPTIONS.map(n => <option key={n.value} value={n.value}>{n.label}</option>)}
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Field label="Maximum Advance Booking" hint="How far ahead clients can book">
              <select value={form.max_advance_days} onChange={e => set('max_advance_days', +e.target.value)} className={inputCls}>
                {MAX_ADVANCE.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
              </select>
            </Field>
            <Field label="Buffer Between Appointments" hint="Prep time between back-to-back bookings">
              <select value={form.buffer_between_appts_mins} onChange={e => set('buffer_between_appts_mins', +e.target.value)} className={inputCls}>
                {[0, 5, 10, 15, 30].map(m => <option key={m} value={m}>{m === 0 ? 'No buffer' : `${m} minutes`}</option>)}
              </select>
            </Field>
          </div>

          <div className="pt-3 space-y-1 border-t border-white/[0.06]">
            <Toggle checked={form.allow_same_day} onChange={v => set('allow_same_day', v)} label="Allow same-day booking" description="Let clients book appointments for today" />
            <Toggle checked={form.require_phone} onChange={v => set('require_phone', v)} label="Require phone number" description="Phone number is mandatory when booking" />
            <Toggle checked={form.allow_booking_notes} onChange={v => set('allow_booking_notes', v)} label="Allow booking notes" description="Clients can add special requests or notes" />
          </div>
        </Section>

        {/* ── Cancellation Policy ── */}
        <Section icon={Shield} title="Cancellation Policy" description="Set expectations and protect your time">
          <Field label="Cancellation Notice Required">
            <select value={form.cancellation_hours} onChange={e => set('cancellation_hours', +e.target.value)} className={inputCls}>
              {[1, 2, 4, 6, 12, 24, 48, 72].map(h => (
                <option key={h} value={h}>{h} hour{h !== 1 ? 's' : ''}</option>
              ))}
            </select>
          </Field>

          <Field label="Policy Text">
            <textarea
              value={form.cancellation_policy}
              onChange={e => set('cancellation_policy', e.target.value)}
              rows={4}
              className={`${inputCls} resize-y min-h-[100px]`}
              placeholder="e.g. Cancellations within 24 hours may incur a 50% charge."
            />
          </Field>

          <Toggle
            checked={form.show_cancellation_policy}
            onChange={v => set('show_cancellation_policy', v)}
            label="Show policy on booking page"
            description="Display your cancellation policy before clients confirm"
          />
        </Section>

        {/* ── Notifications ── */}
        <Section icon={Bell} title="Notifications" description="Keep clients informed and reduce no-shows">
          <div className="space-y-1">
            <Toggle checked={form.reminders_enabled} onChange={v => set('reminders_enabled', v)} label="Email booking confirmation" description="Send a confirmation email when a booking is made" />
            <Toggle checked={form.reminders_enabled} onChange={v => set('reminders_enabled', v)} label="24-hour email reminder" description="Reduce no-shows with a day-before reminder" />
            <Toggle checked={form.reminder_2hr_enabled} onChange={v => set('reminder_2hr_enabled', v)} label="2-hour email reminder" description="Final reminder close to appointment time" />
            <Toggle checked={false} onChange={() => {}} disabled label="SMS reminders" description="Text message reminders to clients" badge="Coming Soon" />
          </div>

          <div className="flex gap-3 rounded-lg bg-[#1a1a1e] border border-white/[0.06] px-4 py-3">
            <Info className="w-4 h-4 text-[#71717a] flex-shrink-0 mt-0.5" />
            <p className="text-[#52525b] text-[11px] leading-relaxed">
              Demo mode — notification preferences are saved but no emails are sent. Connect your email provider with a single integration when you go live.
            </p>
          </div>
        </Section>

        {/* ── Payment Settings ── */}
        <Section icon={CreditCard} title="Payment Settings" description="Collect payments and deposits online">
          <div className="space-y-1">
            <Toggle checked={false} onChange={() => {}} disabled label="Require deposit at booking" description="Collect a deposit when clients book online" badge="Coming Soon" />
            <Toggle checked={false} onChange={() => {}} disabled label="Full payment upfront" description="Collect full service payment at booking time" badge="Coming Soon" />
          </div>

          <div className="flex gap-3 rounded-lg bg-[#1a1a1e] border border-white/[0.06] px-4 py-3">
            <CreditCard className="w-4 h-4 text-[#71717a] flex-shrink-0 mt-0.5" />
            <p className="text-[#52525b] text-[11px] leading-relaxed">
              Payment processing via Stripe is on our roadmap. You'll be able to collect deposits, process payments, and manage refunds directly from your dashboard.
            </p>
          </div>
        </Section>
      </div>

      {/* ── Sticky Save Bar ── */}
      <div className="sticky bottom-0 mt-8 -mx-4 lg:-mx-8 px-4 lg:px-8 py-4 bg-[#09090b]/80 backdrop-blur-xl border-t border-white/[0.06]">
        <button
          type="button"
          onClick={save}
          disabled={saving || !form.business_name?.trim()}
          className="inline-flex items-center gap-2 bg-white text-[#09090b] px-6 h-10 rounded-lg text-sm font-semibold hover:bg-white/90 disabled:opacity-30 disabled:cursor-not-allowed btn-press transition-colors"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
          Save Changes
        </button>
      </div>
    </div>
  );
}
