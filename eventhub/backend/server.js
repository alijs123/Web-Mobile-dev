import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import pg from 'pg';
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(rateLimit({ windowMs: 60_000, max: 100 }));

const PORT = process.env.PORT || 4000;
const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/eventhub';

const pool = new pg.Pool({ connectionString: DATABASE_URL });

app.get('/health', (_, res) => res.json({ ok: true }));

app.post('/api/auth/login', async (req, res) => {
  const Body = z.object({ email: z.string().email(), password: z.string().min(6) });
  const parsed = Body.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const { email } = parsed.data;
  const { rows } = await pool.query('SELECT id, role FROM users WHERE email=$1 LIMIT 1', [email]);
  if (!rows.length) return res.status(401).json({ error: 'Invalid credentials' });
  return res.json({ token: 'demo-token', user: rows[0] });
});

app.get('/api/events', async (_, res) => {
  const { rows } = await pool.query('SELECT id, name, description, starts_at, ends_at, venue FROM events ORDER BY starts_at ASC');
  res.json(rows);
});

app.post('/api/events', async (req, res) => {
  const Body = z.object({
    ownerId: z.string().uuid(),
    name: z.string().min(1),
    description: z.string().optional(),
    startsAt: z.string(), // ISO
    endsAt: z.string(),
    venue: z.string().optional()
  });
  const parsed = Body.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const { ownerId, name, description, startsAt, endsAt, venue } = parsed.data;
  const { rows } = await pool.query(
    'INSERT INTO events (owner_id, name, description, starts_at, ends_at, venue) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id',
    [ownerId, name, description || null, new Date(startsAt), new Date(endsAt), venue || null]
  );
  res.status(201).json({ id: rows[0].id });
});

app.post('/api/tickets/:id/checkin', async (req, res) => {
  const id = req.params.id;
  try {
    const { rows } = await pool.query('UPDATE tickets SET status = $1 WHERE id = $2 RETURNING id, status', ['USED', id]);
    if (!rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (e) {
    res.status(400).json({ error: 'Bad ID' });
  }
});

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
