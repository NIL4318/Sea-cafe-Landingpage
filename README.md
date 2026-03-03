# 🌊 Sea Cafe (सी कैफे) — QR Food Ordering System

**A complete QR-code based food ordering web app for Sea Cafe, Malvan, Maharashtra.**

---

## 📁 Project Structure

```
sea-cafe/
├── backend/                  # Node.js + Express + MongoDB API
│   ├── server.js             # Main server
│   ├── seed.js               # Database seeding script
│   ├── models/
│   │   ├── MenuItem.js       # Menu item model
│   │   ├── Order.js          # Order model
│   │   └── index.js          # Table, AdminUser, Settings models
│   ├── routes/
│   │   ├── auth.js           # Login, setup, password
│   │   ├── menu.js           # Menu CRUD
│   │   ├── orders.js         # Order management
│   │   ├── tables.js         # Table + QR generation
│   │   ├── settings.js       # Café settings
│   │   └── analytics.js      # Today's stats
│   ├── middleware/
│   │   └── auth.js           # JWT auth middleware
│   ├── package.json
│   └── .env.example
│
└── frontend/
    └── index.html            # Complete single-file SPA
```

---

## 🚀 LOCAL SETUP

### Prerequisites
- Node.js 18+ ([download](https://nodejs.org))
- MongoDB ([local install](https://www.mongodb.com/try/download/community) or use [MongoDB Atlas free tier](https://cloud.mongodb.com))

### Step 1 — Clone & Install Backend

```bash
cd sea-cafe/backend
npm install
```

### Step 2 — Configure Environment

```bash
cp .env.example .env
# Edit .env with your values:
nano .env
```

**.env contents:**
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/sea-cafe
JWT_SECRET=your-super-secret-key-change-this
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

### Step 3 — Seed the Database

```bash
npm run seed
```

This creates:
- ✅ 43 menu items across 8 categories
- ✅ 10 tables (Table 1–10) with QR codes
- ✅ Default settings for Sea Cafe
- ✅ Admin account: `username=admin`, `password=admin123`

> ⚠️ **Change the password** after first login!

### Step 4 — Start Backend

```bash
npm run dev       # development (auto-restarts)
# or
npm start         # production
```

Backend runs at: `http://localhost:5000`

### Step 5 — Serve Frontend

Option A — Simple HTTP server:
```bash
cd sea-cafe/frontend
npx serve .
# or
python3 -m http.server 3000
```

Option B — Using VS Code Live Server extension (just right-click `index.html` → Open with Live Server)

Frontend runs at: `http://localhost:3000`

### Step 6 — Update API Base URL

Open `frontend/index.html` and find this line near the top of the `<script>`:

```js
const API_BASE = window.location.hostname === 'localhost' 
  ? 'http://localhost:5000/api' 
  : '/api'; // Update this for production
```

For production, set this to your backend URL:
```js
const API_BASE = 'https://your-backend.onrender.com/api';
```

---

## 🧭 HOW TO USE

### Customer Flow
1. Customer scans QR code on table → opens `https://yourdomain.com/t/5` (for Table 5)
2. Browses menu → adds items to cart
3. Checkout → name (optional), phone (optional), payment method
4. Order placed → sees Order ID + estimated time

### Admin Flow
1. Go to `https://yourdomain.com/admin`
2. Login with credentials
3. **Live Orders** — view all orders, update status
4. **Menu Management** — add/edit/delete items
5. **Tables & QR** — create tables, download QR codes
6. **Analytics** — today's revenue, top items
7. **Settings** — update hours, prep time, UPI ID

---

## ☁️ DEPLOYMENT

### Option 1: Railway (Easiest — Backend + MongoDB together)

1. Go to [railway.app](https://railway.app)
2. New Project → Deploy from GitHub repo
3. Add a **MongoDB** plugin
4. Set environment variables:
   - `MONGODB_URI` → (auto-filled from MongoDB plugin)
   - `JWT_SECRET` → generate a strong random string
   - `FRONTEND_URL` → your frontend URL (set after deploying frontend)
   - `PORT` → 5000
5. Deploy! Railway gives you a URL like `https://sea-cafe-production.up.railway.app`

### Option 2: Render (Backend) + MongoDB Atlas (DB)

**MongoDB Atlas:**
1. [cloud.mongodb.com](https://cloud.mongodb.com) → Free M0 cluster
2. Create DB user, whitelist all IPs (0.0.0.0/0)
3. Copy connection string: `mongodb+srv://user:pass@cluster.mongodb.net/sea-cafe`

**Render (Backend):**
1. [render.com](https://render.com) → New Web Service → Connect GitHub
2. Build Command: `npm install`
3. Start Command: `npm start`
4. Environment variables: `MONGODB_URI`, `JWT_SECRET`, `FRONTEND_URL`, `PORT=5000`
5. Deploy → get URL like `https://sea-cafe-api.onrender.com`

**Seed on Render:**
```bash
# Run once after deploy via Render Shell:
npm run seed
```

### Option 3: Frontend Deployment (Netlify)

1. Go to [netlify.com](https://netlify.com) → New Site → Drag & drop the `frontend/` folder
2. Netlify gives you URL like `https://sea-cafe.netlify.app`
3. Update `FRONTEND_URL` in your backend env to this URL
4. Update `API_BASE` in `index.html` to your backend URL
5. Re-deploy frontend

### Option 4: VPS (DigitalOcean/Hetzner) — Best for Production

```bash
# On your VPS (Ubuntu 22.04)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs mongodb

# Clone your repo
git clone your-repo
cd sea-cafe/backend
npm install
npm run seed

# Use PM2 to keep it running
npm install -g pm2
pm2 start server.js --name sea-cafe
pm2 startup
pm2 save

# Setup Nginx as reverse proxy
sudo apt install nginx
# Configure nginx to proxy /api to port 5000
# Serve frontend/index.html for all other routes
```

---

## 📱 QR CODE PRINTING

### Method 1: Download from Admin Panel
1. Go to `/admin` → **Tables & QR** tab
2. Click "⬇ Download" on any table's QR code
3. Gets saved as `SeaCafe-Table5-QR.png`
4. Print at any photo shop (4×4 inches, 300 DPI)

### Method 2: Print a Complete Sheet (HTML)

Create `qr-print-sheet.html`:
```html
<!DOCTYPE html>
<html>
<head>
<style>
  body { font-family: Arial, sans-serif; margin: 20px; }
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
  .card { border: 2px solid #0A3D5C; border-radius: 12px; padding: 16px; text-align: center; page-break-inside: avoid; }
  .cafe-name { font-size: 14px; font-weight: bold; color: #0A3D5C; }
  .table-num { font-size: 24px; font-weight: 900; color: #0A3D5C; margin: 8px 0; }
  .scan-text { font-size: 11px; color: #666; }
  .url-text { font-size: 9px; color: #999; word-break: break-all; }
  @media print { body { margin: 0; } }
</style>
</head>
<body>
<div class="grid" id="grid"></div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>
<script>
const BASE = 'https://your-domain.com'; // Change this!
const TABLES = 10; // How many tables
const grid = document.getElementById('grid');
for (let i = 1; i <= TABLES; i++) {
  const div = document.createElement('div');
  div.className = 'card';
  div.innerHTML = `
    <div class="cafe-name">🌊 Sea Cafe (सी कैफे)</div>
    <div id="qr${i}"></div>
    <div class="table-num">Table ${i}</div>
    <div class="scan-text">📱 Scan to Order</div>
    <div class="url-text">${BASE}/t/${i}</div>
  `;
  grid.appendChild(div);
  new QRCode(document.getElementById(`qr${i}`), {
    text: `${BASE}/t/${i}`, width: 160, height: 160,
    colorDark: '#0A3D5C', colorLight: '#FAFAFA', correctLevel: QRCode.CorrectLevel.H
  });
}
</script>
</body>
</html>
```

Open in browser → Ctrl+P → Print (A4, 3 per row, PDF or paper)

### QR Printing Tips
- Print at **minimum 3×3 cm** for reliable scanning
- Laminate for durability against spills
- Use **table tent cards** (fold-over) for stability
- Include cafe name + table number + "Scan to Order" text

---

## 📋 API REFERENCE

### Public Endpoints
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/menu` | All menu items |
| GET | `/api/menu?available=true` | Only available items |
| GET | `/api/settings` | Café settings |
| POST | `/api/orders` | Place an order |
| GET | `/api/orders/id/:orderId` | Get order by ID |

### Admin Endpoints (require Bearer token)
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/setup` | Create first admin |
| GET | `/api/orders?status=New` | Get orders |
| PATCH | `/api/orders/:id/status` | Update order status |
| POST | `/api/menu` | Add menu item |
| PUT | `/api/menu/:id` | Edit menu item |
| PATCH | `/api/menu/:id/toggle` | Toggle availability |
| DELETE | `/api/menu/:id` | Delete item |
| GET/POST | `/api/tables` | Manage tables |
| GET | `/api/analytics/today` | Today's analytics |
| GET/PUT | `/api/settings` | Manage settings |

---

## 🗄️ DATABASE SCHEMA

```
MenuItem: { name, nameHindi, category, price, description, imageUrl, isAvailable, isVeg, isBestseller }
Order:    { orderId, tableNo, items[{name,qty,price,note}], total, customerName, customerPhone, paymentMethod, status, message, createdAt }
Table:    { tableNo, label, qrUrl, isActive }
AdminUser:{ username, email, passwordHash }
Settings: { cafeName, address, phone, upiId, estimatedPrepTime, taxEnabled, isOpen, openingTime, closingTime }
```

---

## 🔐 SECURITY CHECKLIST

- [ ] Change default admin password (admin123) immediately
- [ ] Use a strong `JWT_SECRET` (minimum 32 random characters)
- [ ] Use HTTPS in production (Render/Railway handle this automatically)
- [ ] Set `FRONTEND_URL` to your exact domain (prevents CORS abuse)
- [ ] MongoDB Atlas: restrict IP whitelist if possible
- [ ] Regularly backup your MongoDB database

---

## 📞 SUPPORT

**Sea Cafe (सी कैफे)**
Opp. Hutatma Smarak Road, Achara, Malvan, Maharashtra 416614
📞 080806 30301
