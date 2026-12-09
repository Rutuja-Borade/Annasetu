import express from 'express';
import { v4 as uuid } from 'uuid';
import { db } from '../db.js';
import { auth, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', (req, res) => res.json(db.menu));

router.post('/', auth, requireRole('admin', 'staff'), (req, res) => {
  const item = { id: uuid(), available: true, veg: true, prepTime: 10, ...req.body };
  db.menu.push(item);
  res.json(item);
});

router.put('/:id', auth, requireRole('admin', 'staff'), (req, res) => {
  const idx = db.menu.findIndex(m => m.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  db.menu[idx] = { ...db.menu[idx], ...req.body };
  res.json(db.menu[idx]);
});

router.delete('/:id', auth, requireRole('admin'), (req, res) => {
  db.menu = db.menu.filter(m => m.id !== req.params.id);
  res.json({ ok: true });
});

export default router;