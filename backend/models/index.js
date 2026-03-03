const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const TableSchema = new mongoose.Schema({
  tableNo: { type: Number, required: true, unique: true },
  label: { type: String, default: '' },
  qrUrl: { type: String, default: '' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

const AdminUserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, lowercase: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, default: 'admin' }
}, { timestamps: true });

AdminUserSchema.methods.comparePassword = async function(password) {
  return bcrypt.compare(password, this.passwordHash);
};

AdminUserSchema.statics.hashPassword = async function(password) {
  return bcrypt.hash(password, 12);
};

const SettingsSchema = new mongoose.Schema({
  cafeName: { type: String, default: 'Sea Cafe (सी कैफे)' },
  address: { type: String, default: 'Opp. Hutatma Smarak Road, Achara, Malvan, Maharashtra 416614' },
  phone: { type: String, default: '080806 30301' },
  upiId: { type: String, default: '' },
  upiQrImage: { type: String, default: '' },
  estimatedPrepTime: { type: Number, default: 15 },
  taxEnabled: { type: Boolean, default: false },
  taxPercent: { type: Number, default: 5 },
  serviceChargeEnabled: { type: Boolean, default: false },
  serviceChargePercent: { type: Number, default: 10 },
  isOpen: { type: Boolean, default: true },
  openingTime: { type: String, default: '07:00' },
  closingTime: { type: String, default: '22:00' },
  welcomeMessage: { type: String, default: 'Welcome to Sea Cafe! Fresh food, fresh vibes. 🌊' }
}, { timestamps: true });

module.exports = {
  Table: mongoose.model('Table', TableSchema),
  AdminUser: mongoose.model('AdminUser', AdminUserSchema),
  Settings: mongoose.model('Settings', SettingsSchema)
};
