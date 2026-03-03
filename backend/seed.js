require('dotenv').config();
const mongoose = require('mongoose');
const MenuItem = require('./models/MenuItem');
const { AdminUser, Settings, Table } = require('./models');
const QRCode = require('qrcode');

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

const menuItems = [
  // Tea & Coffee
  { name: 'Cutting Chai', nameHindi: 'कटिंग चाय', category: 'Tea & Coffee', price: 10, description: 'Strong Malvani-style tea, freshly brewed', isVeg: true, isBestseller: true },
  { name: 'Masala Chai', nameHindi: 'मसाला चाय', category: 'Tea & Coffee', price: 15, description: 'Spiced tea with ginger, cardamom & tulsi', isVeg: true, isBestseller: true },
  { name: 'Filter Coffee', nameHindi: 'फिल्टर कॉफी', category: 'Tea & Coffee', price: 20, description: 'South Indian style decoction coffee', isVeg: true },
  { name: 'Black Coffee', nameHindi: 'ब्लैक कॉफी', category: 'Tea & Coffee', price: 20, description: 'Strong black coffee, no milk', isVeg: true },
  { name: 'Lemon Tea', nameHindi: 'नींबू चाय', category: 'Tea & Coffee', price: 15, description: 'Refreshing lemon tea with honey', isVeg: true },
  { name: 'Green Tea', nameHindi: 'ग्रीन टी', category: 'Tea & Coffee', price: 20, description: 'Tulsi green tea, healthy & soothing', isVeg: true },

  // Cold Drinks
  { name: 'Kokum Sharbat', nameHindi: 'कोकम सरबत', category: 'Cold Drinks', price: 30, description: 'Traditional Malvani kokum drink, cooling & tangy', isVeg: true, isBestseller: true },
  { name: 'Nimbu Pani', nameHindi: 'नींबू पानी', category: 'Cold Drinks', price: 25, description: 'Fresh lime soda with mint', isVeg: true },
  { name: 'Mango Lassi', nameHindi: 'आम लस्सी', category: 'Cold Drinks', price: 50, description: 'Thick Alphonso mango lassi', isVeg: true, isBestseller: true },
  { name: 'Sweet Lassi', nameHindi: 'मीठी लस्सी', category: 'Cold Drinks', price: 40, description: 'Chilled sweetened curd drink', isVeg: true },
  { name: 'Cold Coffee', nameHindi: 'कोल्ड कॉफी', category: 'Cold Drinks', price: 60, description: 'Blended cold coffee with ice cream', isVeg: true },
  { name: 'Sugarcane Juice', nameHindi: 'गन्ने का रस', category: 'Cold Drinks', price: 30, description: 'Fresh pressed sugarcane with ginger & lemon', isVeg: true },

  // Snacks
  { name: 'Vada Pav', nameHindi: 'वडा पाव', category: 'Snacks', price: 20, description: 'Mumbai-style spicy potato fritter in soft bun', isVeg: true, isBestseller: true },
  { name: 'Samosa (2 pcs)', nameHindi: 'समोसा', category: 'Snacks', price: 25, description: 'Crispy potato & pea filled pastry with chutney', isVeg: true },
  { name: 'Bhajiya (100g)', nameHindi: 'भजिया', category: 'Snacks', price: 30, description: 'Onion & green chili fritters, Malvani style', isVeg: true, isBestseller: true },
  { name: 'Kanda Bhaji', nameHindi: 'कांदा भजी', category: 'Snacks', price: 40, description: 'Crispy onion fritters with green chutney', isVeg: true },
  { name: 'Bread Pakoda', nameHindi: 'ब्रेड पकोड़ा', category: 'Snacks', price: 35, description: 'Stuffed bread fritter with masala filling', isVeg: true },
  { name: 'Pav Bhaji', nameHindi: 'पाव भाजी', category: 'Snacks', price: 60, description: 'Spiced vegetable mash with buttered pav', isVeg: true },
  { name: 'Chicken Dry (half)', nameHindi: 'चिकन ड्राय', category: 'Snacks', price: 120, description: 'Malvani spiced dry chicken starter', isVeg: false, isBestseller: true },

  // Breakfast
  { name: 'Poha', nameHindi: 'पोहा', category: 'Breakfast', price: 40, description: 'Fluffy flattened rice with mustard, curry leaves & peanuts', isVeg: true, isBestseller: true },
  { name: 'Upma', nameHindi: 'उपमा', category: 'Breakfast', price: 40, description: 'Semolina porridge with vegetables', isVeg: true },
  { name: 'Medu Vada (2 pcs)', nameHindi: 'मेदु वडा', category: 'Breakfast', price: 50, description: 'Crispy lentil donuts with sambar & chutney', isVeg: true },
  { name: 'Idli (4 pcs)', nameHindi: 'इडली', category: 'Breakfast', price: 50, description: 'Steamed rice cakes with sambar & coconut chutney', isVeg: true },
  { name: 'Dosa (Plain)', nameHindi: 'डोसा', category: 'Breakfast', price: 60, description: 'Crispy rice crepe with sambar & chutney', isVeg: true },
  { name: 'Masala Dosa', nameHindi: 'मसाला डोसा', category: 'Breakfast', price: 80, description: 'Crispy dosa stuffed with spiced potato filling', isVeg: true, isBestseller: true },
  { name: 'Bread Omelette', nameHindi: 'ब्रेड ऑमलेट', category: 'Breakfast', price: 55, description: 'Fluffy egg omelette with toasted bread', isVeg: false },
  { name: 'Anda Bhurji', nameHindi: 'अंडा भुर्जी', category: 'Breakfast', price: 60, description: 'Scrambled eggs with onion, tomato & spices', isVeg: false, isBestseller: true },
  { name: 'Paratha (2 pcs)', nameHindi: 'पराठा', category: 'Breakfast', price: 60, description: 'Whole wheat flatbread with pickle & yogurt', isVeg: true },

  // Meals
  { name: 'Veg Thali', nameHindi: 'वेज थाली', category: 'Meals', price: 120, description: 'Dal, sabzi, rice, chapati, salad & papad', isVeg: true, isBestseller: true },
  { name: 'Chicken Thali', nameHindi: 'चिकन थाली', category: 'Meals', price: 180, description: 'Malvani chicken curry, rice, bhakri, salad', isVeg: false, isBestseller: true },
  { name: 'Fish Thali', nameHindi: 'मछली थाली', category: 'Meals', price: 200, description: 'Seasonal fish curry, rice, bhakri & salad', isVeg: false },
  { name: 'Veg Biryani', nameHindi: 'वेज बिरयानी', category: 'Meals', price: 120, description: 'Aromatic basmati rice with vegetables & raita', isVeg: true },
  { name: 'Chicken Biryani', nameHindi: 'चिकन बिरयानी', category: 'Meals', price: 180, description: 'Malvani style dum chicken biryani with raita', isVeg: false, isBestseller: true },

  // Combos
  { name: 'Chai + Poha Combo', nameHindi: 'चाय + पोहा', category: 'Combos', price: 45, description: 'Cutting chai with fresh poha — our most popular breakfast deal!', isVeg: true, isBestseller: true },
  { name: 'Chai + 2 Samosa Combo', nameHindi: 'चाय + समोसा', category: 'Combos', price: 35, description: 'Masala chai with crispy samosas', isVeg: true },
  { name: 'Cold Coffee + Vada Pav', nameHindi: 'कोल्ड कॉफी + वडा पाव', category: 'Combos', price: 70, description: 'Cold coffee with spicy vada pav', isVeg: true },
  { name: 'Student Special', nameHindi: 'स्टूडेंट स्पेशल', category: 'Combos', price: 80, description: 'Masala dosa + sweet lassi — perfect student meal', isVeg: true },
  { name: 'Fisherman\'s Platter', nameHindi: 'फिशरमैन प्लेटर', category: 'Combos', price: 200, description: 'Fish thali + kokum sharbat — taste of coastal Maharashtra', isVeg: false, isBestseller: true },

  // Desserts
  { name: 'Shrikhand', nameHindi: 'श्रीखंड', category: 'Desserts', price: 50, description: 'Sweetened hung curd with cardamom & saffron', isVeg: true },
  { name: 'Gulab Jamun (2 pcs)', nameHindi: 'गुलाब जामुन', category: 'Desserts', price: 30, description: 'Soft milk dumplings in rose syrup', isVeg: true, isBestseller: true },
  { name: 'Kulfi Falooda', nameHindi: 'कुल्फी फालूदा', category: 'Desserts', price: 70, description: 'Creamy Indian ice cream with vermicelli & rose syrup', isVeg: true },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/sea-cafe');
    console.log('Connected to MongoDB');

    // Clear existing data
    await MenuItem.deleteMany({});
    await Settings.deleteMany({});
    console.log('Cleared existing data');

    // Insert menu items
    const items = await MenuItem.insertMany(menuItems);
    console.log(`✅ Inserted ${items.length} menu items`);

    // Create default settings
    const settings = new Settings({
      cafeName: 'Sea Cafe (सी कैफे)',
      address: 'Opp. Hutatma Smarak Road, Achara, Malvan, Maharashtra 416614',
      phone: '080806 30301',
      estimatedPrepTime: 15,
      isOpen: true,
      openingTime: '07:00',
      closingTime: '22:00',
      welcomeMessage: 'Welcome to Sea Cafe! Fresh food, sea breeze. 🌊'
    });
    await settings.save();
    console.log('✅ Created default settings');

    // Check if admin exists
    const adminCount = await AdminUser.countDocuments();
    if (adminCount === 0) {
      const passwordHash = await AdminUser.hashPassword('admin123');
      const admin = new AdminUser({
        username: 'admin',
        email: 'admin@seacafe.in',
        passwordHash
      });
      await admin.save();
      console.log('✅ Created default admin: username=admin, password=admin123');
      console.log('⚠️  PLEASE CHANGE PASSWORD AFTER FIRST LOGIN!');
    }

    // Create 10 sample tables
    await Table.deleteMany({});
    for (let i = 1; i <= 10; i++) {
      const qrUrl = `${FRONTEND_URL}/t/${i}`;
      const qrDataUrl = await QRCode.toDataURL(qrUrl, {
        width: 400, margin: 2,
        color: { dark: '#0A3D5C', light: '#FAFAFA' },
        errorCorrectionLevel: 'H'
      });
      await Table.create({ tableNo: i, label: `Table ${i}`, qrUrl, qrDataUrl });
    }
    console.log('✅ Created 10 tables with QR codes');

    console.log('\n🎉 Database seeded successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
}

seed();
