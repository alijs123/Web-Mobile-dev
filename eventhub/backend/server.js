// server.js
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import pg from 'pg';
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const app = express();

// --- middleware ---
app.use(express.json({ limit: '1mb' }));
app.use(
  cors({
    origin:
      process.env.CORS_ORIGIN?.split(',').map(s => s.trim()) ||
      ['http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
  })
);
app.use(helmet());
app.use(rateLimit({ windowMs: 60_000, max: 100 }));

// --- config ---
const PORT = process.env.PORT || 4000;
const DATABASE_URL =
  process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/eventhub';

const pool = new pg.Pool({ connectionString: DATABASE_URL });

// --- health ---
app.get('/health', (_, res) => res.json({ ok: true }));
app.get('/health/db', async (_, res) => {
  try {
    const { rows } = await pool.query('SELECT 1 as ok');
    res.json({ ok: rows?.[0]?.ok === 1 });
  } catch {
    res.status(500).json({ ok: false, error: 'db_unreachable' });
  }
});

// --- AUTH (demo-simple) ---

// Register (idempotent)
app.post('/api/auth/register', async (req, res) => {
  const Body = z.object({
    email: z.string().email(),
    name: z.string().min(1).optional(),
    // DB allows only ADMIN, STAFF, ATTENDEE
    role: z.enum(['ATTENDEE', 'STAFF', 'ADMIN']).default('ATTENDEE'),
  });
  const parsed = Body.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { email, name, role } = parsed.data;

  try {
    // Supply password_hash to satisfy NOT NULL
    const { rows } = await pool.query(
      `
      INSERT INTO users (email, name, role, password_hash)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (email)
      DO UPDATE SET
        name = COALESCE(EXCLUDED.name, users.name),
        role = COALESCE(EXCLUDED.role, users.role)
      RETURNING id, email, role
      `,
      [email, name || email, role, 'demo']
    );
    res.status(201).json({ user: rows[0] });
  } catch (e) {
    console.error('register_failed', { code: e.code, detail: e.detail, message: e.message });
    res.status(500).json({ error: 'register_failed', code: e.code, detail: e.detail || e.message });
  }
});

// Login (email lookup only for demo)
app.post('/api/auth/login', async (req, res) => {
  const Body = z.object({
    email: z.string().email(),
    password: z.string().min(6), // ignored in demo
  });
  const parsed = Body.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { email } = parsed.data;
  const { rows } = await pool.query(
    'SELECT id, email, role FROM users WHERE email=$1 LIMIT 1',
    [email]
  );
  if (!rows.length) return res.status(404).json({ error: 'User not found. Please register.' });

  return res.json({ token: 'demo-token', user: rows[0] });
});

app.get('/api/auth/me', async (_req, res) => {
  res.json({ user: null });
});

// --- EVENTS ---
app.get('/api/events', async (_req, res) => {
  const { rows } = await pool.query(
    'SELECT id, name, description, starts_at, ends_at, venue FROM events ORDER BY starts_at ASC'
  );
  res.json(rows);
});

app.post('/api/events', async (req, res) => {
  const Body = z.object({
    ownerId: z.string().uuid(),
    name: z.string().min(1),
    description: z.string().optional(),
    startsAt: z.string(), // ISO
    endsAt: z.string(),
    venue: z.string().optional(),
  });
  const parsed = Body.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { ownerId, name, description, startsAt, endsAt, venue } = parsed.data;
  const { rows } = await pool.query(
    `INSERT INTO events (owner_id, name, description, starts_at, ends_at, venue)
     VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
    [ownerId, name, description || null, new Date(startsAt), new Date(endsAt), venue || null]
  );
  res.status(201).json({ id: rows[0].id });
});

// --- TICKETS ---
app.post('/api/tickets', async (req, res) => {
  const Body = z.object({
    eventId: z.string().uuid(),
    purchaserId: z.string().uuid(),
  });
  const parsed = Body.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { eventId, purchaserId } = parsed.data;

  try {
    const { rows } = await pool.query(
      `INSERT INTO tickets (event_id, purchaser_id, status)
       VALUES ($1, $2, $3) RETURNING id`,
      [eventId, purchaserId, 'ACTIVE']
    );
    res.status(201).json({ id: rows[0].id });
  } catch (e) {
    console.error('create_ticket_error', e);
    res.status(400).json({ error: 'Failed to create ticket' });
  }
});

app.post('/api/tickets/:id/checkin', async (req, res) => {
  const Id = z.string().uuid();
  const valid = Id.safeParse(req.params.id);
  if (!valid.success) return res.status(400).json({ error: 'Bad ticket id' });

  const id = valid.data;
  try {
    const { rows } = await pool.query(
      'UPDATE tickets SET status = $1 WHERE id = $2 RETURNING id, status',
      ['USED', id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (e) {
    console.error('checkin_error', e);
    res.status(400).json({ error: 'Bad ID' });
  }
});

// --- start ---
app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});

// --- graceful shutdown ---
process.on('SIGINT', async () => {
  console.log('\nShutting down...');
  await pool.end().catch(() => {});
  process.exit(0);
});
