import express from 'express';
import { v4 as uuid } from 'uuid';
import { db } from '../db.js';
import { auth, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', auth, requireRole('admin', 'staff'), (req, res) => {
  res.json(db.inventory.map(i => ({ ...i, low: i.quantity <= i.threshold })));
});

router.post('/', auth, requireRole('admin'), (req, res) => {
  const item = { id: uuid(), ...req.body };
  db.inventory.push(item);
  res.json(item);
});

router.patch('/:id', auth, requireRole('admin', 'staff'), (req, res) => {
  const item = db.inventory.find(i => i.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Not found' });
  Object.assign(item, req.body);
  res.json(item);
});

export default router;