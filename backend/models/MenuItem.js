// models/MenuItem.js
const mongoose = require('mongoose');

const MenuItemSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  nameHindi: { type: String, trim: true },
  category: { 
    type: String, 
    required: true,
    enum: ['Tea & Coffee', 'Cold Drinks', 'Snacks', 'Breakfast', 'Combos', 'Meals', 'Desserts', 'Specials']
  },
  price: { type: Number, required: true, min: 1, max: 200 },
  description: { type: String, trim: true },
  imageUrl: { type: String, default: '' },
  isAvailable: { type: Boolean, default: true },
  isVeg: { type: Boolean, default: true },
  isBestseller: { type: Boolean, default: false },
  sortOrder: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('MenuItem', MenuItemSchema);
