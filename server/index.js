import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { generateRows } from './data.js';

const app = express();
const PORT = process.env.PORT || 4000;
const ROW_COUNT = 10000;

app.use(cors());
app.use(express.json());

let rows = generateRows(ROW_COUNT);
const rowsById = new Map(rows.map((r) => [r.id, r]));

const EDITABLE_FIELDS = ['name', 'email', 'department', 'salary', 'quantity'];

app.get('/api/health', (req, res) => {
  res.json({ ok: true, rowCount: rows.length });
});

app.get('/api/rows', (req, res) => {
  res.json(rows);
});

app.get('/api/rows/:id', (req, res) => {
  const row = rowsById.get(Number(req.params.id));
  if (!row) return res.status(404).json({ error: 'Row not found' });
  res.json(row);
});

app.put('/api/rows/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = rowsById.get(id);
  if (!existing) return res.status(404).json({ error: 'Row not found' });

  const updates = {};
  for (const field of EDITABLE_FIELDS) {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  }

  if (typeof updates.name === 'string' && !updates.name.trim()) {
    return res.status(400).json({ error: 'Name cannot be empty' });
  }
  if (updates.email !== undefined && !/^\S+@\S+\.\S+$/.test(String(updates.email))) {
    return res.status(400).json({ error: 'Invalid email format' });
  }
  if (updates.salary !== undefined && (Number.isNaN(Number(updates.salary)) || Number(updates.salary) < 0)) {
    return res.status(400).json({ error: 'Salary must be a non-negative number' });
  }
  if (updates.quantity !== undefined && (Number.isNaN(Number(updates.quantity)) || Number(updates.quantity) < 0)) {
    return res.status(400).json({ error: 'Quantity must be a non-negative number' });
  }

  const updated = { ...existing, ...updates };
  
  const delay = 150 + Math.random() * 350;
  setTimeout(() => {
    if (Math.random() < 0.08) {
      res.status(500).json({ error: 'Simulated transient server error - please retry' });
      return;
    }
    rowsById.set(id, updated);
    rows = rows.map((r) => (r.id === id ? updated : r));
    res.json(updated);
  }, delay);
});

app.listen(PORT, () => {
  console.log(`API server running at http://localhost:${PORT}`);
  console.log(`Serving ${rows.length} rows`);
});
