import { MongoClient } from 'mongodb';
import { v4 as uuidv4 } from 'uuid';
import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const MONGO_URL = process.env.MONGO_URL;
const DB_NAME = process.env.DB_NAME || 'strand_salon_db';
const JWT_SECRET = process.env.JWT_SECRET || 'strand-salon-jwt-secret-vexo-2024';

let cachedClient = null;
let cachedDb = null;

async function getDb() {
  if (cachedDb) return cachedDb;
  const client = new MongoClient(MONGO_URL);
  await client.connect();
  cachedClient = client;
  cachedDb = client.db(DB_NAME);
  return cachedDb;
}

// Utility functions
function json(data, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    }
  });
}

function timeToMinutes(time) {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

function minutesToTime(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function formatDate(date) {
  const y = date.getFullYear();
  const mo = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${mo}-${d}`;
}

function generateRef() {
  return 'STR-' + Math.random().toString(36).substring(2, 7).toUpperCase();
}

function generateToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

function getAuthFromRequest(request) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  try {
    return verifyToken(authHeader.split(' ')[1]);
  } catch {
    return null;
  }
}

function hashPassword(password) {
  return bcrypt.hashSync(password, 10);
}

function comparePassword(password, hash) {
  return bcrypt.compareSync(password, hash);
}

// ==================== ROUTE HANDLERS ====================

// GET /api/services
async function handleGetServices() {
  const db = await getDb();
  const services = await db.collection('services').find({ active: { $ne: false } }).toArray();
  return json({ data: services.map(({ _id, ...s }) => s) });
}

// GET /api/staff
async function handleGetStaff() {
  const db = await getDb();
  const staff = await db.collection('staff').find({ available: { $ne: false } }).toArray();
  return json({ data: staff.map(({ _id, ...s }) => s) });
}

// GET /api/availability?staff_id=X&date=YYYY-MM-DD&service_id=Y
async function handleGetAvailability(request) {
  const { searchParams } = new URL(request.url);
  const staffId = searchParams.get('staff_id');
  const dateStr = searchParams.get('date');
  const serviceId = searchParams.get('service_id');

  if (!dateStr || !serviceId) return json({ error: 'date and service_id required', slots: [] }, 400);

  const db = await getDb();
  const service = await db.collection('services').findOne({ id: serviceId });
  if (!service) return json({ error: 'Service not found', slots: [] }, 400);

  const duration = service.duration_mins;
  const dateParts = dateStr.split('-').map(Number);
  const dateObj = new Date(dateParts[0], dateParts[1] - 1, dateParts[2]);
  const dayOfWeek = dateObj.getDay();

  if (dayOfWeek === 0) return json({ slots: [] });

  let staffIds = [];
  if (staffId && staffId !== 'any') {
    staffIds = [staffId];
  } else {
    const allStaff = await db.collection('staff').find({ available: { $ne: false } }).toArray();
    staffIds = allStaff.map(s => s.id);
  }

  const availabilities = await db.collection('availability').find({
    staff_id: { $in: staffIds },
    day_of_week: dayOfWeek
  }).toArray();

  const existingBookings = await db.collection('appointments').find({
    staff_id: { $in: staffIds },
    date: dateStr,
    status: { $ne: 'cancelled' }
  }).toArray();

  const bookingServiceIds = [...new Set(existingBookings.map(b => b.service_id))];
  const bookingServices = await db.collection('services').find({ id: { $in: bookingServiceIds } }).toArray();
  const serviceMap = Object.fromEntries(bookingServices.map(s => [s.id, s]));

  const allSlots = [];

  for (const avail of availabilities) {
    const startMins = timeToMinutes(avail.start_time);
    const endMins = timeToMinutes(avail.end_time);

    for (let slotStart = startMins; slotStart + duration <= endMins; slotStart += 30) {
      const slotEnd = slotStart + duration;
      const staffBookings = existingBookings.filter(b => b.staff_id === avail.staff_id);
      let isAvailable = true;

      for (const booking of staffBookings) {
        const bStart = timeToMinutes(booking.start_time);
        const bEnd = bStart + (serviceMap[booking.service_id]?.duration_mins || 30);
        if (slotStart < bEnd && slotEnd > bStart) {
          isAvailable = false;
          break;
        }
      }

      if (isAvailable) {
        allSlots.push({ time: minutesToTime(slotStart), staff_id: avail.staff_id });
      }
    }
  }

  // Filter past times if booking today
  const today = formatDate(new Date());
  let filteredSlots = allSlots;
  if (dateStr === today) {
    const now = new Date();
    const currentMins = now.getHours() * 60 + now.getMinutes() + 60;
    filteredSlots = allSlots.filter(s => timeToMinutes(s.time) >= currentMins);
  }

  if (!staffId || staffId === 'any') {
    const timeMap = new Map();
    for (const slot of filteredSlots) {
      if (!timeMap.has(slot.time)) timeMap.set(slot.time, slot);
    }
    return json({ slots: Array.from(timeMap.values()).sort((a, b) => a.time.localeCompare(b.time)) });
  }

  return json({ slots: filteredSlots.sort((a, b) => a.time.localeCompare(b.time)) });
}

// POST /api/bookings
async function handleCreateBooking(request) {
  const db = await getDb();
  const body = await request.json();
  const { service_id, staff_id, date, start_time, customer } = body;

  if (!service_id || !date || !start_time || !customer) {
    return json({ error: 'Missing required fields' }, 400);
  }

  const service = await db.collection('services').findOne({ id: service_id });
  if (!service) return json({ error: 'Service not found' }, 400);

  // Resolve staff
  let actualStaffId = staff_id;
  if (!staff_id || staff_id === 'any') {
    const dateParts = date.split('-').map(Number);
    const dateObj = new Date(dateParts[0], dateParts[1] - 1, dateParts[2]);
    const dayOfWeek = dateObj.getDay();
    const startMins = timeToMinutes(start_time);
    const endMins = startMins + service.duration_mins;

    const avails = await db.collection('availability').find({ day_of_week: dayOfWeek }).toArray();
    const possibleStaff = avails.filter(a => {
      const aStart = timeToMinutes(a.start_time);
      const aEnd = timeToMinutes(a.end_time);
      return startMins >= aStart && endMins <= aEnd;
    }).map(a => a.staff_id);

    const conflicts = await db.collection('appointments').find({
      staff_id: { $in: possibleStaff }, date, status: { $ne: 'cancelled' }
    }).toArray();

    const svcIds = [...new Set(conflicts.map(b => b.service_id))];
    const svcs = await db.collection('services').find({ id: { $in: svcIds } }).toArray();
    const svcMap = Object.fromEntries(svcs.map(s => [s.id, s]));

    const freeStaff = possibleStaff.filter(sid => {
      const staffConflicts = conflicts.filter(b => b.staff_id === sid);
      return !staffConflicts.some(b => {
        const bStart = timeToMinutes(b.start_time);
        const bEnd = bStart + (svcMap[b.service_id]?.duration_mins || 30);
        return startMins < bEnd && endMins > bStart;
      });
    });

    if (freeStaff.length === 0) return json({ error: 'No staff available at this time' }, 400);
    actualStaffId = freeStaff[0];
  }

  const staffMember = await db.collection('staff').findOne({ id: actualStaffId });
  if (!staffMember) return json({ error: 'Staff not found' }, 400);

  // Create or find customer
  let existingCustomer = await db.collection('customers').findOne({ email: customer.email.toLowerCase() });
  let customerId;

  if (existingCustomer) {
    customerId = existingCustomer.id;
    await db.collection('customers').updateOne(
      { id: customerId },
      { $set: { first_name: customer.firstName, last_name: customer.lastName, phone: customer.phone } }
    );
  } else {
    customerId = uuidv4();
    const newCust = {
      id: customerId,
      email: customer.email.toLowerCase(),
      first_name: customer.firstName,
      last_name: customer.lastName,
      phone: customer.phone,
      created_at: new Date().toISOString(),
      has_account: false
    };
    if (customer.create_account && customer.password) {
      newCust.password_hash = hashPassword(customer.password);
      newCust.has_account = true;
    }
    await db.collection('customers').insertOne(newCust);
  }

  // If existing customer wants to create account now
  if (existingCustomer && !existingCustomer.has_account && customer.create_account && customer.password) {
    await db.collection('customers').updateOne(
      { id: customerId },
      { $set: { password_hash: hashPassword(customer.password), has_account: true } }
    );
  }

  const appointmentId = uuidv4();
  const reference = generateRef();
  const appointment = {
    id: appointmentId,
    customer_id: customerId,
    staff_id: actualStaffId,
    service_id,
    date,
    start_time,
    status: 'confirmed',
    notes: body.notes || '',
    reference,
    created_at: new Date().toISOString()
  };

  await db.collection('appointments').insertOne(appointment);

  // Mock email
  console.log(`\n=== BOOKING CONFIRMATION EMAIL ===`);
  console.log(`To: ${customer.email}`);
  console.log(`Subject: Booking Confirmed — The Strand Salon`);
  console.log(`Reference: ${reference}`);
  console.log(`Service: ${service.name} (€${service.price})`);
  console.log(`Date: ${date} at ${start_time}`);
  console.log(`Staff: ${staffMember.name}`);
  console.log(`Address: 14 Grafton Street, Dublin 2`);
  console.log(`================================\n`);

  return json({
    data: {
      ...appointment,
      service_name: service.name,
      service_price: service.price,
      service_duration: service.duration_mins,
      staff_name: staffMember.name,
      customer_name: `${customer.firstName} ${customer.lastName}`,
      customer_email: customer.email
    }
  });
}

// GET /api/bookings/:id
async function handleGetBooking(id) {
  const db = await getDb();
  const appt = await db.collection('appointments').findOne({ id });
  if (!appt) return json({ error: 'Booking not found' }, 404);

  const service = await db.collection('services').findOne({ id: appt.service_id });
  const staff = await db.collection('staff').findOne({ id: appt.staff_id });
  const customer = await db.collection('customers').findOne({ id: appt.customer_id });

  const { _id, ...booking } = appt;
  return json({
    data: {
      ...booking,
      service_name: service?.name,
      service_price: service?.price,
      service_duration: service?.duration_mins,
      staff_name: staff?.name,
      customer_name: customer ? `${customer.first_name} ${customer.last_name}` : 'Unknown',
      customer_email: customer?.email
    }
  });
}

// POST /api/auth/register
async function handleAuthRegister(request) {
  const db = await getDb();
  const { email, password, firstName, lastName, phone } = await request.json();

  if (!email || !password) return json({ error: 'Email and password required' }, 400);

  const existing = await db.collection('customers').findOne({ email: email.toLowerCase() });
  if (existing && existing.has_account) return json({ error: 'Account already exists' }, 400);

  if (existing) {
    await db.collection('customers').updateOne(
      { id: existing.id },
      { $set: { password_hash: hashPassword(password), has_account: true, first_name: firstName || existing.first_name, last_name: lastName || existing.last_name, phone: phone || existing.phone } }
    );
    const token = generateToken({ id: existing.id, email: existing.email, role: 'customer' });
    return json({ token, user: { id: existing.id, email: existing.email, first_name: firstName || existing.first_name, last_name: lastName || existing.last_name } });
  }

  const id = uuidv4();
  const cust = {
    id, email: email.toLowerCase(), first_name: firstName, last_name: lastName,
    phone, password_hash: hashPassword(password), has_account: true, created_at: new Date().toISOString()
  };
  await db.collection('customers').insertOne(cust);
  const token = generateToken({ id, email: email.toLowerCase(), role: 'customer' });
  return json({ token, user: { id, email: cust.email, first_name: firstName, last_name: lastName } });
}

// POST /api/auth/login
async function handleAuthLogin(request) {
  const db = await getDb();
  const { email, password } = await request.json();

  const customer = await db.collection('customers').findOne({ email: email.toLowerCase(), has_account: true });
  if (!customer) return json({ error: 'Invalid email or password' }, 401);
  if (!comparePassword(password, customer.password_hash)) return json({ error: 'Invalid email or password' }, 401);

  const token = generateToken({ id: customer.id, email: customer.email, role: 'customer' });
  return json({ token, user: { id: customer.id, email: customer.email, first_name: customer.first_name, last_name: customer.last_name } });
}

// GET /api/auth/me
async function handleAuthMe(request) {
  const auth = getAuthFromRequest(request);
  if (!auth || auth.role !== 'customer') return json({ error: 'Unauthorized' }, 401);

  const db = await getDb();
  const customer = await db.collection('customers').findOne({ id: auth.id });
  if (!customer) return json({ error: 'User not found' }, 404);

  const { _id, password_hash, ...user } = customer;
  return json({ data: user });
}

// GET /api/account/bookings
async function handleAccountBookings(request) {
  const auth = getAuthFromRequest(request);
  if (!auth || auth.role !== 'customer') return json({ error: 'Unauthorized' }, 401);

  const db = await getDb();
  const bookings = await db.collection('appointments').find({ customer_id: auth.id }).sort({ date: -1, start_time: -1 }).toArray();

  const serviceIds = [...new Set(bookings.map(b => b.service_id))];
  const staffIds = [...new Set(bookings.map(b => b.staff_id))];
  const services = await db.collection('services').find({ id: { $in: serviceIds } }).toArray();
  const staffList = await db.collection('staff').find({ id: { $in: staffIds } }).toArray();
  const svcMap = Object.fromEntries(services.map(s => [s.id, s]));
  const staffMap = Object.fromEntries(staffList.map(s => [s.id, s]));

  const enriched = bookings.map(({ _id, ...b }) => ({
    ...b,
    service_name: svcMap[b.service_id]?.name,
    service_price: svcMap[b.service_id]?.price,
    staff_name: staffMap[b.staff_id]?.name
  }));

  return json({ data: enriched });
}

// PATCH /api/account/bookings/:id/cancel
async function handleCancelBooking(request, bookingId) {
  const auth = getAuthFromRequest(request);
  if (!auth || auth.role !== 'customer') return json({ error: 'Unauthorized' }, 401);

  const db = await getDb();
  const booking = await db.collection('appointments').findOne({ id: bookingId, customer_id: auth.id });
  if (!booking) return json({ error: 'Booking not found' }, 404);

  await db.collection('appointments').updateOne({ id: bookingId }, { $set: { status: 'cancelled' } });
  return json({ message: 'Booking cancelled' });
}

// GET /api/account/profile
async function handleAccountProfile(request) {
  const auth = getAuthFromRequest(request);
  if (!auth || auth.role !== 'customer') return json({ error: 'Unauthorized' }, 401);

  const db = await getDb();
  const customer = await db.collection('customers').findOne({ id: auth.id });
  if (!customer) return json({ error: 'Not found' }, 404);
  const { _id, password_hash, ...user } = customer;
  return json({ data: user });
}

// PUT /api/account/profile
async function handleUpdateProfile(request) {
  const auth = getAuthFromRequest(request);
  if (!auth || auth.role !== 'customer') return json({ error: 'Unauthorized' }, 401);

  const db = await getDb();
  const body = await request.json();
  const updates = {};
  if (body.first_name) updates.first_name = body.first_name;
  if (body.last_name) updates.last_name = body.last_name;
  if (body.phone) updates.phone = body.phone;

  await db.collection('customers').updateOne({ id: auth.id }, { $set: updates });
  return json({ message: 'Profile updated' });
}

// POST /api/admin/login
async function handleAdminLogin(request) {
  const { email, password } = await request.json();
  if (email === 'admin@strandsalon.ie' && password === 'VexoDemo2024') {
    const token = generateToken({ role: 'admin', email });
    return json({ token, user: { email, name: 'Admin', role: 'admin' } });
  }
  return json({ error: 'Invalid credentials' }, 401);
}

// GET /api/admin/stats
async function handleAdminStats() {
  const db = await getDb();
  const today = formatDate(new Date());

  const todayCount = await db.collection('appointments').countDocuments({ date: today, status: { $ne: 'cancelled' } });

  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay() + 1);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);
  const weekCount = await db.collection('appointments').countDocuments({
    date: { $gte: formatDate(weekStart), $lte: formatDate(weekEnd) },
    status: { $ne: 'cancelled' }
  });

  const totalClients = await db.collection('customers').countDocuments();

  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const monthBookings = await db.collection('appointments').find({
    date: { $gte: formatDate(monthStart), $lte: formatDate(monthEnd) },
    status: { $ne: 'cancelled' }
  }).toArray();

  const svcIds = [...new Set(monthBookings.map(b => b.service_id))];
  const svcs = await db.collection('services').find({ id: { $in: svcIds } }).toArray();
  const svcMap = Object.fromEntries(svcs.map(s => [s.id, s]));
  const revenue = monthBookings.reduce((sum, b) => sum + (svcMap[b.service_id]?.price || 0), 0);

  // Today's schedule enriched
  const todaySchedule = await db.collection('appointments').find({ date: today }).sort({ start_time: 1 }).toArray();
  const custIds = [...new Set(todaySchedule.map(b => b.customer_id))];
  const staffIds = [...new Set(todaySchedule.map(b => b.staff_id))];
  const allSvcIds = [...new Set(todaySchedule.map(b => b.service_id))];

  const customers = await db.collection('customers').find({ id: { $in: custIds } }).toArray();
  const staffList = await db.collection('staff').find({ id: { $in: staffIds } }).toArray();
  const allSvcs = await db.collection('services').find({ id: { $in: allSvcIds } }).toArray();

  const custMap = Object.fromEntries(customers.map(c => [c.id, c]));
  const staffMap = Object.fromEntries(staffList.map(s => [s.id, s]));
  const allSvcMap = Object.fromEntries(allSvcs.map(s => [s.id, s]));

  const enrichedSchedule = todaySchedule.map(({ _id, ...b }) => ({
    ...b,
    customer_name: custMap[b.customer_id] ? `${custMap[b.customer_id].first_name} ${custMap[b.customer_id].last_name}` : 'Unknown',
    staff_name: staffMap[b.staff_id]?.name || 'Unknown',
    service_name: allSvcMap[b.service_id]?.name || 'Unknown',
    service_price: allSvcMap[b.service_id]?.price || 0,
    service_duration: allSvcMap[b.service_id]?.duration_mins || 0
  }));

  // Upcoming 7 days
  const upcomingEnd = new Date(now);
  upcomingEnd.setDate(now.getDate() + 7);
  const upcoming = await db.collection('appointments').find({
    date: { $gt: today, $lte: formatDate(upcomingEnd) },
    status: { $ne: 'cancelled' }
  }).sort({ date: 1, start_time: 1 }).toArray();

  const upCustIds = [...new Set(upcoming.map(b => b.customer_id))];
  const upStaffIds = [...new Set(upcoming.map(b => b.staff_id))];
  const upSvcIds = [...new Set(upcoming.map(b => b.service_id))];
  const upCusts = await db.collection('customers').find({ id: { $in: upCustIds } }).toArray();
  const upStaff = await db.collection('staff').find({ id: { $in: upStaffIds } }).toArray();
  const upSvcs = await db.collection('services').find({ id: { $in: upSvcIds } }).toArray();
  const upCustMap = Object.fromEntries(upCusts.map(c => [c.id, c]));
  const upStaffMap = Object.fromEntries(upStaff.map(s => [s.id, s]));
  const upSvcMap = Object.fromEntries(upSvcs.map(s => [s.id, s]));

  const enrichedUpcoming = upcoming.map(({ _id, ...b }) => ({
    ...b,
    customer_name: upCustMap[b.customer_id] ? `${upCustMap[b.customer_id].first_name} ${upCustMap[b.customer_id].last_name}` : 'Unknown',
    staff_name: upStaffMap[b.staff_id]?.name || 'Unknown',
    service_name: upSvcMap[b.service_id]?.name || 'Unknown',
    service_price: upSvcMap[b.service_id]?.price || 0
  }));

  return json({
    data: {
      today_bookings: todayCount,
      week_bookings: weekCount,
      total_clients: totalClients,
      revenue,
      today_schedule: enrichedSchedule,
      upcoming: enrichedUpcoming
    }
  });
}

// GET /api/admin/bookings
async function handleAdminBookings(request) {
  const db = await getDb();
  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status');
  const staffFilter = searchParams.get('staff_id');
  const dateFrom = searchParams.get('date_from');
  const dateTo = searchParams.get('date_to');
  const search = searchParams.get('search');

  const query = {};
  if (status && status !== 'all') query.status = status;
  if (staffFilter) query.staff_id = staffFilter;
  if (dateFrom || dateTo) {
    query.date = {};
    if (dateFrom) query.date.$gte = dateFrom;
    if (dateTo) query.date.$lte = dateTo;
  }

  let bookings = await db.collection('appointments').find(query).sort({ date: -1, start_time: -1 }).toArray();

  const custIds = [...new Set(bookings.map(b => b.customer_id))];
  const staffIds = [...new Set(bookings.map(b => b.staff_id))];
  const svcIds = [...new Set(bookings.map(b => b.service_id))];
  const custs = await db.collection('customers').find({ id: { $in: custIds } }).toArray();
  const staffList = await db.collection('staff').find({ id: { $in: staffIds } }).toArray();
  const svcs = await db.collection('services').find({ id: { $in: svcIds } }).toArray();
  const custMap = Object.fromEntries(custs.map(c => [c.id, c]));
  const staffMap = Object.fromEntries(staffList.map(s => [s.id, s]));
  const svcMap = Object.fromEntries(svcs.map(s => [s.id, s]));

  let enriched = bookings.map(({ _id, ...b }) => ({
    ...b,
    customer_name: custMap[b.customer_id] ? `${custMap[b.customer_id].first_name} ${custMap[b.customer_id].last_name}` : 'Unknown',
    customer_email: custMap[b.customer_id]?.email || '',
    staff_name: staffMap[b.staff_id]?.name || 'Unknown',
    service_name: svcMap[b.service_id]?.name || 'Unknown',
    service_price: svcMap[b.service_id]?.price || 0
  }));

  if (search) {
    const s = search.toLowerCase();
    enriched = enriched.filter(b => b.customer_name.toLowerCase().includes(s) || b.customer_email.toLowerCase().includes(s));
  }

  return json({ data: enriched });
}

// PATCH /api/admin/bookings/:id
async function handleAdminUpdateBooking(request, id) {
  const db = await getDb();
  const body = await request.json();
  const updates = {};
  if (body.status) updates.status = body.status;
  if (body.notes !== undefined) updates.notes = body.notes;

  await db.collection('appointments').updateOne({ id }, { $set: updates });
  return json({ message: 'Booking updated' });
}

// GET /api/admin/clients
async function handleAdminClients(request) {
  const db = await getDb();
  const { searchParams } = new URL(request.url);
  const search = searchParams.get('search');

  let customers = await db.collection('customers').find().toArray();

  if (search) {
    const s = search.toLowerCase();
    customers = customers.filter(c =>
      `${c.first_name} ${c.last_name}`.toLowerCase().includes(s) ||
      c.email.toLowerCase().includes(s)
    );
  }

  const allBookings = await db.collection('appointments').find({ status: { $ne: 'cancelled' } }).toArray();

  const enriched = customers.map(({ _id, password_hash, ...c }) => {
    const custBookings = allBookings.filter(b => b.customer_id === c.id);
    const sortedByDate = custBookings.sort((a, b) => b.date.localeCompare(a.date));
    return {
      ...c,
      total_visits: custBookings.length,
      last_visit: sortedByDate[0]?.date || null
    };
  });

  return json({ data: enriched });
}

// GET /api/admin/clients/:id
async function handleAdminClientDetail(request, id) {
  const db = await getDb();
  const customer = await db.collection('customers').findOne({ id });
  if (!customer) return json({ error: 'Client not found' }, 404);

  const { _id, password_hash, ...c } = customer;
  const bookings = await db.collection('appointments').find({ customer_id: id }).sort({ date: -1 }).toArray();

  const svcIds = [...new Set(bookings.map(b => b.service_id))];
  const staffIds = [...new Set(bookings.map(b => b.staff_id))];
  const svcs = await db.collection('services').find({ id: { $in: svcIds } }).toArray();
  const staffList = await db.collection('staff').find({ id: { $in: staffIds } }).toArray();
  const svcMap = Object.fromEntries(svcs.map(s => [s.id, s]));
  const staffMap = Object.fromEntries(staffList.map(s => [s.id, s]));

  const enrichedBookings = bookings.map(({ _id: bId, ...b }) => ({
    ...b,
    service_name: svcMap[b.service_id]?.name,
    service_price: svcMap[b.service_id]?.price,
    staff_name: staffMap[b.staff_id]?.name
  }));

  return json({ data: { ...c, bookings: enrichedBookings } });
}

// GET /api/admin/services
async function handleAdminGetServices() {
  const db = await getDb();
  const services = await db.collection('services').find().toArray();
  return json({ data: services.map(({ _id, ...s }) => s) });
}

// POST /api/admin/services
async function handleAdminAddService(request) {
  const db = await getDb();
  const body = await request.json();
  const service = {
    id: uuidv4(),
    name: body.name,
    duration_mins: body.duration_mins,
    price: body.price,
    description: body.description || '',
    active: true
  };
  await db.collection('services').insertOne(service);
  return json({ data: service }, 201);
}

// PUT /api/admin/services/:id
async function handleAdminUpdateService(request, id) {
  const db = await getDb();
  const body = await request.json();
  const updates = {};
  if (body.name !== undefined) updates.name = body.name;
  if (body.duration_mins !== undefined) updates.duration_mins = body.duration_mins;
  if (body.price !== undefined) updates.price = body.price;
  if (body.description !== undefined) updates.description = body.description;
  if (body.active !== undefined) updates.active = body.active;

  await db.collection('services').updateOne({ id }, { $set: updates });
  return json({ message: 'Service updated' });
}

// GET /api/admin/staff
async function handleAdminGetStaff() {
  const db = await getDb();
  const staff = await db.collection('staff').find().toArray();
  const availability = await db.collection('availability').find().toArray();

  const enriched = staff.map(({ _id, ...s }) => ({
    ...s,
    availability: availability.filter(a => a.staff_id === s.id).map(({ _id: aId, ...a }) => a)
  }));

  return json({ data: enriched });
}

// PUT /api/admin/staff/:id
async function handleAdminUpdateStaff(request, id) {
  const db = await getDb();
  const body = await request.json();
  const updates = {};
  if (body.name !== undefined) updates.name = body.name;
  if (body.speciality !== undefined) updates.speciality = body.speciality;
  if (body.bio !== undefined) updates.bio = body.bio;
  if (body.available !== undefined) updates.available = body.available;

  await db.collection('staff').updateOne({ id }, { $set: updates });

  if (body.availability) {
    await db.collection('availability').deleteMany({ staff_id: id });
    for (const a of body.availability) {
      await db.collection('availability').insertOne({
        id: uuidv4(), staff_id: id, day_of_week: a.day_of_week,
        start_time: a.start_time, end_time: a.end_time
      });
    }
  }

  return json({ message: 'Staff updated' });
}

// GET /api/admin/settings
async function handleAdminGetSettings() {
  const db = await getDb();
  let settings = await db.collection('settings').findOne({ id: 'main' });
  if (!settings) {
    settings = {
      id: 'main', business_name: 'The Strand Salon', address: '14 Grafton Street, Dublin 2',
      phone: '+353 1 234 5678', email: 'hello@strandsalon.ie',
      hours: { mon: '9:00-19:00', tue: '9:00-19:00', wed: '9:00-19:00', thu: '9:00-19:00', fri: '9:00-19:00', sat: '9:00-19:00', sun: 'Closed' },
      min_notice_hours: 2, cancellation_hours: 24
    };
  }
  const { _id, ...s } = settings;
  return json({ data: s });
}

// PUT /api/admin/settings
async function handleAdminUpdateSettings(request) {
  const db = await getDb();
  const body = await request.json();
  await db.collection('settings').updateOne({ id: 'main' }, { $set: body }, { upsert: true });
  return json({ message: 'Settings updated' });
}

// POST /api/seed
async function handleSeed() {
  const db = await getDb();

  // Clear existing data
  await db.collection('services').deleteMany({});
  await db.collection('staff').deleteMany({});
  await db.collection('availability').deleteMany({});
  await db.collection('appointments').deleteMany({});
  await db.collection('customers').deleteMany({});
  await db.collection('settings').deleteMany({});

  // Services
  const services = [
    { id: uuidv4(), name: 'Cut & Blow Dry', duration_mins: 60, price: 55, description: 'Expert precision cutting followed by a professional blow dry for a polished, salon-fresh finish.', active: true },
    { id: uuidv4(), name: 'Balayage', duration_mins: 150, price: 120, description: 'Hand-painted highlights for a natural, sun-kissed look that grows out beautifully.', active: true },
    { id: uuidv4(), name: 'Root Colour', duration_mins: 90, price: 85, description: 'Seamless root touch-up to keep your colour looking fresh and vibrant.', active: true },
    { id: uuidv4(), name: 'Keratin Treatment', duration_mins: 120, price: 180, description: 'Smoothing treatment that eliminates frizz and adds incredible shine for up to 12 weeks.', active: true },
    { id: uuidv4(), name: 'Trim', duration_mins: 30, price: 35, description: 'A quick shape-up to keep your style looking sharp between full appointments.', active: true },
    { id: uuidv4(), name: 'Full Highlights', duration_mins: 120, price: 140, description: 'All-over highlights for dramatic dimension and brightness throughout.', active: true },
    { id: uuidv4(), name: 'Toner', duration_mins: 45, price: 45, description: 'Colour-correcting toner to neutralise brassiness and enhance your shade.', active: true },
  ];
  await db.collection('services').insertMany(services);

  // Staff
  const staff = [
    { id: uuidv4(), name: 'Sarah', speciality: 'colour', bio: 'Senior colourist with 8 years of experience. Specialises in balayage, highlights, and creative colour.', photo_url: '', available: true },
    { id: uuidv4(), name: 'Emma', speciality: 'cuts & styling', bio: 'Style director known for precision cuts and effortless styling. From classic bobs to modern layers.', photo_url: '', available: true },
    { id: uuidv4(), name: 'Kate', speciality: 'treatments', bio: 'Treatment specialist focused on hair health. Expert in keratin smoothing and restorative care.', photo_url: '', available: true },
  ];
  await db.collection('staff').insertMany(staff);

  // Availability (Mon-Sat for all staff)
  const availDocs = [];
  for (const s of staff) {
    for (let day = 1; day <= 6; day++) {
      availDocs.push({ id: uuidv4(), staff_id: s.id, day_of_week: day, start_time: '09:00', end_time: '19:00' });
    }
  }
  await db.collection('availability').insertMany(availDocs);

  // Customers
  const customers = [
    { id: uuidv4(), email: 'aoife@email.com', first_name: 'Aoife', last_name: 'Murphy', phone: '+353 87 123 4567', has_account: false, created_at: new Date().toISOString() },
    { id: uuidv4(), email: 'siobhan@email.com', first_name: 'Siobhan', last_name: "O'Brien", phone: '+353 86 234 5678', has_account: false, created_at: new Date().toISOString() },
    { id: uuidv4(), email: 'niamh@email.com', first_name: 'Niamh', last_name: 'Kelly', phone: '+353 85 345 6789', has_account: false, created_at: new Date().toISOString() },
    { id: uuidv4(), email: 'ciara@email.com', first_name: 'Ciara', last_name: 'Walsh', phone: '+353 83 456 7890', has_account: false, created_at: new Date().toISOString() },
    { id: uuidv4(), email: 'roisin@email.com', first_name: 'Roisin', last_name: 'Byrne', phone: '+353 87 567 8901', has_account: false, created_at: new Date().toISOString() },
    { id: uuidv4(), email: 'sinead@email.com', first_name: 'Sinead', last_name: 'Ryan', phone: '+353 86 678 9012', has_account: false, created_at: new Date().toISOString() },
  ];
  await db.collection('customers').insertMany(customers);

  // Settings
  await db.collection('settings').insertOne({
    id: 'main', business_name: 'The Strand Salon', address: '14 Grafton Street, Dublin 2',
    phone: '+353 1 234 5678', email: 'hello@strandsalon.ie',
    hours: { mon: '9:00-19:00', tue: '9:00-19:00', wed: '9:00-19:00', thu: '9:00-19:00', fri: '9:00-19:00', sat: '9:00-19:00', sun: 'Closed' },
    min_notice_hours: 2, cancellation_hours: 24
  });

  // Generate bookings
  const today = new Date();
  const times = ['09:00','09:30','10:00','10:30','11:00','11:30','12:00','13:00','13:30','14:00','14:30','15:00','15:30','16:00','16:30','17:00'];
  const statuses = ['confirmed', 'pending'];
  const appointments = [];

  // 5 today
  const todayStr = formatDate(today);
  const todayTimes = ['09:30','11:00','13:00','14:30','16:00'];
  const todayStatuses = ['confirmed','confirmed','pending','confirmed','pending'];
  for (let i = 0; i < 5; i++) {
    appointments.push({
      id: uuidv4(), customer_id: customers[i % customers.length].id,
      staff_id: staff[i % staff.length].id, service_id: services[i % services.length].id,
      date: todayStr, start_time: todayTimes[i], status: todayStatuses[i],
      notes: '', reference: generateRef(), created_at: new Date().toISOString()
    });
  }

  // 15 past bookings
  for (let i = 0; i < 15; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - (1 + Math.floor(i * 14 / 15)));
    if (d.getDay() === 0) d.setDate(d.getDate() - 1);
    appointments.push({
      id: uuidv4(), customer_id: customers[i % customers.length].id,
      staff_id: staff[i % staff.length].id, service_id: services[i % services.length].id,
      date: formatDate(d), start_time: times[i % times.length], status: 'confirmed',
      notes: '', reference: generateRef(), created_at: new Date(d.getTime() - 86400000).toISOString()
    });
  }

  // 8 upcoming
  for (let i = 0; i < 8; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + 1 + Math.floor(i * 14 / 8));
    if (d.getDay() === 0) d.setDate(d.getDate() + 1);
    appointments.push({
      id: uuidv4(), customer_id: customers[i % customers.length].id,
      staff_id: staff[i % staff.length].id, service_id: services[i % services.length].id,
      date: formatDate(d), start_time: times[(i + 3) % times.length], status: statuses[i % 2],
      notes: '', reference: generateRef(), created_at: new Date().toISOString()
    });
  }

  await db.collection('appointments').insertMany(appointments);

  return json({ message: 'Database seeded successfully', counts: { services: services.length, staff: staff.length, customers: customers.length, appointments: appointments.length } });
}

// ==================== MAIN ROUTER ====================

async function handler(request, context) {
  const params = context.params;
  const pathSegments = params?.path || [];
  const path = pathSegments.join('/');
  const method = request.method;

  try {
    // Public
    if (method === 'GET' && path === 'services') return await handleGetServices();
    if (method === 'GET' && path === 'staff') return await handleGetStaff();
    if (method === 'GET' && path === 'availability') return await handleGetAvailability(request);
    if (method === 'POST' && path === 'bookings') return await handleCreateBooking(request);
    if (method === 'GET' && pathSegments[0] === 'bookings' && pathSegments.length === 2)
      return await handleGetBooking(pathSegments[1]);

    // Auth
    if (method === 'POST' && path === 'auth/register') return await handleAuthRegister(request);
    if (method === 'POST' && path === 'auth/login') return await handleAuthLogin(request);
    if (method === 'GET' && path === 'auth/me') return await handleAuthMe(request);

    // Account
    if (method === 'GET' && path === 'account/bookings') return await handleAccountBookings(request);
    if (method === 'PATCH' && pathSegments[0] === 'account' && pathSegments[1] === 'bookings' && pathSegments[3] === 'cancel')
      return await handleCancelBooking(request, pathSegments[2]);
    if (method === 'GET' && path === 'account/profile') return await handleAccountProfile(request);
    if (method === 'PUT' && path === 'account/profile') return await handleUpdateProfile(request);

    // Admin login
    if (method === 'POST' && path === 'admin/login') return await handleAdminLogin(request);

    // Admin (protected)
    if (path.startsWith('admin/') && path !== 'admin/login') {
      const admin = getAuthFromRequest(request);
      if (!admin || admin.role !== 'admin') return json({ error: 'Unauthorized' }, 401);
    }

    if (method === 'GET' && path === 'admin/stats') return await handleAdminStats();
    if (method === 'GET' && path === 'admin/bookings') return await handleAdminBookings(request);
    if (method === 'PATCH' && pathSegments[0] === 'admin' && pathSegments[1] === 'bookings' && pathSegments.length === 3)
      return await handleAdminUpdateBooking(request, pathSegments[2]);
    if (method === 'GET' && path === 'admin/clients') return await handleAdminClients(request);
    if (method === 'GET' && pathSegments[0] === 'admin' && pathSegments[1] === 'clients' && pathSegments.length === 3)
      return await handleAdminClientDetail(request, pathSegments[2]);
    if (method === 'GET' && path === 'admin/services') return await handleAdminGetServices();
    if (method === 'POST' && path === 'admin/services') return await handleAdminAddService(request);
    if (method === 'PUT' && pathSegments[0] === 'admin' && pathSegments[1] === 'services' && pathSegments.length === 3)
      return await handleAdminUpdateService(request, pathSegments[2]);
    if (method === 'GET' && path === 'admin/staff') return await handleAdminGetStaff();
    if (method === 'PUT' && pathSegments[0] === 'admin' && pathSegments[1] === 'staff' && pathSegments.length === 3)
      return await handleAdminUpdateStaff(request, pathSegments[2]);
    if (method === 'GET' && path === 'admin/settings') return await handleAdminGetSettings();
    if (method === 'PUT' && path === 'admin/settings') return await handleAdminUpdateSettings(request);

    // Seed
    if (method === 'POST' && path === 'seed') return await handleSeed();

    return json({ error: 'Not found', path, method }, 404);
  } catch (error) {
    console.error('API Error:', error);
    return json({ error: error.message || 'Internal server error' }, 500);
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    }
  });
}

export { handler as GET, handler as POST, handler as PUT, handler as PATCH, handler as DELETE };
