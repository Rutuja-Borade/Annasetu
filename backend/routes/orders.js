
import express from 'express';
import { v4 as uuid } from 'uuid';
import { db } from '../db.js';
import { auth, requireRole } from '../middleware/auth.js';

const router = express.Router();

const ORDER_STATES = [
  'placed',
  'accepted',
  'preparing',
  'ready',
  'assigned',
  'picked-up',
  'out-for-delivery',
  'delivered',
  'cancelled'
];

const CAMPUS_LOCATIONS = [
  'College Building',
  'Boys Hostel',
  'Girls Hostel',
  'Library',
  'Sports Ground',
  'Other'
];

const clean = value =>
  typeof value === 'string'
    ? value.trim().slice(0, 250)
    : '';

// Place a new order

router.post('/', auth, requireRole('student'), (req, res) => {

  const {
    items,
    type = 'pickup',
    tableId,
    notes,
    deliveryAddress
  } = req.body;

  if (!Array.isArray(items) || !items.length) {
    return res.status(400).json({
      error: 'No items in cart'
    });
  }

  if (!['pickup', 'delivery'].includes(type)) {
    return res.status(400).json({
      error: 'Invalid order type'
    });
  }

  let savedAddress = null;

  // Validate campus delivery address

  if (type === 'delivery') {

    if (
      !deliveryAddress ||
      !CAMPUS_LOCATIONS.includes(deliveryAddress.location) ||
      !clean(deliveryAddress.building)
    ) {
      return res.status(400).json({
        error: 'Delivery address is required'
      });
    }

    if (!/^[0-9]{10}$/.test(
      clean(deliveryAddress.phone)
    )) {
      return res.status(400).json({
        error: 'Invalid contact number'
      });
    }

    savedAddress = {
      location: clean(deliveryAddress.location),
      building: clean(deliveryAddress.building),
      block: clean(deliveryAddress.block),
      floor: clean(deliveryAddress.floor),
      room: clean(deliveryAddress.room),
      phone: clean(deliveryAddress.phone),
      landmark: clean(deliveryAddress.landmark),
      instructions: clean(deliveryAddress.instructions)
    };
  }

  // Validate menu items

  const populated = [];

  for (const item of items) {

    const menuItem = db.menu.find(
      m => m.id === item.menuId
    );

    if (!menuItem) {
      return res.status(400).json({
        error: 'Invalid menu item'
      });
    }

    if (!Number.isInteger(item.qty) || item.qty <= 0) {
      return res.status(400).json({
        error: 'Invalid item quantity'
      });
    }

    populated.push({
      menuId: menuItem.id,
      name: menuItem.name,
      price: menuItem.price,
      qty: item.qty
    });
  }

  const total = populated.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );

  const user = db.users.find(
    u => u.id === req.user.id
  );

  if (!user) {
    return res.status(404).json({
      error: 'User not found'
    });
  }

  if (
    !Number.isFinite(total) ||
    !Number.isFinite(user.wallet) ||
    user.wallet < total
  ) {
    return res.status(400).json({
      error: 'Insufficient wallet balance'
    });
  }

  // Deduct student wallet balance

  user.wallet -= total;

  const now = new Date().toISOString();

  // Create order

  const order = {
   id: uuid(),
    orderNumber: `AS-${String(db.orders.length + 1).padStart(4, '0')}`,
    userId: user.id,
    userName: user.name,
    items: populated,
    total,
    type,

    tableId: type === 'pickup'
      ? tableId || null
      : null,

    notes: clean(notes),

    // Save campus address
    deliveryAddress: savedAddress,

    status: 'placed',

    // Runner will claim the order manually
    runnerId: null,

    createdAt: now,

    history: [{
      status: 'placed',
      at: now
    }]
  };

  db.orders.push(order);

  res.status(201).json(order);
});


// Get orders according to user role

router.get('/', auth, (req, res) => {

  const { role, id } = req.user;

  let orders = db.orders;

  if (role === 'student') {

    orders = orders.filter(
      o => o.userId === id
    );

  } else if (role === 'staff') {

    orders = orders.filter(o =>
      [
        'placed',
        'accepted',
        'preparing',
        'ready'
      ].includes(o.status)
    );

  } else if (role === 'runner') {

    orders = orders.filter(o =>
      o.runnerId === id &&
      [
        'assigned',
        'picked-up',
        'out-for-delivery',
        'delivered'
      ].includes(o.status)
    );

  } else if (role !== 'admin') {

    return res.status(403).json({
      error: 'Access denied'
    });
  }

  res.json(
    [...orders].sort(
      (a, b) =>
        new Date(b.createdAt) -
        new Date(a.createdAt)
    )
  );
});


// Update kitchen and pickup order status

router.patch(
  '/:id/status',
  auth,
  (req, res) => {

    const order = db.orders.find(
      o => o.id === req.params.id
    );

    if (!order) {
      return res.status(404).json({
        error: 'Order not found'
      });
    }

    const { status } = req.body;
    const { role } = req.user;

    if (!ORDER_STATES.includes(status)) {
      return res.status(400).json({
        error: 'Invalid status'
      });
    }

    if (!['staff', 'admin'].includes(role)) {
      return res.status(403).json({
        error: 'Unauthorized status update'
      });
    }

    const transitions = {
      placed: ['accepted', 'cancelled'],
      accepted: ['preparing', 'cancelled'],
      preparing: ['ready', 'cancelled'],
      ready: order.type === 'pickup'
        ? ['delivered', 'cancelled']
        : ['cancelled']
    };

    const allowed = transitions[order.status] || [];

    if (!allowed.includes(status)) {
      return res.status(400).json({
        error: 'Invalid order status transition'
      });
    }

    // Refund student wallet on cancellation

    if (status === 'cancelled') {

      const customer = db.users.find(
        u => u.id === order.userId
      );

      if (customer && !order.refunded) {
        customer.wallet += order.total;
        order.refunded = true;
      }
    }

    order.status = status;

    order.history ??= [];

    order.history.push({
      status,
      at: new Date().toISOString()
    });

    if (status === 'delivered') {
      order.deliveredAt = new Date().toISOString();
    }

    res.json(order);
  }
);

export default router;
