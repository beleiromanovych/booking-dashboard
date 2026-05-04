import { v4 as uuidv4 } from 'uuid';
import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

const MONGO_URL = process.env.MONGO_URL;
const DB_NAME = process.env.DB_NAME || 'strand_salon_db';
const JWT_SECRET = process.env.JWT_SECRET || 'strand-salon-jwt-secret-vexo-2024';

class InMemoryCollection {
  constructor() { this.docs = []; }
  _filter(query) {
    let results = [...this.docs];
    for (const [key, val] of Object.entries(query)) {
      if (val && typeof val === 'object' && !Array.isArray(val)) {
        if (val.$ne !== undefined) results = results.filter(d => d[key] !== val.$ne);
        if (val.$in) results = results.filter(d => val.$in.includes(d[key]));
        if (val.$gte !== undefined) results = results.filter(d => d[key] >= val.$gte);
        if (val.$lte !== undefined) results = results.filter(d => d[key] <= val.$lte);
      } else {
        results = results.filter(d => d[key] === val);
      }
    }
    return results;
  }
  find(query = {}) {
    const self = this;
    const makeCursor = (results) => ({
      toArray: async () => results,
      sort: (s) => {
        const entries = Object.entries(s);
        results.sort((a, b) => { for (const [k, dir] of entries) { const cmp = String(a[k] || '').localeCompare(String(b[k] || '')); if (cmp !== 0) return dir === -1 ? -cmp : cmp; } return 0; });
        return makeCursor(results);
      },
      limit: (n) => makeCursor(results.slice(0, n)),
    });
    return makeCursor(self._filter(query));
  }
  async findOne(query = {}) { return this._filter(query)[0] || null; }
  async insertOne(doc) { this.docs.push({ ...doc }); return { insertedId: doc.id || doc._id }; }
  async insertMany(docs) { docs.forEach(d => this.docs.push({ ...d })); return { insertedCount: docs.length }; }
  async updateOne(query, update, opts = {}) {
    const idx = this.docs.findIndex(d => Object.entries(query).every(([k, v]) => d[k] === v));
    if (idx >= 0) { Object.assign(this.docs[idx], update.$set || {}); return { modifiedCount: 1 }; }
    if (opts.upsert) { this.docs.push({ ...query, ...(update.$set || {}) }); return { upsertedCount: 1 }; }
    return { modifiedCount: 0 };
  }
  async countDocuments(query = {}) { return this._filter(query).length; }
  async deleteMany() { const n = this.docs.length; this.docs = []; return { deletedCount: n }; }
}

class InMemoryDb {
  constructor() { this.collections = {}; }
  collection(name) { if (!this.collections[name]) this.collections[name] = new InMemoryCollection(); return this.collections[name]; }
}

let cachedDb = null;
let useMongo = false;
async function getDb() {
  if (cachedDb) return cachedDb;
  if (MONGO_URL) {
    try {
      const { MongoClient } = await import('mongodb');
      const client = new MongoClient(MONGO_URL);
      await client.connect();
      cachedDb = client.db(DB_NAME);
      useMongo = true;
      return cachedDb;
    } catch (e) {
      console.warn('MongoDB unavailable, using in-memory store:', e.message);
    }
  }
  cachedDb = new InMemoryDb();
  await autoSeedIfEmpty(cachedDb);
  return cachedDb;
}

async function autoSeedIfEmpty(db) {
  const svcs = await db.collection('services').find();
  const arr = await svcs.toArray();
  if (arr.length === 0) await doSeed(db);
}

function json(data, status = 200) {
  return NextResponse.json(data, { status, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type,Authorization' } });
}

function timeToMinutes(t) { const [h, m] = t.split(':').map(Number); return h * 60 + m; }
function minutesToTime(m) { return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; }
function fmtDate(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
function genRef() { return 'STR-' + Math.random().toString(36).substring(2, 7).toUpperCase(); }
function genToken(p) { return jwt.sign(p, JWT_SECRET, { expiresIn: '7d' }); }
function verifyToken(t) { return jwt.verify(t, JWT_SECRET); }
function getAuth(req) {
  const h = req.headers.get('authorization');
  if (!h || !h.startsWith('Bearer ')) return null;
  try { return verifyToken(h.split(' ')[1]); } catch { return null; }
}

async function getServices() {
  const db = await getDb();
  const svcs = await db.collection('services').find({ active: { $ne: false } }).toArray();
  return json({ data: svcs.map(({ _id, ...s }) => s) });
}

async function getStaff() {
  const db = await getDb();
  const staff = await db.collection('staff').find({ available: { $ne: false } }).toArray();
  return json({ data: staff.map(({ _id, ...s }) => s) });
}

async function getAvailability(req) {
  const { searchParams } = new URL(req.url);
  const staffId = searchParams.get('staff_id');
  const dateStr = searchParams.get('date');
  const serviceId = searchParams.get('service_id');
  if (!dateStr || !serviceId) return json({ slots: [] });

  const db = await getDb();
  const svc = await db.collection('services').findOne({ id: serviceId });
  if (!svc) return json({ slots: [] });
  const dur = svc.duration_mins;
  const [y, mo, da] = dateStr.split('-').map(Number);
  const dow = new Date(y, mo - 1, da).getDay();
  if (dow === 0) return json({ slots: [] });

  let sids = [];
  if (staffId && staffId !== 'any') { sids = [staffId]; }
  else { const all = await db.collection('staff').find({ available: { $ne: false } }).toArray(); sids = all.map(s => s.id); }

  const avails = await db.collection('availability').find({ staff_id: { $in: sids }, day_of_week: dow }).toArray();
  const bookings = await db.collection('appointments').find({ staff_id: { $in: sids }, date: dateStr, status: { $ne: 'cancelled' } }).toArray();
  const bSvcIds = [...new Set(bookings.map(b => b.service_id))];
  const bSvcs = await db.collection('services').find({ id: { $in: bSvcIds } }).toArray();
  const svcMap = Object.fromEntries(bSvcs.map(s => [s.id, s]));

  const slots = [];
  for (const av of avails) {
    const st = timeToMinutes(av.start_time), en = timeToMinutes(av.end_time);
    for (let s = st; s + dur <= en; s += 30) {
      const e = s + dur;
      const sBookings = bookings.filter(b => b.staff_id === av.staff_id);
      let free = true;
      for (const b of sBookings) {
        const bs = timeToMinutes(b.start_time), be = bs + (svcMap[b.service_id]?.duration_mins || 30);
        if (s < be && e > bs) { free = false; break; }
      }
      if (free) slots.push({ time: minutesToTime(s), staff_id: av.staff_id });
    }
  }

  let filtered = slots;
  if (dateStr === fmtDate(new Date())) {
    const now = new Date(); const cur = now.getHours() * 60 + now.getMinutes() + 60;
    filtered = slots.filter(s => timeToMinutes(s.time) >= cur);
  }

  if (!staffId || staffId === 'any') {
    const tm = new Map();
    for (const s of filtered) { if (!tm.has(s.time)) tm.set(s.time, s); }
    return json({ slots: Array.from(tm.values()).sort((a, b) => a.time.localeCompare(b.time)) });
  }
  return json({ slots: filtered.sort((a, b) => a.time.localeCompare(b.time)) });
}

const SETTINGS_DOC_ID = 'business';

function defaultBusinessSettings() {
  return {
    id: SETTINGS_DOC_ID,
    business_name: 'The Strand Salon',
    business_type: 'hair_salon',
    timezone: 'Europe/Dublin',
    address: '42 Grafton Street, Dublin 2, D02 KF82',
    phone: '+353 1 234 5678',
    email: 'hello@thestrandsalon.ie',
    website: 'https://thestrandsalon.ie',
    min_notice_hours: 2,
    max_advance_days: 90,
    slot_interval_mins: 30,
    allow_same_day: true,
    require_phone: true,
    allow_booking_notes: true,
    cancellation_hours: 24,
    cancellation_policy: 'We kindly ask for at least 24 hours notice for cancellations. Late cancellations or no-shows may incur a charge of 50% of the service price.',
    show_cancellation_policy: true,
    reminders_enabled: true,
    reminder_hours_before: 24,
    reminder_2hr_enabled: true,
    sms_reminders: false,
    deposit_required: false,
    full_payment_upfront: false,
    buffer_between_appts_mins: 0,
  };
}

async function getMergedSettings(db) {
  const doc = await db.collection('business_settings').findOne({ id: SETTINGS_DOC_ID });
  const base = defaultBusinessSettings();
  if (!doc) return base;
  const { _id, ...rest } = doc;
  return { ...base, ...rest };
}

async function createBooking(req) {
  const db = await getDb();
  const body = await req.json();
  const { service_id, staff_id, date, start_time, customer } = body;
  if (!service_id || !date || !start_time || !customer) return json({ error: 'Missing fields' }, 400);

  const settings = await getMergedSettings(db);
  const minH = settings.min_notice_hours || 2;
  const [yy, mm, dd] = date.split('-').map(Number);
  const [th, tmin] = start_time.split(':').map(Number);
  const apptStart = new Date(yy, mm - 1, dd, th, tmin, 0, 0);
  const diffH = (apptStart.getTime() - Date.now()) / 3600000;
  if (diffH < minH) {
    return json({ error: `Bookings must be at least ${minH} hour${minH === 1 ? '' : 's'} in advance.` }, 400);
  }

  const svc = await db.collection('services').findOne({ id: service_id });
  if (!svc) return json({ error: 'Service not found' }, 400);

  let sid = staff_id;
  if (!sid || sid === 'any') {
    const [y, mo, da] = date.split('-').map(Number);
    const dow = new Date(y, mo - 1, da).getDay();
    const sm = timeToMinutes(start_time), em = sm + svc.duration_mins;
    const avails = await db.collection('availability').find({ day_of_week: dow }).toArray();
    const possible = avails.filter(a => sm >= timeToMinutes(a.start_time) && em <= timeToMinutes(a.end_time)).map(a => a.staff_id);
    const conflicts = await db.collection('appointments').find({ staff_id: { $in: possible }, date, status: { $ne: 'cancelled' } }).toArray();
    const cSvcs = await db.collection('services').find({ id: { $in: [...new Set(conflicts.map(c => c.service_id))] } }).toArray();
    const cMap = Object.fromEntries(cSvcs.map(s => [s.id, s]));
    const free = possible.filter(p => !conflicts.filter(c => c.staff_id === p).some(c => { const cs = timeToMinutes(c.start_time), ce = cs + (cMap[c.service_id]?.duration_mins || 30); return sm < ce && em > cs; }));
    if (free.length === 0) return json({ error: 'No staff available' }, 400);
    sid = free[0];
  }

  const staffMember = await db.collection('staff').findOne({ id: sid });
  if (!staffMember) return json({ error: 'Staff not found' }, 400);

  let cust = await db.collection('customers').findOne({ email: customer.email.toLowerCase() });
  let custId;
  if (cust) { custId = cust.id; }
  else {
    custId = uuidv4();
    await db.collection('customers').insertOne({ id: custId, email: customer.email.toLowerCase(), first_name: customer.firstName, last_name: customer.lastName, phone: customer.phone || '', notes: '', tags: [], created_at: new Date().toISOString() });
  }

  const ref = genRef();
  const appt = { id: uuidv4(), customer_id: custId, staff_id: sid, service_id, date, start_time, status: 'confirmed', notes: '', reference: ref, created_at: new Date().toISOString() };
  await db.collection('appointments').insertOne(appt);

  return json({ data: { ...appt, service_name: svc.name, service_price: svc.price, service_duration: svc.duration_mins, staff_name: staffMember.name, customer_name: `${customer.firstName} ${customer.lastName}`, customer_email: customer.email } });
}

async function adminLogin(req) {
  const { email, password } = await req.json();
  if (email === 'admin@demo.com' && password === 'demo123') {
    return json({ token: genToken({ role: 'admin', email }), user: { email, name: 'Admin' } });
  }
  return json({ error: 'Invalid credentials' }, 401);
}

async function adminStats() {
  const db = await getDb();
  const today = fmtDate(new Date());
  const now = new Date();

  const todayAppts = await db.collection('appointments').find({ date: today, status: { $ne: 'cancelled' } }).toArray();
  const todayCount = todayAppts.length;

  const yesterday = new Date(now); yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = fmtDate(yesterday);
  const yesterdayCount = await db.collection('appointments').countDocuments({ date: yesterdayStr, status: { $ne: 'cancelled' } });

  const totalBookings = await db.collection('appointments').countDocuments({ status: { $ne: 'cancelled' } });
  const totalClients = await db.collection('customers').countDocuments();

  const allSvcs = await db.collection('services').find().toArray();
  const svcMap = Object.fromEntries(allSvcs.map(s => [s.id, s]));

  const todayRevenue = todayAppts.reduce((t, a) => t + (svcMap[a.service_id]?.price || 0), 0);

  const weekStart = new Date(now);
  const dayOfWeek = weekStart.getDay();
  const diff = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  weekStart.setDate(weekStart.getDate() - diff);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);
  const weekAppts = await db.collection('appointments').find({
    date: { $gte: fmtDate(weekStart), $lte: fmtDate(weekEnd) },
    status: { $ne: 'cancelled' }
  }).toArray();
  const weekRevenue = weekAppts.reduce((t, a) => t + (svcMap[a.service_id]?.price || 0), 0);

  const lastWeekStart = new Date(weekStart); lastWeekStart.setDate(lastWeekStart.getDate() - 7);
  const lastWeekEnd = new Date(weekStart); lastWeekEnd.setDate(lastWeekEnd.getDate() - 1);
  const lastWeekAppts = await db.collection('appointments').find({
    date: { $gte: fmtDate(lastWeekStart), $lte: fmtDate(lastWeekEnd) },
    status: { $ne: 'cancelled' }
  }).toArray();
  const lastWeekRevenue = lastWeekAppts.reduce((t, a) => t + (svcMap[a.service_id]?.price || 0), 0);

  const sparkline = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now); d.setDate(d.getDate() - i);
    const ds = fmtDate(d);
    const dayAppts = await db.collection('appointments').find({ date: ds, status: { $ne: 'cancelled' } }).toArray();
    const dayRev = dayAppts.reduce((t, a) => t + (svcMap[a.service_id]?.price || 0), 0);
    sparkline.push({ date: ds, revenue: dayRev, bookings: dayAppts.length });
  }

  const twoHoursFromNow = now.getHours() * 60 + now.getMinutes() + 120;
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const upcomingIn2h = todayAppts.filter(a => {
    const mins = timeToMinutes(a.start_time);
    return mins >= currentMinutes && mins <= twoHoursFromNow;
  }).length;

  const todaySched = await db.collection('appointments').find({ date: today }).sort({ start_time: 1 }).toArray();
  const cIds = [...new Set(todaySched.map(a => a.customer_id))];
  const stIds = [...new Set(todaySched.map(a => a.staff_id))];
  const custs = await db.collection('customers').find({ id: { $in: cIds } }).toArray();
  const staffs = await db.collection('staff').find({ id: { $in: stIds } }).toArray();
  const cM = Object.fromEntries(custs.map(c => [c.id, c]));
  const stM = Object.fromEntries(staffs.map(s => [s.id, s]));

  const schedule = todaySched.map(({ _id, ...a }) => ({
    ...a,
    customer_name: cM[a.customer_id] ? `${cM[a.customer_id].first_name} ${cM[a.customer_id].last_name}` : '?',
    customer_email: cM[a.customer_id]?.email || '',
    customer_phone: cM[a.customer_id]?.phone || '',
    staff_name: stM[a.staff_id]?.name || '?',
    service_name: svcMap[a.service_id]?.name || '?',
    service_price: svcMap[a.service_id]?.price || 0,
    service_duration: svcMap[a.service_id]?.duration_mins || 0
  }));

  const allStaff = await db.collection('staff').find().toArray();
  const staffStatus = [];
  for (const s of allStaff) {
    const staffBookings = todaySched.filter(a => a.staff_id === s.id && a.status !== 'cancelled');
    const nextAppt = staffBookings.find(a => timeToMinutes(a.start_time) >= currentMinutes);
    staffStatus.push({
      id: s.id,
      name: s.name,
      speciality: s.speciality,
      available: s.available !== false,
      bookings_today: staffBookings.length,
      next_appointment: nextAppt ? nextAppt.start_time : null,
      next_service: nextAppt ? (svcMap[nextAppt.service_id]?.name || '') : null,
    });
  }

  const recentAppts = await db.collection('appointments').find().sort({ created_at: -1 }).limit(10).toArray();
  const recentCIds = [...new Set(recentAppts.map(a => a.customer_id))];
  const recentCusts = await db.collection('customers').find({ id: { $in: recentCIds } }).toArray();
  const rcM = Object.fromEntries(recentCusts.map(c => [c.id, c]));
  const activity = recentAppts.map(a => ({
    id: a.id,
    type: a.status === 'cancelled' ? 'cancelled' : a.status === 'completed' ? 'completed' : a.status === 'confirmed' ? 'confirmed' : 'new_booking',
    customer_name: rcM[a.customer_id] ? `${rcM[a.customer_id].first_name} ${rcM[a.customer_id].last_name}` : '?',
    service_name: svcMap[a.service_id]?.name || '?',
    staff_name: stM[a.staff_id]?.name || allStaff.find(s => s.id === a.staff_id)?.name || '?',
    date: a.date,
    time: a.start_time,
    created_at: a.created_at,
    status: a.status,
  }));

  return json({
    data: {
      today_bookings: todayCount,
      yesterday_bookings: yesterdayCount,
      total_bookings: totalBookings,
      total_clients: totalClients,
      today_revenue: todayRevenue,
      week_revenue: weekRevenue,
      last_week_revenue: lastWeekRevenue,
      upcoming_2h: upcomingIn2h,
      sparkline,
      today_schedule: schedule,
      staff_status: staffStatus,
      activity,
    }
  });
}

async function adminBookings(req) {
  const db = await getDb();
  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');
  const staffF = searchParams.get('staff_id');
  const search = searchParams.get('search');
  const dateFrom = searchParams.get('date_from');
  const dateTo = searchParams.get('date_to');

  const q = {};
  if (status && status !== 'all') q.status = status;
  if (staffF) q.staff_id = staffF;
  if (dateFrom || dateTo) { q.date = {}; if (dateFrom) q.date.$gte = dateFrom; if (dateTo) q.date.$lte = dateTo; }

  let appts = await db.collection('appointments').find(q).sort({ date: -1, start_time: -1 }).toArray();
  const cIds = [...new Set(appts.map(a => a.customer_id))];
  const stIds = [...new Set(appts.map(a => a.staff_id))];
  const svIds = [...new Set(appts.map(a => a.service_id))];
  const custs = await db.collection('customers').find({ id: { $in: cIds } }).toArray();
  const staffs = await db.collection('staff').find({ id: { $in: stIds } }).toArray();
  const services = await db.collection('services').find({ id: { $in: svIds } }).toArray();
  const cM = Object.fromEntries(custs.map(c => [c.id, c]));
  const stM = Object.fromEntries(staffs.map(s => [s.id, s]));
  const svM = Object.fromEntries(services.map(s => [s.id, s]));

  let data = appts.map(({ _id, ...a }) => ({
    ...a,
    customer_name: cM[a.customer_id] ? `${cM[a.customer_id].first_name} ${cM[a.customer_id].last_name}` : '?',
    customer_email: cM[a.customer_id]?.email || '',
    customer_phone: cM[a.customer_id]?.phone || '',
    staff_name: stM[a.staff_id]?.name || '?',
    service_name: svM[a.service_id]?.name || '?',
    service_price: svM[a.service_id]?.price || 0,
    service_duration: svM[a.service_id]?.duration_mins || 0,
    service_description: svM[a.service_id]?.description || '',
  }));
  if (search) { const s = search.toLowerCase(); data = data.filter(d => d.customer_name.toLowerCase().includes(s) || d.customer_email.includes(s) || (d.customer_phone && d.customer_phone.includes(s))); }
  return json({ data });
}

async function adminUpdateBooking(req, id) {
  const db = await getDb();
  const body = await req.json();
  const up = {};
  if (body.status) up.status = body.status;
  if (body.notes !== undefined) up.notes = body.notes;
  if (body.date) up.date = body.date;
  if (body.start_time) up.start_time = body.start_time;
  up.updated_at = new Date().toISOString();
  await db.collection('appointments').updateOne({ id }, { $set: up });
  return json({ message: 'Updated' });
}

async function adminClients(req) {
  const db = await getDb();
  const { searchParams } = new URL(req.url);
  const search = searchParams.get('search');
  let custs = await db.collection('customers').find().toArray();
  if (search) { const s = search.toLowerCase(); custs = custs.filter(c => `${c.first_name} ${c.last_name}`.toLowerCase().includes(s) || c.email.includes(s) || (c.phone && c.phone.includes(s))); }

  const allSvcs = await db.collection('services').find().toArray();
  const svcMap = Object.fromEntries(allSvcs.map(s => [s.id, s]));
  const allAppts = await db.collection('appointments').find({ status: { $ne: 'cancelled' } }).toArray();

  const data = custs.map(({ _id, password_hash, ...c }) => {
    const cb = allAppts.filter(a => a.customer_id === c.id).sort((a, b) => b.date.localeCompare(a.date));
    const totalSpent = cb.reduce((t, a) => t + (svcMap[a.service_id]?.price || 0), 0);
    return {
      ...c,
      total_visits: cb.length,
      total_spent: totalSpent,
      avg_spend: cb.length > 0 ? Math.round(totalSpent / cb.length) : 0,
      last_visit: cb[0]?.date || null,
      tags: c.tags || [],
      notes: c.notes || '',
    };
  });
  return json({ data });
}

async function adminClientDetail(req, id) {
  const db = await getDb();
  const c = await db.collection('customers').findOne({ id });
  if (!c) return json({ error: 'Not found' }, 404);
  const { _id, password_hash, ...cust } = c;

  const allSvcs = await db.collection('services').find().toArray();
  const svcMap = Object.fromEntries(allSvcs.map(s => [s.id, s]));

  const appts = await db.collection('appointments').find({ customer_id: id }).sort({ date: -1 }).toArray();
  const stIds = [...new Set(appts.map(a => a.staff_id))];
  const staffs = await db.collection('staff').find({ id: { $in: stIds } }).toArray();
  const stM = Object.fromEntries(staffs.map(s => [s.id, s]));

  const bookings = appts.map(({ _id: x, ...a }) => ({
    ...a,
    service_name: svcMap[a.service_id]?.name,
    service_price: svcMap[a.service_id]?.price,
    service_duration: svcMap[a.service_id]?.duration_mins,
    staff_name: stM[a.staff_id]?.name
  }));

  const completed = bookings.filter(b => b.status !== 'cancelled');
  const totalSpent = completed.reduce((t, b) => t + (b.service_price || 0), 0);

  return json({
    data: {
      ...cust,
      bookings,
      total_visits: completed.length,
      total_spent: totalSpent,
      avg_spend: completed.length > 0 ? Math.round(totalSpent / completed.length) : 0,
      tags: cust.tags || [],
      notes: cust.notes || '',
    }
  });
}

async function adminUpdateClient(req, id) {
  const db = await getDb();
  const body = await req.json();
  const up = {};
  if (body.first_name !== undefined) up.first_name = body.first_name;
  if (body.last_name !== undefined) up.last_name = body.last_name;
  if (body.email !== undefined) up.email = body.email;
  if (body.phone !== undefined) up.phone = body.phone;
  if (body.notes !== undefined) up.notes = body.notes;
  if (body.tags !== undefined) up.tags = body.tags;
  up.updated_at = new Date().toISOString();
  await db.collection('customers').updateOne({ id }, { $set: up });
  return json({ message: 'Updated' });
}

async function adminGetServices() { const db = await getDb(); const s = await db.collection('services').find().toArray(); return json({ data: s.map(({ _id, ...x }) => x) }); }
async function adminAddService(req) {
  const db = await getDb(); const b = await req.json();
  const s = { id: uuidv4(), name: b.name, duration_mins: b.duration_mins, price: b.price, description: b.description || '', category: b.category || 'other', staff_ids: b.staff_ids || [], buffer_mins: b.buffer_mins || 0, active: true, sort_order: b.sort_order || 999, created_at: new Date().toISOString() };
  await db.collection('services').insertOne(s); return json({ data: s }, 201);
}
async function adminUpdateService(req, id) {
  const db = await getDb(); const b = await req.json(); const u = {};
  if (b.name !== undefined) u.name = b.name;
  if (b.duration_mins !== undefined) u.duration_mins = b.duration_mins;
  if (b.price !== undefined) u.price = b.price;
  if (b.description !== undefined) u.description = b.description;
  if (b.active !== undefined) u.active = b.active;
  if (b.category !== undefined) u.category = b.category;
  if (b.staff_ids !== undefined) u.staff_ids = b.staff_ids;
  if (b.buffer_mins !== undefined) u.buffer_mins = b.buffer_mins;
  if (b.sort_order !== undefined) u.sort_order = b.sort_order;
  u.updated_at = new Date().toISOString();
  await db.collection('services').updateOne({ id }, { $set: u }); return json({ message: 'Updated' });
}
async function adminGetStaff() {
  const db = await getDb(); const s = await db.collection('staff').find().toArray();
  const av = await db.collection('availability').find().toArray();
  const allSvcs = await db.collection('services').find().toArray();
  return json({ data: s.map(({ _id, ...x }) => ({
    ...x,
    availability: av.filter(a => a.staff_id === x.id).map(({ _id: y, ...a }) => a),
    services: allSvcs.filter(svc => !svc.staff_ids || svc.staff_ids.length === 0 || svc.staff_ids.includes(x.id)).map(svc => ({ id: svc.id, name: svc.name })),
  })) });
}
async function adminUpdateStaff(req, id) {
  const db = await getDb(); const b = await req.json(); const u = {};
  if (b.name !== undefined) u.name = b.name;
  if (b.speciality !== undefined) u.speciality = b.speciality;
  if (b.bio !== undefined) u.bio = b.bio;
  if (b.available !== undefined) u.available = b.available;
  if (b.color !== undefined) u.color = b.color;
  if (b.title !== undefined) u.title = b.title;
  u.updated_at = new Date().toISOString();
  await db.collection('staff').updateOne({ id }, { $set: u }); return json({ message: 'Updated' });
}

async function adminInsights(req) {
  const db = await getDb();
  const { searchParams } = new URL(req.url);
  const period = searchParams.get('period') || 'this_month';

  const now = new Date();
  let dateFrom, dateTo;
  if (period === 'this_week') {
    const d = new Date(now);
    const day = d.getDay();
    d.setDate(d.getDate() - (day === 0 ? 6 : day - 1));
    dateFrom = fmtDate(d);
    dateTo = fmtDate(now);
  } else if (period === 'this_month') {
    dateFrom = fmtDate(new Date(now.getFullYear(), now.getMonth(), 1));
    dateTo = fmtDate(now);
  } else if (period === 'last_month') {
    dateFrom = fmtDate(new Date(now.getFullYear(), now.getMonth() - 1, 1));
    dateTo = fmtDate(new Date(now.getFullYear(), now.getMonth(), 0));
  } else if (period === 'last_3_months') {
    dateFrom = fmtDate(new Date(now.getFullYear(), now.getMonth() - 3, 1));
    dateTo = fmtDate(now);
  } else {
    const from = searchParams.get('date_from');
    const to = searchParams.get('date_to');
    dateFrom = from || fmtDate(new Date(now.getFullYear(), now.getMonth(), 1));
    dateTo = to || fmtDate(now);
  }

  const allAppts = await db.collection('appointments').find({
    date: { $gte: dateFrom, $lte: dateTo }
  }).toArray();

  const allSvcs = await db.collection('services').find().toArray();
  const svcMap = Object.fromEntries(allSvcs.map(s => [s.id, s]));
  const allStaff = await db.collection('staff').find().toArray();
  const staffMap = Object.fromEntries(allStaff.map(s => [s.id, s]));

  const active = allAppts.filter(a => a.status !== 'cancelled');
  const cancelled = allAppts.filter(a => a.status === 'cancelled');
  const noShows = allAppts.filter(a => a.status === 'no_show');
  const completed = allAppts.filter(a => ['confirmed', 'completed'].includes(a.status));

  const totalRevenue = completed.reduce((t, a) => t + (svcMap[a.service_id]?.price || 0), 0);
  const avgBookingValue = completed.length > 0 ? Math.round(totalRevenue / completed.length) : 0;

  const dayCount = {};
  const svcCount = {};
  const staffRevenue = {};
  const staffBookings = {};
  const hourCount = {};
  const dailyRevenue = {};

  for (const a of completed) {
    const d = new Date(a.date + 'T00:00:00');
    const dow = d.getDay();
    dayCount[dow] = (dayCount[dow] || 0) + 1;

    const svcName = svcMap[a.service_id]?.name || 'Unknown';
    svcCount[svcName] = (svcCount[svcName] || 0) + 1;

    const sName = staffMap[a.staff_id]?.name || 'Unknown';
    staffRevenue[sName] = (staffRevenue[sName] || 0) + (svcMap[a.service_id]?.price || 0);
    staffBookings[sName] = (staffBookings[sName] || 0) + 1;

    const hour = parseInt(a.start_time.split(':')[0]);
    const dayName = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][dow];
    const key = `${dayName}-${hour}`;
    hourCount[key] = (hourCount[key] || 0) + 1;

    dailyRevenue[a.date] = (dailyRevenue[a.date] || 0) + (svcMap[a.service_id]?.price || 0);
  }

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const busiestDay = Object.entries(dayCount).sort((a, b) => b[1] - a[1])[0];
  const mostPopularService = Object.entries(svcCount).sort((a, b) => b[1] - a[1])[0];
  const mostBookedStaff = Object.entries(staffBookings).sort((a, b) => b[1] - a[1])[0];

  return json({
    data: {
      period: { from: dateFrom, to: dateTo },
      total_revenue: totalRevenue,
      total_bookings: completed.length,
      avg_booking_value: avgBookingValue,
      busiest_day: busiestDay ? dayNames[busiestDay[0]] : 'N/A',
      most_popular_service: mostPopularService ? mostPopularService[0] : 'N/A',
      most_booked_staff: mostBookedStaff ? mostBookedStaff[0] : 'N/A',
      no_show_rate: allAppts.length > 0 ? Math.round((noShows.length / allAppts.length) * 100) : 0,
      cancellation_rate: allAppts.length > 0 ? Math.round((cancelled.length / allAppts.length) * 100) : 0,
      revenue_over_time: Object.entries(dailyRevenue).sort((a, b) => a[0].localeCompare(b[0])).map(([date, revenue]) => ({ date, revenue })),
      bookings_by_service: Object.entries(svcCount).sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count })),
      bookings_by_day: dayNames.map((name, i) => ({ name, count: dayCount[i] || 0 })),
      heatmap: hourCount,
      staff_performance: Object.keys(staffBookings).map(name => ({
        name,
        bookings: staffBookings[name] || 0,
        revenue: staffRevenue[name] || 0,
      })),
    }
  });
}

async function adminGetSettings() {
  const db = await getDb();
  const data = await getMergedSettings(db);
  return json({ data });
}

async function adminPutSettings(req) {
  const db = await getDb();
  const body = await req.json();
  const cur = await getMergedSettings(db);
  const allowedBuffer = [0, 5, 10, 15, 30];
  const buf = Number(body.buffer_between_appts_mins);
  const next = {
    ...cur,
    business_name: typeof body.business_name === 'string' && body.business_name.trim() ? body.business_name.trim() : cur.business_name,
    business_type: typeof body.business_type === 'string' ? body.business_type : cur.business_type,
    timezone: typeof body.timezone === 'string' ? body.timezone : cur.timezone,
    address: typeof body.address === 'string' ? body.address : cur.address,
    phone: typeof body.phone === 'string' ? body.phone : cur.phone,
    email: typeof body.email === 'string' ? body.email : cur.email,
    website: typeof body.website === 'string' ? body.website : cur.website,
    min_notice_hours: Number.isFinite(Number(body.min_notice_hours)) ? Math.max(1, Math.min(72, Number(body.min_notice_hours))) : cur.min_notice_hours,
    max_advance_days: Number.isFinite(Number(body.max_advance_days)) ? Number(body.max_advance_days) : cur.max_advance_days,
    slot_interval_mins: [15, 30, 45, 60].includes(Number(body.slot_interval_mins)) ? Number(body.slot_interval_mins) : cur.slot_interval_mins,
    allow_same_day: typeof body.allow_same_day === 'boolean' ? body.allow_same_day : cur.allow_same_day,
    require_phone: typeof body.require_phone === 'boolean' ? body.require_phone : cur.require_phone,
    allow_booking_notes: typeof body.allow_booking_notes === 'boolean' ? body.allow_booking_notes : cur.allow_booking_notes,
    cancellation_hours: Number.isFinite(Number(body.cancellation_hours)) ? Math.max(1, Math.min(168, Number(body.cancellation_hours))) : cur.cancellation_hours,
    cancellation_policy: typeof body.cancellation_policy === 'string' ? body.cancellation_policy : cur.cancellation_policy,
    show_cancellation_policy: typeof body.show_cancellation_policy === 'boolean' ? body.show_cancellation_policy : cur.show_cancellation_policy,
    reminders_enabled: typeof body.reminders_enabled === 'boolean' ? body.reminders_enabled : cur.reminders_enabled,
    reminder_hours_before: Number.isFinite(Number(body.reminder_hours_before)) ? Math.max(1, Math.min(168, Number(body.reminder_hours_before))) : cur.reminder_hours_before,
    reminder_2hr_enabled: typeof body.reminder_2hr_enabled === 'boolean' ? body.reminder_2hr_enabled : cur.reminder_2hr_enabled,
    sms_reminders: typeof body.sms_reminders === 'boolean' ? body.sms_reminders : cur.sms_reminders,
    deposit_required: typeof body.deposit_required === 'boolean' ? body.deposit_required : cur.deposit_required,
    full_payment_upfront: typeof body.full_payment_upfront === 'boolean' ? body.full_payment_upfront : cur.full_payment_upfront,
    buffer_between_appts_mins: allowedBuffer.includes(buf) ? buf : cur.buffer_between_appts_mins,
    updated_at: new Date().toISOString(),
  };
  await db.collection('business_settings').updateOne({ id: SETTINGS_DOC_ID }, { $set: next }, { upsert: true });
  return json({ data: next });
}

async function seed() {
  const db = await getDb();
  await Promise.all(['services', 'staff', 'availability', 'appointments', 'customers', 'business_settings'].map(c => db.collection(c).deleteMany({})));
  return doSeed(db);
}

async function doSeed(db) {

  const services = [
    { id: uuidv4(), name: 'Cut & Blow Dry', duration_mins: 60, price: 55, description: 'Precision cut and professional blow dry.', category: 'hair', active: true, sort_order: 1 },
    { id: uuidv4(), name: 'Balayage', duration_mins: 150, price: 180, description: 'Hand-painted highlights for a natural sun-kissed look.', category: 'colour', active: true, sort_order: 2 },
    { id: uuidv4(), name: 'Root Colour', duration_mins: 90, price: 85, description: 'Seamless root touch-up to keep colour fresh.', category: 'colour', active: true, sort_order: 3 },
    { id: uuidv4(), name: 'Trim', duration_mins: 30, price: 35, description: 'Quick shape-up between full appointments.', category: 'hair', active: true, sort_order: 4 },
    { id: uuidv4(), name: 'Full Head Colour', duration_mins: 120, price: 140, description: 'Complete colour transformation with premium products.', category: 'colour', active: true, sort_order: 5 },
    { id: uuidv4(), name: 'Keratin Treatment', duration_mins: 120, price: 160, description: 'Smoothing treatment for frizz-free, silky hair.', category: 'treatment', active: true, sort_order: 6 },
    { id: uuidv4(), name: 'Deep Conditioning', duration_mins: 45, price: 45, description: 'Intensive moisture treatment for damaged hair.', category: 'treatment', active: true, sort_order: 7 },
    { id: uuidv4(), name: 'Blow Dry', duration_mins: 30, price: 30, description: 'Professional styling blow dry.', category: 'hair', active: true, sort_order: 8 },
    { id: uuidv4(), name: 'Highlights (Half Head)', duration_mins: 90, price: 110, description: 'Partial foil highlights for dimension and lift.', category: 'colour', active: true, sort_order: 9 },
    { id: uuidv4(), name: 'Scalp Treatment', duration_mins: 30, price: 40, description: 'Rejuvenating scalp therapy add-on.', category: 'addon', active: true, sort_order: 10 },
  ];

  const staff = [
    { id: uuidv4(), name: 'Sarah', speciality: 'Colour Specialist', title: 'Senior Colourist', bio: 'Senior colourist with 8 years experience in balayage and creative colour.', available: true, color: '#C8A97E' },
    { id: uuidv4(), name: 'Emma', speciality: 'Cuts & Styling', title: 'Style Director', bio: 'Style director known for precision cuts, from classic bobs to modern layers.', available: true, color: '#7EC8B8' },
    { id: uuidv4(), name: 'Kate', speciality: 'Treatments', title: 'Treatment Specialist', bio: 'Treatment specialist focused on hair health and restorative care.', available: true, color: '#B87EC8' },
  ];

  await db.collection('services').insertMany(services);
  await db.collection('staff').insertMany(staff);

  const avDocs = [];
  for (const s of staff) {
    for (let d = 1; d <= 6; d++) {
      avDocs.push({ id: uuidv4(), staff_id: s.id, day_of_week: d, start_time: d === 6 ? '09:00' : '09:00', end_time: d === 6 ? '17:00' : '19:00' });
    }
  }
  await db.collection('availability').insertMany(avDocs);

  const customers = [
    { id: uuidv4(), email: 'aoife.murphy@email.com', first_name: 'Aoife', last_name: 'Murphy', phone: '+353 87 123 4567', notes: 'Prefers Sarah for colour. Likes a warm blonde tone.', tags: ['Colour Client', 'Regular'], created_at: new Date(Date.now() - 180 * 86400000).toISOString() },
    { id: uuidv4(), email: 'ciara.obrien@email.com', first_name: 'Ciara', last_name: "O'Brien", phone: '+353 86 234 5678', notes: 'Sensitive scalp — use gentle products.', tags: ['Regular'], created_at: new Date(Date.now() - 150 * 86400000).toISOString() },
    { id: uuidv4(), email: 'niamh.kelly@email.com', first_name: 'Niamh', last_name: 'Kelly', phone: '+353 85 345 6789', notes: 'Birthday in June. VIP — always books premium services.', tags: ['VIP', 'Colour Client'], created_at: new Date(Date.now() - 200 * 86400000).toISOString() },
    { id: uuidv4(), email: 'siobhan.walsh@email.com', first_name: 'Siobhan', last_name: 'Walsh', phone: '+353 83 456 7890', notes: '', tags: ['Regular'], created_at: new Date(Date.now() - 120 * 86400000).toISOString() },
    { id: uuidv4(), email: 'fiona.mccarthy@email.com', first_name: 'Fiona', last_name: 'McCarthy', phone: '+353 87 567 8901', notes: 'Allergic to ammonia-based dyes.', tags: ['Colour Client'], created_at: new Date(Date.now() - 90 * 86400000).toISOString() },
    { id: uuidv4(), email: 'roisin.byrne@email.com', first_name: 'Roisin', last_name: 'Byrne', phone: '+353 86 678 9012', notes: '', tags: [], created_at: new Date(Date.now() - 100 * 86400000).toISOString() },
    { id: uuidv4(), email: 'grainne.osullivan@email.com', first_name: 'Grainne', last_name: "O'Sullivan", phone: '+353 85 789 0123', notes: 'Prefers early morning appointments.', tags: ['Regular'], created_at: new Date(Date.now() - 160 * 86400000).toISOString() },
    { id: uuidv4(), email: 'aisling.doyle@email.com', first_name: 'Aisling', last_name: 'Doyle', phone: '+353 83 890 1234', notes: '', tags: [], created_at: new Date(Date.now() - 70 * 86400000).toISOString() },
    { id: uuidv4(), email: 'maeve.fitzgerald@email.com', first_name: 'Maeve', last_name: 'Fitzgerald', phone: '+353 87 901 2345', notes: 'Referred by Aoife Murphy.', tags: ['New'], created_at: new Date(Date.now() - 30 * 86400000).toISOString() },
    { id: uuidv4(), email: 'orla.ryan@email.com', first_name: 'Orla', last_name: 'Ryan', phone: '+353 86 012 3456', notes: '', tags: ['Regular'], created_at: new Date(Date.now() - 140 * 86400000).toISOString() },
    { id: uuidv4(), email: 'chloe.burke@email.com', first_name: 'Chloe', last_name: 'Burke', phone: '+353 85 123 4567', notes: 'Prefers Emma for cuts.', tags: [], created_at: new Date(Date.now() - 60 * 86400000).toISOString() },
    { id: uuidv4(), email: 'sinead.brennan@email.com', first_name: 'Sinead', last_name: 'Brennan', phone: '+353 83 234 5678', notes: '', tags: ['VIP'], created_at: new Date(Date.now() - 170 * 86400000).toISOString() },
    { id: uuidv4(), email: 'lauren.quinn@email.com', first_name: 'Lauren', last_name: 'Quinn', phone: '+353 87 345 6789', notes: '', tags: [], created_at: new Date(Date.now() - 45 * 86400000).toISOString() },
    { id: uuidv4(), email: 'rachel.dunne@email.com', first_name: 'Rachel', last_name: 'Dunne', phone: '+353 86 456 7890', notes: 'Works shift pattern — prefers Saturday bookings.', tags: ['Regular'], created_at: new Date(Date.now() - 110 * 86400000).toISOString() },
    { id: uuidv4(), email: 'hannah.carroll@email.com', first_name: 'Hannah', last_name: 'Carroll', phone: '+353 85 567 8901', notes: '', tags: [], created_at: new Date(Date.now() - 20 * 86400000).toISOString() },
  ];
  await db.collection('customers').insertMany(customers);

  const today = new Date();
  const appts = [];
  const times = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'];

  const tStr = fmtDate(today);
  const todayBookings = [
    { custIdx: 0, staffIdx: 0, svcIdx: 1, time: '09:30', status: 'confirmed' },
    { custIdx: 2, staffIdx: 1, svcIdx: 0, time: '10:00', status: 'confirmed' },
    { custIdx: 4, staffIdx: 2, svcIdx: 6, time: '10:30', status: 'completed' },
    { custIdx: 1, staffIdx: 0, svcIdx: 2, time: '13:00', status: 'pending' },
    { custIdx: 6, staffIdx: 1, svcIdx: 3, time: '14:30', status: 'confirmed' },
    { custIdx: 3, staffIdx: 2, svcIdx: 0, time: '15:00', status: 'pending' },
    { custIdx: 10, staffIdx: 0, svcIdx: 7, time: '16:30', status: 'confirmed' },
  ];
  for (const tb of todayBookings) {
    appts.push({
      id: uuidv4(), customer_id: customers[tb.custIdx].id, staff_id: staff[tb.staffIdx].id,
      service_id: services[tb.svcIdx].id, date: tStr, start_time: tb.time, status: tb.status,
      notes: '', reference: genRef(), created_at: new Date(Date.now() - Math.random() * 3600000).toISOString()
    });
  }

  const pastDates = [];
  for (let i = 1; i <= 28; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    if (d.getDay() !== 0) pastDates.push(d);
  }

  const pastBookings = [
    { custIdx: 0, staffIdx: 0, svcIdx: 1, daysAgo: 3 },
    { custIdx: 1, staffIdx: 1, svcIdx: 0, daysAgo: 3 },
    { custIdx: 2, staffIdx: 0, svcIdx: 4, daysAgo: 5 },
    { custIdx: 3, staffIdx: 2, svcIdx: 6, daysAgo: 5 },
    { custIdx: 4, staffIdx: 0, svcIdx: 2, daysAgo: 7 },
    { custIdx: 5, staffIdx: 1, svcIdx: 0, daysAgo: 7 },
    { custIdx: 6, staffIdx: 2, svcIdx: 3, daysAgo: 8 },
    { custIdx: 7, staffIdx: 1, svcIdx: 0, daysAgo: 10 },
    { custIdx: 9, staffIdx: 0, svcIdx: 1, daysAgo: 10 },
    { custIdx: 11, staffIdx: 2, svcIdx: 5, daysAgo: 12 },
    { custIdx: 0, staffIdx: 0, svcIdx: 0, daysAgo: 14 },
    { custIdx: 13, staffIdx: 1, svcIdx: 0, daysAgo: 14 },
    { custIdx: 2, staffIdx: 0, svcIdx: 2, daysAgo: 17 },
    { custIdx: 10, staffIdx: 1, svcIdx: 3, daysAgo: 17 },
    { custIdx: 3, staffIdx: 2, svcIdx: 0, daysAgo: 19 },
    { custIdx: 9, staffIdx: 0, svcIdx: 8, daysAgo: 21 },
    { custIdx: 1, staffIdx: 1, svcIdx: 0, daysAgo: 21 },
    { custIdx: 6, staffIdx: 2, svcIdx: 5, daysAgo: 24 },
    { custIdx: 11, staffIdx: 0, svcIdx: 2, daysAgo: 24 },
    { custIdx: 4, staffIdx: 1, svcIdx: 0, daysAgo: 26 },
  ];

  for (const pb of pastBookings) {
    const d = new Date(today);
    d.setDate(d.getDate() - pb.daysAgo);
    if (d.getDay() === 0) d.setDate(d.getDate() - 1);
    const t = times[Math.floor(Math.random() * 12)];
    appts.push({
      id: uuidv4(), customer_id: customers[pb.custIdx].id, staff_id: staff[pb.staffIdx].id,
      service_id: services[pb.svcIdx].id, date: fmtDate(d), start_time: t, status: 'completed',
      notes: '', reference: genRef(), created_at: new Date(d.getTime() - 86400000).toISOString()
    });
  }

  const cancelledBookings = [
    { custIdx: 8, staffIdx: 1, svcIdx: 0, daysAgo: 2, time: '11:00' },
    { custIdx: 12, staffIdx: 0, svcIdx: 2, daysAgo: 6, time: '14:00' },
  ];
  for (const cb of cancelledBookings) {
    const d = new Date(today); d.setDate(d.getDate() - cb.daysAgo);
    appts.push({
      id: uuidv4(), customer_id: customers[cb.custIdx].id, staff_id: staff[cb.staffIdx].id,
      service_id: services[cb.svcIdx].id, date: fmtDate(d), start_time: cb.time, status: 'cancelled',
      notes: 'Client called to cancel.', reference: genRef(), created_at: new Date(d.getTime() - 3600000).toISOString()
    });
  }

  const noShowD = new Date(today); noShowD.setDate(noShowD.getDate() - 4);
  appts.push({
    id: uuidv4(), customer_id: customers[14].id, staff_id: staff[2].id,
    service_id: services[0].id, date: fmtDate(noShowD), start_time: '15:00', status: 'no_show',
    notes: 'Did not arrive. First no-show.', reference: genRef(), created_at: new Date(noShowD.getTime() - 86400000).toISOString()
  });

  const futureBookings = [
    { custIdx: 0, staffIdx: 0, svcIdx: 1, daysAhead: 1, time: '10:00', status: 'confirmed' },
    { custIdx: 2, staffIdx: 1, svcIdx: 0, daysAhead: 1, time: '14:00', status: 'confirmed' },
    { custIdx: 5, staffIdx: 2, svcIdx: 6, daysAhead: 2, time: '11:00', status: 'pending' },
    { custIdx: 7, staffIdx: 0, svcIdx: 2, daysAhead: 2, time: '15:30', status: 'confirmed' },
    { custIdx: 11, staffIdx: 1, svcIdx: 0, daysAhead: 3, time: '09:30', status: 'confirmed' },
    { custIdx: 13, staffIdx: 2, svcIdx: 3, daysAhead: 3, time: '13:00', status: 'pending' },
    { custIdx: 9, staffIdx: 0, svcIdx: 4, daysAhead: 5, time: '10:30', status: 'confirmed' },
    { custIdx: 4, staffIdx: 1, svcIdx: 0, daysAhead: 6, time: '16:00', status: 'confirmed' },
  ];
  for (const fb of futureBookings) {
    const d = new Date(today); d.setDate(d.getDate() + fb.daysAhead);
    if (d.getDay() === 0) d.setDate(d.getDate() + 1);
    appts.push({
      id: uuidv4(), customer_id: customers[fb.custIdx].id, staff_id: staff[fb.staffIdx].id,
      service_id: services[fb.svcIdx].id, date: fmtDate(d), start_time: fb.time, status: fb.status,
      notes: '', reference: genRef(), created_at: new Date().toISOString()
    });
  }

  await db.collection('appointments').insertMany(appts);

  await db.collection('business_settings').insertOne({
    ...defaultBusinessSettings(),
    updated_at: new Date().toISOString(),
  });

  return json({ message: 'Seeded', counts: { services: services.length, staff: staff.length, customers: customers.length, appointments: appts.length } });
}

async function handler(req, ctx) {
  const segs = ctx.params?.path || [];
  const path = segs.join('/');
  const m = req.method;
  try {
    if (m === 'GET' && path === 'services') return await getServices();
    if (m === 'GET' && path === 'staff') return await getStaff();
    if (m === 'GET' && path === 'availability') return await getAvailability(req);
    if (m === 'POST' && path === 'bookings') return await createBooking(req);
    if (m === 'POST' && path === 'admin/login') return await adminLogin(req);

    if (path.startsWith('admin/') && path !== 'admin/login') {
      const a = getAuth(req); if (!a || a.role !== 'admin') return json({ error: 'Unauthorized' }, 401);
    }
    if (m === 'GET' && path === 'admin/stats') return await adminStats();
    if (m === 'GET' && path === 'admin/bookings') return await adminBookings(req);
    if (m === 'PATCH' && segs[0] === 'admin' && segs[1] === 'bookings' && segs.length === 3) return await adminUpdateBooking(req, segs[2]);
    if (m === 'GET' && path === 'admin/clients') return await adminClients(req);
    if (m === 'GET' && segs[0] === 'admin' && segs[1] === 'clients' && segs.length === 3) return await adminClientDetail(req, segs[2]);
    if (m === 'PUT' && segs[0] === 'admin' && segs[1] === 'clients' && segs.length === 3) return await adminUpdateClient(req, segs[2]);
    if (m === 'GET' && path === 'admin/services') return await adminGetServices();
    if (m === 'POST' && path === 'admin/services') return await adminAddService(req);
    if (m === 'PUT' && segs[0] === 'admin' && segs[1] === 'services' && segs.length === 3) return await adminUpdateService(req, segs[2]);
    if (m === 'GET' && path === 'admin/staff') return await adminGetStaff();
    if (m === 'PUT' && segs[0] === 'admin' && segs[1] === 'staff' && segs.length === 3) return await adminUpdateStaff(req, segs[2]);
    if (m === 'GET' && path === 'admin/settings') return await adminGetSettings();
    if (m === 'PUT' && path === 'admin/settings') return await adminPutSettings(req);
    if (m === 'GET' && path === 'admin/insights') return await adminInsights(req);
    if (m === 'POST' && path === 'seed') return await seed();
    return json({ error: 'Not found' }, 404);
  } catch (e) { console.error('API Error:', e); return json({ error: e.message }, 500); }
}

export async function OPTIONS() { return new NextResponse(null, { status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type,Authorization' } }); }
export { handler as GET, handler as POST, handler as PUT, handler as PATCH, handler as DELETE };
