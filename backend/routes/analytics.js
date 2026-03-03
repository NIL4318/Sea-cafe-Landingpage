const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const authMiddleware = require('../middleware/auth');

router.get('/today', authMiddleware, async (req, res) => {
  try {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const orders = await Order.find({ createdAt: { $gte: start, $lte: end } });
    const totalOrders = orders.length;
    const totalRevenue = orders
      .filter(o => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.total, 0);
    const activeOrders = orders.filter(o => ['New', 'Preparing', 'Ready'].includes(o.status)).length;
    const cancelledOrders = orders.filter(o => o.status === 'Cancelled').length;

    // Most ordered items today
    const itemMap = {};
    orders.filter(o => o.status !== 'Cancelled').forEach(order => {
      order.items.forEach(item => {
        if (!itemMap[item.name]) itemMap[item.name] = { name: item.name, qty: 0, revenue: 0 };
        itemMap[item.name].qty += item.qty;
        itemMap[item.name].revenue += item.price * item.qty;
      });
    });
    const topItems = Object.values(itemMap).sort((a, b) => b.qty - a.qty).slice(0, 5);

    // Orders by status
    const byStatus = { New: 0, Preparing: 0, Ready: 0, Served: 0, Cancelled: 0 };
    orders.forEach(o => { byStatus[o.status] = (byStatus[o.status] || 0) + 1; });

    // Hourly breakdown
    const hourly = {};
    orders.filter(o => o.status !== 'Cancelled').forEach(o => {
      const hour = new Date(o.createdAt).getHours();
      if (!hourly[hour]) hourly[hour] = { hour, orders: 0, revenue: 0 };
      hourly[hour].orders++;
      hourly[hour].revenue += o.total;
    });

    res.json({ totalOrders, totalRevenue, activeOrders, cancelledOrders, topItems, byStatus, hourly: Object.values(hourly) });
  } catch (err) {
    res.status(500).json({ error: 'Analytics failed' });
  }
});

module.exports = router;
