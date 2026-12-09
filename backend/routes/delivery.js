
import express from 'express';
import { db } from '../db.js';
import { auth, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.use(auth, requireRole('runner'));

// Configurable demo earning per delivery
const DELIVERY_EARNING = 15;

const ACTIVE_STATUSES = [
  'assigned',
  'picked-up',
  'out-for-delivery'
];

function updateStatus(order, status) {
  order.status = status;
  order.history ??= [];

  order.history.push({
    status,
    at: new Date().toISOString()
  });
}

// 1. Get available delivery orders
router.get('/available', (req, res) => {
  const orders = db.orders.filter(
    o =>
      o.type === 'delivery' &&
      o.status === 'ready' &&
      !o.runnerId
  );

  res.json(orders);
});

// 2. Get active deliveries
router.get('/active', (req, res) => {
  const orders = db.orders.filter(
    o =>
      o.runnerId === req.user.id &&
      ACTIVE_STATUSES.includes(o.status)
  );

  res.json(orders);
});

// 3. Get delivery history
router.get('/history', (req, res) => {
  const orders = db.orders.filter(
    o =>
      o.runnerId === req.user.id &&
      ['delivered', 'cancelled'].includes(o.status)
  );

  res.json(orders);
});

// 4. Claim a delivery order
router.post('/:id/claim', (req, res) => {
  const order = db.orders.find(
    o => o.id === req.params.id
  );

  if (!order) {
    return res.status(404).json({
      error: 'Order not found'
    });
  }

  if (order.type !== 'delivery') {
    return res.status(400).json({
      error: 'This is not a delivery order'
    });
  }

  if (order.status !== 'ready' || order.runnerId) {
    return res.status(409).json({
      error: 'Order is no longer available'
    });
  }

  order.runnerId = req.user.id;
  order.assignedAt = new Date().toISOString();

  updateStatus(order, 'assigned');

  res.json(order);
});

// 5. Update delivery status
router.patch('/:id/status', (req, res) => {
  const { status } = req.body;

  const order = db.orders.find(
    o => o.id === req.params.id
  );

  if (!order) {
    return res.status(404).json({
      error: 'Order not found'
    });
  }

  if (order.runnerId !== req.user.id) {
    return res.status(403).json({
      error: 'This order is not assigned to you'
    });
  }

  const transitions = {
    assigned: 'picked-up',
    'picked-up': 'out-for-delivery',
    'out-for-delivery': 'delivered'
  };

  if (
    !transitions[order.status] ||
    transitions[order.status] !== status
  ) {
    return res.status(400).json({
      error: 'Invalid delivery status transition'
    });
  }

  updateStatus(order, status);

  if (status === 'delivered') {
    order.deliveredAt = new Date().toISOString();
    order.deliveryEarning = DELIVERY_EARNING;
  }

  res.json(order);
});

// 6. Runner wallet
router.get('/wallet', (req, res) => {
  const completed = db.orders.filter(
    o =>
      o.runnerId === req.user.id &&
      o.status === 'delivered'
  );

  const transactions = completed.map(o => ({
    id: o.id,
    orderId: o.id,
    amount: o.deliveryEarning ?? 0,
    type: 'credit',
    description: 'Delivery earning',
    date: o.deliveredAt
  }));

  const totalEarnings = transactions.reduce(
    (sum, t) => sum + t.amount,
    0
  );

  const today = new Date().toDateString();

  const todayEarnings = transactions
    .filter(t =>
      new Date(t.date).toDateString() === today
    )
    .reduce((sum, t) => sum + t.amount, 0);

  res.json({
    balance: totalEarnings,
    totalEarnings,
    todayEarnings,
    transactions
  });
});

// 7. Dashboard statistics
router.get('/stats', (req, res) => {
  const available = db.orders.filter(
    o =>
      o.type === 'delivery' &&
      o.status === 'ready' &&
      !o.runnerId
  );

  const assigned = db.orders.filter(
    o => o.runnerId === req.user.id
  );

  const active = assigned.filter(
    o => ACTIVE_STATUSES.includes(o.status)
  );

  const completed = assigned.filter(
    o => o.status === 'delivered'
  );

  const today = new Date().toDateString();

  const completedToday = completed.filter(
    o =>
      new Date(o.deliveredAt).toDateString() === today
  );

  res.json({
    availableOrders: available.length,
    activeDeliveries: active.length,
    completedDeliveries: completed.length,
    completedToday: completedToday.length,
    todayEarnings: completedToday.reduce(
      (sum, o) => sum + (o.deliveryEarning ?? 0),
      0
    )
  });
});

export default router;
