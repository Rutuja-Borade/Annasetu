import express from 'express';
import { db } from '../db.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', (req, res) => {
  // auto-release expired reservations
  const now = Date.now();
  db.tables.forEach(t => {
    if (t.status === 'reserved' && t.reservedUntil && new Date(t.reservedUntil).getTime() < now) {
      t.status = 'available';
      t.reservedBy = null;
      t.reservedUntil = null;
    }
  });
  res.json(db.tables);
});

router.post('/:id/reserve', auth, (req, res) => {
  const table = db.tables.find(t => t.id === req.params.id);
  if (!table) return res.status(404).json({ error: 'Not found' });
  if (table.status !== 'available') return res.status(400).json({ error: 'Table not available' });

  const until = new Date(Date.now() + (req.body.minutes || 60) * 60000).toISOString();
  table.status = 'reserved';
  table.reservedBy = req.user.id;
  table.reservedUntil = until;
  res.json(table);
});

router.post('/:id/checkin', (req, res) => {
  const table = db.tables.find(t => t.qrCode === req.body.qrCode);
  if (!table) return res.status(404).json({ error: 'Invalid QR' });
  table.status = 'occupied';
  res.json(table);
});

router.post('/:id/release', auth, (req, res) => {
  const table = db.tables.find(t => t.id === req.params.id);
  if (!table) return res.status(404).json({ error: 'Not found' });
  table.status = 'available';
  table.reservedBy = null;
  table.reservedUntil = null;
  res.json(table);
});

export default router;