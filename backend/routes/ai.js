import express from 'express';
import { db } from '../db.js';

const router = express.Router();

// Demand forecast: aggregate orders by hour & item
router.get('/forecast', (req, res) => {
  const hourly = {};
  for (let h = 0; h < 24; h++) hourly[h] = 0;
  db.orders.forEach(o => {
    const h = new Date(o.createdAt).getHours();
    hourly[h] += o.items.reduce((s, i) => s + i.qty, 0);
  });

  // Peak hours heuristics
  const peaks = Object.entries(hourly)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([h, count]) => ({ hour: Number(h), predictedOrders: count + Math.ceil(Math.random() * 5) }));

  // Item demand forecast
  const itemTotals = {};
  db.orders.forEach(o => o.items.forEach(i => {
    itemTotals[i.name] = (itemTotals[i.name] || 0) + i.qty;
  }));
  const topItems = Object.entries(itemTotals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, qty]) => ({ name, forecast: qty + Math.ceil(Math.random() * 10) }));

  // Inventory recommendations
  const recommendations = db.inventory
    .filter(i => i.quantity <= i.threshold * 1.5)
    .map(i => ({
      item: i.item,
      current: i.quantity,
      threshold: i.threshold,
      action: i.quantity <= i.threshold ? 'ORDER NOW' : 'Monitor closely'
    }));

  res.json({
    peakHours: peaks,
    topItems,
    inventoryRecommendations: recommendations,
    totalOrders: db.orders.length,
    avgOrderValue: db.orders.length
      ? Number((db.orders.reduce((s, o) => s + o.total, 0) / db.orders.length).toFixed(2))
      : 0
  });
});

// Personalized recommendations for user
router.get('/recommendations/:userId', (req, res) => {
  const orders = db.orders.filter(o => o.userId === req.params.userId);
  const liked = new Set();
  orders.forEach(o => o.items.forEach(i => liked.add(i.menuId)));
  const suggestions = db.menu
    .filter(m => m.available && !liked.has(m.id))
    .slice(0, 4);
  res.json(suggestions);
});

export default router;