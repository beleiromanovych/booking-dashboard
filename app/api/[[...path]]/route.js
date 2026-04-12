import { MongoClient } from 'mongodb';
import { v4 as uuidv4 } from 'uuid';
import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const MONGO_URL = process.env.MONGO_URL;
const DB_NAME = process.env.DB_NAME || 'strand_salon_db';
const JWT_SECRET = process.env.JWT_SECRET || 'strand-salon-jwt-secret-vexo-2024';

let cachedDb = null;
async function getDb() {
  if (cachedDb) return cachedDb;
  const client = new MongoClient(MONGO_URL);
  await client.connect();
  cachedDb = client.db(DB_NAME);
  return cachedDb;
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

// ========== HANDLERS ==========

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

  // Filter past slots if today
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

async function createBooking(req) {
  const db = await getDb();
  const body = await req.json();
  const { service_id, staff_id, date, start_time, customer } = body;
  if (!service_id || !date || !start_time || !customer) return json({ error: 'Missing fields' }, 400);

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
    await db.collection('customers').insertOne({ id: custId, email: customer.email.toLowerCase(), first_name: customer.firstName, last_name: customer.lastName, phone: customer.phone || '', created_at: new Date().toISOString() });
  }

  const ref = genRef();
  const appt = { id: uuidv4(), customer_id: custId, staff_id: sid, service_id, date, start_time, status: 'confirmed', notes: '', reference: ref, created_at: new Date().toISOString() };
  await db.collection('appointments').insertOne(appt);

  console.log(`[BOOKING] ${ref} | ${svc.name} | ${date} ${start_time} | ${staffMember.name} | ${customer.email}`);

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
  const todayCount = await db.collection('appointments').countDocuments({ date: today, status: { $ne: 'cancelled' } });
  const totalBookings = await db.collection('appointments').countDocuments({ status: { $ne: 'cancelled' } });
  const totalClients = await db.collection('customers').countDocuments();

  const now = new Date();
  const monthStart = fmtDate(new Date(now.getFullYear(), now.getMonth(), 1));
  const monthEnd = fmtDate(new Date(now.getFullYear(), now.getMonth() + 1, 0));
  const monthAppts = await db.collection('appointments').find({ date: { $gte: monthStart, $lte: monthEnd }, status: { $ne: 'cancelled' } }).toArray();
  const svcIds = [...new Set(monthAppts.map(a => a.service_id))];
  const svcs = await db.collection('services').find({ id: { $in: svcIds } }).toArray();
  const sMap = Object.fromEntries(svcs.map(s => [s.id, s]));
  const revenue = monthAppts.reduce((t, a) => t + (sMap[a.service_id]?.price || 0), 0);

  const todaySched = await db.collection('appointments').find({ date: today }).sort({ start_time: 1 }).toArray();
  const cIds = [...new Set(todaySched.map(a => a.customer_id))];
  const stIds = [...new Set(todaySched.map(a => a.staff_id))];
  const svIds = [...new Set(todaySched.map(a => a.service_id))];
  const custs = await db.collection('customers').find({ id: { $in: cIds } }).toArray();
  const staffs = await db.collection('staff').find({ id: { $in: stIds } }).toArray();
  const services = await db.collection('services').find({ id: { $in: svIds } }).toArray();
  const cM = Object.fromEntries(custs.map(c => [c.id, c]));
  const stM = Object.fromEntries(staffs.map(s => [s.id, s]));
  const svM = Object.fromEntries(services.map(s => [s.id, s]));

  const schedule = todaySched.map(({ _id, ...a }) => ({ ...a, customer_name: cM[a.customer_id] ? `${cM[a.customer_id].first_name} ${cM[a.customer_id].last_name}` : '?', staff_name: stM[a.staff_id]?.name || '?', service_name: svM[a.service_id]?.name || '?', service_price: svM[a.service_id]?.price || 0, service_duration: svM[a.service_id]?.duration_mins || 0 }));

  return json({ data: { today_bookings: todayCount, total_bookings: totalBookings, total_clients: totalClients, revenue, today_schedule: schedule } });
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

  let data = appts.map(({ _id, ...a }) => ({ ...a, customer_name: cM[a.customer_id] ? `${cM[a.customer_id].first_name} ${cM[a.customer_id].last_name}` : '?', customer_email: cM[a.customer_id]?.email || '', staff_name: stM[a.staff_id]?.name || '?', service_name: svM[a.service_id]?.name || '?', service_price: svM[a.service_id]?.price || 0, service_duration: svM[a.service_id]?.duration_mins || 0 }));
  if (search) { const s = search.toLowerCase(); data = data.filter(d => d.customer_name.toLowerCase().includes(s) || d.customer_email.includes(s)); }
  return json({ data });
}

async function adminUpdateBooking(req, id) {
  const db = await getDb();
  const body = await req.json();
  const up = {};
  if (body.status) up.status = body.status;
  if (body.notes !== undefined) up.notes = body.notes;
  await db.collection('appointments').updateOne({ id }, { $set: up });
  return json({ message: 'Updated' });
}

async function adminClients(req) {
  const db = await getDb();
  const { searchParams } = new URL(req.url);
  const search = searchParams.get('search');
  let custs = await db.collection('customers').find().toArray();
  if (search) { const s = search.toLowerCase(); custs = custs.filter(c => `${c.first_name} ${c.last_name}`.toLowerCase().includes(s) || c.email.includes(s)); }
  const allAppts = await db.collection('appointments').find({ status: { $ne: 'cancelled' } }).toArray();
  const data = custs.map(({ _id, password_hash, ...c }) => {
    const cb = allAppts.filter(a => a.customer_id === c.id).sort((a, b) => b.date.localeCompare(a.date));
    return { ...c, total_visits: cb.length, last_visit: cb[0]?.date || null };
  });
  return json({ data });
}

async function adminClientDetail(req, id) {
  const db = await getDb();
  const c = await db.collection('customers').findOne({ id });
  if (!c) return json({ error: 'Not found' }, 404);
  const { _id, password_hash, ...cust } = c;
  const appts = await db.collection('appointments').find({ customer_id: id }).sort({ date: -1 }).toArray();
  const svIds = [...new Set(appts.map(a => a.service_id))];
  const stIds = [...new Set(appts.map(a => a.staff_id))];
  const svcs = await db.collection('services').find({ id: { $in: svIds } }).toArray();
  const staffs = await db.collection('staff').find({ id: { $in: stIds } }).toArray();
  const svM = Object.fromEntries(svcs.map(s => [s.id, s]));
  const stM = Object.fromEntries(staffs.map(s => [s.id, s]));
  const bookings = appts.map(({ _id: x, ...a }) => ({ ...a, service_name: svM[a.service_id]?.name, service_price: svM[a.service_id]?.price, staff_name: stM[a.staff_id]?.name }));
  return json({ data: { ...cust, bookings } });
}

async function adminGetServices() { const db = await getDb(); const s = await db.collection('services').find().toArray(); return json({ data: s.map(({ _id, ...x }) => x) }); }
async function adminAddService(req) {
  const db = await getDb(); const b = await req.json();
  const s = { id: uuidv4(), name: b.name, duration_mins: b.duration_mins, price: b.price, description: b.description || '', active: true };
  await db.collection('services').insertOne(s); return json({ data: s }, 201);
}
async function adminUpdateService(req, id) {
  const db = await getDb(); const b = await req.json(); const u = {};
  if (b.name !== undefined) u.name = b.name; if (b.duration_mins !== undefined) u.duration_mins = b.duration_mins;
  if (b.price !== undefined) u.price = b.price; if (b.description !== undefined) u.description = b.description; if (b.active !== undefined) u.active = b.active;
  await db.collection('services').updateOne({ id }, { $set: u }); return json({ message: 'Updated' });
}
async function adminGetStaff() {
  const db = await getDb(); const s = await db.collection('staff').find().toArray();
  const av = await db.collection('availability').find().toArray();
  return json({ data: s.map(({ _id, ...x }) => ({ ...x, availability: av.filter(a => a.staff_id === x.id).map(({ _id: y, ...a }) => a) })) });
}
async function adminUpdateStaff(req, id) {
  const db = await getDb(); const b = await req.json(); const u = {};
  if (b.name !== undefined) u.name = b.name; if (b.speciality !== undefined) u.speciality = b.speciality;
  if (b.bio !== undefined) u.bio = b.bio; if (b.available !== undefined) u.available = b.available;
  await db.collection('staff').updateOne({ id }, { $set: u }); return json({ message: 'Updated' });
}

async function seed() {
  const db = await getDb();
  await Promise.all(['services', 'staff', 'availability', 'appointments', 'customers'].map(c => db.collection(c).deleteMany({})));

  const services = [
    { id: uuidv4(), name: 'Cut & Blow Dry', duration_mins: 60, price: 55, description: 'Precision cut and professional blow dry.', active: true },
    { id: uuidv4(), name: 'Balayage', duration_mins: 150, price: 120, description: 'Hand-painted highlights for a natural sun-kissed look.', active: true },
    { id: uuidv4(), name: 'Root Colour', duration_mins: 90, price: 85, description: 'Seamless root touch-up to keep colour fresh.', active: true },
    { id: uuidv4(), name: 'Trim', duration_mins: 30, price: 35, description: 'Quick shape-up between full appointments.', active: true },
  ];
  const staff = [
    { id: uuidv4(), name: 'Sarah', speciality: 'Colour Specialist', bio: 'Senior colourist with 8 years experience in balayage and creative colour.', available: true },
    { id: uuidv4(), name: 'Emma', speciality: 'Cuts & Styling', bio: 'Style director known for precision cuts, from classic bobs to modern layers.', available: true },
    { id: uuidv4(), name: 'Kate', speciality: 'Treatments', bio: 'Treatment specialist focused on hair health and restorative care.', available: true },
  ];
  await db.collection('services').insertMany(services);
  await db.collection('staff').insertMany(staff);

  const avDocs = [];
  for (const s of staff) { for (let d = 1; d <= 6; d++) avDocs.push({ id: uuidv4(), staff_id: s.id, day_of_week: d, start_time: '09:00', end_time: '19:00' }); }
  await db.collection('availability').insertMany(avDocs);

  const customers = [
    { id: uuidv4(), email: 'aoife.murphy@email.com', first_name: 'Aoife', last_name: 'Murphy', phone: '+353 87 123 4567', created_at: new Date().toISOString() },
    { id: uuidv4(), email: 'siobhan.obrien@email.com', first_name: 'Siobhan', last_name: "O'Brien", phone: '+353 86 234 5678', created_at: new Date().toISOString() },
    { id: uuidv4(), email: 'niamh.kelly@email.com', first_name: 'Niamh', last_name: 'Kelly', phone: '+353 85 345 6789', created_at: new Date().toISOString() },
    { id: uuidv4(), email: 'ciara.walsh@email.com', first_name: 'Ciara', last_name: 'Walsh', phone: '+353 83 456 7890', created_at: new Date().toISOString() },
    { id: uuidv4(), email: 'roisin.byrne@email.com', first_name: 'Roisin', last_name: 'Byrne', phone: '+353 87 567 8901', created_at: new Date().toISOString() },
    { id: uuidv4(), email: 'sinead.ryan@email.com', first_name: 'Sinead', last_name: 'Ryan', phone: '+353 86 678 9012', created_at: new Date().toISOString() },
    { id: uuidv4(), email: 'orla.doyle@email.com', first_name: 'Orla', last_name: 'Doyle', phone: '+353 85 789 0123', created_at: new Date().toISOString() },
    { id: uuidv4(), email: 'maeve.connor@email.com', first_name: 'Maeve', last_name: 'Connor', phone: '+353 83 890 1234', created_at: new Date().toISOString() },
  ];
  await db.collection('customers').insertMany(customers);

  const today = new Date();
  const times = ['09:00','09:30','10:00','10:30','11:00','11:30','12:00','13:00','13:30','14:00','14:30','15:00','15:30','16:00','16:30','17:00'];
  const appts = [];

  // 6 today
  const tStr = fmtDate(today);
  const tTimes = ['09:00','10:30','11:00','13:00','14:30','16:00'];
  const tStatus = ['confirmed','confirmed','pending','confirmed','confirmed','pending'];
  for (let i = 0; i < 6; i++) {
    appts.push({ id: uuidv4(), customer_id: customers[i % 8].id, staff_id: staff[i % 3].id, service_id: services[i % 4].id, date: tStr, start_time: tTimes[i], status: tStatus[i], notes: '', reference: genRef(), created_at: new Date().toISOString() });
  }

  // 18 past
  for (let i = 0; i < 18; i++) {
    const d = new Date(today); d.setDate(d.getDate() - (1 + Math.floor(i * 14 / 18)));
    if (d.getDay() === 0) d.setDate(d.getDate() - 1);
    appts.push({ id: uuidv4(), customer_id: customers[i % 8].id, staff_id: staff[i % 3].id, service_id: services[i % 4].id, date: fmtDate(d), start_time: times[i % times.length], status: 'confirmed', notes: '', reference: genRef(), created_at: new Date(d.getTime() - 86400000).toISOString() });
  }

  // 10 upcoming
  for (let i = 0; i < 10; i++) {
    const d = new Date(today); d.setDate(d.getDate() + 1 + Math.floor(i * 14 / 10));
    if (d.getDay() === 0) d.setDate(d.getDate() + 1);
    appts.push({ id: uuidv4(), customer_id: customers[i % 8].id, staff_id: staff[i % 3].id, service_id: services[i % 4].id, date: fmtDate(d), start_time: times[(i + 2) % times.length], status: i % 3 === 0 ? 'pending' : 'confirmed', notes: '', reference: genRef(), created_at: new Date().toISOString() });
  }

  await db.collection('appointments').insertMany(appts);
  return json({ message: 'Seeded', counts: { services: 4, staff: 3, customers: 8, appointments: appts.length } });
}

// ========== ROUTER ==========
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

    // Admin protected
    if (path.startsWith('admin/') && path !== 'admin/login') {
      const a = getAuth(req); if (!a || a.role !== 'admin') return json({ error: 'Unauthorized' }, 401);
    }
    if (m === 'GET' && path === 'admin/stats') return await adminStats();
    if (m === 'GET' && path === 'admin/bookings') return await adminBookings(req);
    if (m === 'PATCH' && segs[0] === 'admin' && segs[1] === 'bookings' && segs.length === 3) return await adminUpdateBooking(req, segs[2]);
    if (m === 'GET' && path === 'admin/clients') return await adminClients(req);
    if (m === 'GET' && segs[0] === 'admin' && segs[1] === 'clients' && segs.length === 3) return await adminClientDetail(req, segs[2]);
    if (m === 'GET' && path === 'admin/services') return await adminGetServices();
    if (m === 'POST' && path === 'admin/services') return await adminAddService(req);
    if (m === 'PUT' && segs[0] === 'admin' && segs[1] === 'services' && segs.length === 3) return await adminUpdateService(req, segs[2]);
    if (m === 'GET' && path === 'admin/staff') return await adminGetStaff();
    if (m === 'PUT' && segs[0] === 'admin' && segs[1] === 'staff' && segs.length === 3) return await adminUpdateStaff(req, segs[2]);
    if (m === 'POST' && path === 'seed') return await seed();
    return json({ error: 'Not found' }, 404);
  } catch (e) { console.error('API Error:', e); return json({ error: e.message }, 500); }
}

export async function OPTIONS() { return new NextResponse(null, { status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type,Authorization' } }); }
export { handler as GET, handler as POST, handler as PUT, handler as PATCH, handler as DELETE };
