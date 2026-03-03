const express = require('express');
const router = express.Router();
const QRCode = require('qrcode');
const { Table } = require('../models');
const authMiddleware = require('../middleware/auth');

// GET all tables (admin)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const tables = await Table.find().sort({ tableNo: 1 });
    res.json(tables);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch tables' });
  }
});

// POST create tables (admin)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { tableNo, label } = req.body;
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const qrUrl = `${frontendUrl}/t/${tableNo}`;
    const qrDataUrl = await QRCode.toDataURL(qrUrl, {
      width: 400,
      margin: 2,
      color: { dark: '#0A3D5C', light: '#FAFAFA' },
      errorCorrectionLevel: 'H'
    });
    const existing = await Table.findOne({ tableNo });
    if (existing) {
      return res.status(400).json({ error: `Table ${tableNo} already exists` });
    }
    const table = new Table({ tableNo, label: label || `Table ${tableNo}`, qrUrl, qrDataUrl: qrDataUrl });
    await table.save();
    res.status(201).json(table);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create table' });
  }
});

// POST bulk create tables
router.post('/bulk', authMiddleware, async (req, res) => {
  try {
    const { from, to } = req.body;
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const created = [];
    const errors = [];
    for (let i = from; i <= to; i++) {
      try {
        const existing = await Table.findOne({ tableNo: i });
        if (existing) { errors.push(i); continue; }
        const qrUrl = `${frontendUrl}/t/${i}`;
        const qrDataUrl = await QRCode.toDataURL(qrUrl, {
          width: 400, margin: 2,
          color: { dark: '#0A3D5C', light: '#FAFAFA' },
          errorCorrectionLevel: 'H'
        });
        const table = new Table({ tableNo: i, label: `Table ${i}`, qrUrl, qrDataUrl });
        await table.save();
        created.push(i);
      } catch (e) { errors.push(i); }
    }
    res.json({ created, errors, message: `Created ${created.length} tables` });
  } catch (err) {
    res.status(500).json({ error: 'Bulk create failed' });
  }
});

// GET QR code for a table (public - for regeneration)
router.get('/:tableNo/qr', async (req, res) => {
  try {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const qrUrl = `${frontendUrl}/t/${req.params.tableNo}`;
    const qrDataUrl = await QRCode.toDataURL(qrUrl, {
      width: 400, margin: 2,
      color: { dark: '#0A3D5C', light: '#FAFAFA' },
      errorCorrectionLevel: 'H'
    });
    res.json({ qrDataUrl, qrUrl, tableNo: req.params.tableNo });
  } catch (err) {
    res.status(500).json({ error: 'QR generation failed' });
  }
});

// DELETE table (admin)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    await Table.findByIdAndDelete(req.params.id);
    res.json({ message: 'Table deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete table' });
  }
});

module.exports = router;
