const mongoose = require('mongoose');

const OrderItemSchema = new mongoose.Schema({
  menuItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem' },
  name: { type: String, required: true },
  category: { type: String },
  qty: { type: Number, required: true, min: 1 },
  price: { type: Number, required: true },
  note: { type: String, default: '' }
});

const OrderSchema = new mongoose.Schema({
  orderId: { type: String, unique: true },
  tableNo: { type: Number, required: true, min: 1 },
  items: [OrderItemSchema],
  total: { type: Number, required: true },
  customerName: { type: String, default: 'Guest', trim: true },
  customerPhone: { type: String, default: '', trim: true },
  paymentMethod: { 
    type: String, 
    enum: ['Cash', 'UPI', 'Card'], 
    default: 'Cash' 
  },
  message: { type: String, default: '' },
  status: { 
    type: String, 
    enum: ['New', 'Preparing', 'Ready', 'Served', 'Cancelled'],
    default: 'New'
  },
  statusHistory: [{
    status: String,
    changedAt: { type: Date, default: Date.now }
  }],
  estimatedTime: { type: Number, default: 15 }
}, { timestamps: true });

// Auto-generate orderId before save
OrderSchema.pre('save', async function(next) {
  if (!this.orderId) {
    const count = await mongoose.model('Order').countDocuments();
    const date = new Date();
    const dateStr = `${date.getFullYear()}${String(date.getMonth()+1).padStart(2,'0')}${String(date.getDate()).padStart(2,'0')}`;
    this.orderId = `SC-${dateStr}-${String(count + 1).padStart(4, '0')}`;
  }
  if (this.isNew) {
    this.statusHistory.push({ status: 'New', changedAt: new Date() });
  }
  next();
});

module.exports = mongoose.model('Order', OrderSchema);
