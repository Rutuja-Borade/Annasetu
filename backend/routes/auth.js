import express from 'express';
import bcrypt from 'bcryptjs';
import { v4 as uuid } from 'uuid';
import { db } from '../db.js';
import { sign, auth } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', async (req, res) => {
  const { name, email, password, role = 'student' } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' });
  if (db.users.find(u => u.email === email)) return res.status(400).json({ error: 'Email exists' });
  const user = {
    id: uuid(), name, email,
    password: await bcrypt.hash(password, 10),
    role, wallet: 500
  };
  db.users.push(user);
  res.json({ token: sign(user), user: { id: user.id, name, email, role, wallet: user.wallet } });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = db.users.find(u => u.email === email);
  if (!user || !(await bcrypt.compare(password, user.password)))
    return res.status(401).json({ error: 'Invalid credentials' });
  res.json({ token: sign(user), user: { id: user.id, name: user.name, email, role: user.role, wallet: user.wallet } });
});

router.get('/me', auth, (req, res) => {
  const user = db.users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'Not found' });
  res.json({ id: user.id, name: user.name, email: user.email, role: user.role, wallet: user.wallet });
});

router.post('/wallet/topup', auth, (req, res) => {
  const user = db.users.find(u => u.id === req.user.id);
  user.wallet += Number(req.body.amount || 0);
  res.json({ wallet: user.wallet });
});

export default router;