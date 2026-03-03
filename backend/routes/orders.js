const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const { Settings } = require('../models');
const authMiddleware = require('../middleware/auth');

// POST create order (public)
router.post('/', async (req, res) => {
  try {
    const { tableNo, items, customerName, customerPhone, paymentMethod, message } = req.body;
    if (!tableNo || !items || items.length === 0) {
      return res.status(400).json({ error: 'Table number and items are required' });
    }
    const settings = await Settings.findOne();
    const estimatedTime = settings?.estimatedPrepTime || 15;
    const total = items.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const order = new Order({
      tableNo,
      items,
      total,
      customerName: customerName || 'Guest',
      customerPhone: customerPhone || '',
      paymentMethod: paymentMethod || 'Cash',
      message: message || '',
      estimatedTime
    });
    await order.save();
    res.status(201).json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to place order' });
  }
});

// GET all orders (admin) with filters
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { status, date, tableNo, limit = 100 } = req.query;
    const filter = {};
    if (status && status !== 'All') filter.status = status;
    if (tableNo) filter.tableNo = parseInt(tableNo);
    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      filter.createdAt = { $gte: start, $lte: end };
    }
    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// GET polling endpoint - new orders since timestamp (admin)
router.get('/poll', authMiddleware, async (req, res) => {
  try {
    const { since } = req.query;
    const filter = {};
    if (since) {
      filter.createdAt = { $gt: new Date(since) };
    }
    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.json({ orders, serverTime: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ error: 'Polling failed' });
  }
});

// GET single order by orderId (public)
router.get('/id/:orderId', async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch order' });
  }
});

// GET order by MongoDB _id (public)
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch order' });
  }
});

// PATCH update order status (admin)
router.patch('/:id/status', authMiddleware, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['New', 'Preparing', 'Ready', 'Served', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    order.status = status;
    order.statusHistory.push({ status, changedAt: new Date() });
    await order.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update order status' });
  }
});

// DELETE order (admin)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    await Order.findByIdAndDelete(req.params.id);
    res.json({ message: 'Order deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete order' });
  }
});

module.exports = router;
