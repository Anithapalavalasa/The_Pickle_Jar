# Royal Ruchulu — Homemade Andhra Pickles & Curries E-Commerce

> **"Every Bite Has a Royal Taste!"**

A full-stack e-commerce web application built with **React + Vite**, **Node.js + Express**, and **MySQL** for selling homemade Andhra-style non-vegetarian pickles and freshly prepared non-vegetarian curries.

---

## Project Structure

```text
ROYAL_RUCHULU/
├── backend/
│   ├── config/          # Environment and MySQL pool configuration
│   ├── controllers/     # Auth, products, orders, payments, storefront, admin logic
│   ├── middleware/      # Separate customer/admin JWT auth, rate limiters, multer upload
│   ├── routes/          # Express API routes with express-validator checks
│   ├── scripts/         # Database initializer (initDb.js) & admin setup (createAdmin.js)
│   ├── services/        # Future-ready Razorpay payment signature service
│   ├── uploads/         # Admin-uploaded product & banner images
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── database/
│   ├── schema.sql       # Complete MySQL schema (15 tables with FKs & indexes)
│   └── seed.sql         # Initial sample pickles, curries, variants, coupons & settings
├── frontend/
│   ├── public/images/   # Product & hero food photography
│   ├── src/
│   │   ├── admin/       # Dedicated Admin Dashboard & management modules
│   │   ├── components/  # Reusable Navbar, Footer, ProductCard, WhatsAppButton
│   │   ├── context/     # StorefrontContext, AuthContext, CartContext
│   │   ├── pages/       # Home, Shop, ProductDetail, Cart, Checkout, Account, About, Contact
│   │   ├── services/    # Centralized API client
│   │   ├── styles/      # Brand theme & global CSS
│   │   ├── utils/       # WhatsApp URL builder
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## Running the Project in VS Code

### Prerequisites
- **Node.js** (v18+ or v22+)
- **MySQL Server 8.0+** (installed locally, e.g. MySQL Community Server or XAMPP MySQL)

### 1. Configure Backend Environment
1. Open the `ROYAL_RUCHULU` folder in VS Code.
2. Copy `backend/.env.example` to `backend/.env`:
   ```bash
   cp backend/.env.example backend/.env
   ```
3. Open `backend/.env` and set your MySQL credentials (`DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME=royal_ruchulu`) and unique random strings for `JWT_CUSTOMER_SECRET` and `JWT_ADMIN_SECRET`.

### 2. Install Dependencies
Open two VS Code terminals (or run sequentially):
```bash
cd backend
npm install
```
```bash
cd frontend
npm install
```

### 3. Initialize the MySQL Database & Seed Sample Products
Make sure your MySQL Server service is running, then run:
```bash
cd backend
npm run init-db
```
This creates the `royal_ruchulu` database, all tables from `database/schema.sql`, and inserts the 15 sample pickles & curries from `database/seed.sql`.

*(Alternatively, you can import `database/schema.sql` and `database/seed.sql` manually in MySQL Workbench.)*

### 4. Create Your Private Admin Account
For security, no public admin credentials are hardcoded. Create your administrator login using:
```bash
cd backend
npm run create-admin
```
Follow the prompts to enter your Admin Name, Email, and Password.

### 5. Start Backend & Frontend
Terminal 1 (Backend API on `http://localhost:5000`):
```bash
cd backend
npm run dev
```

Terminal 2 (Frontend Vite dev server on `http://localhost:5173`):
```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser!

---

## Configuring Business Details & Replacing Sample Data

Once logged in at `http://localhost:5173/admin/login`, you can manage everything without editing code:
1. **WhatsApp & Contact Details**: Go to **Admin -> Business Settings** and enter your real business phone number, WhatsApp number (with country code, e.g. `9198XXXXXXXX`), email, address, delivery charges, and minimum order amount. The floating WhatsApp button and product WhatsApp order buttons read directly from this setting.
2. **Replacing Sample Products & Photos**: Go to **Admin -> Products** to edit prices, descriptions, weight/portion variants (`250 grams`, `500 grams`, `1 kilogram`, `Half Portion`, `Full Portion`), upload your own food photography, or add/delete products.
3. **Homepage & Banners**: Go to **Admin -> Website Content** to update the hero headline, hero photo, brand story, promotional banners, coupons (`ROYAL10`, `WELCOME50`), and customer testimonials.

---

## Future-Ready Payment & WhatsApp Business Cloud API Integration

### 1. Razorpay Online Payments
- **Cash on Delivery (COD)** works immediately out of the box.
- **Online Payment (Razorpay)** is wired cleanly on both backend (`backend/services/paymentService.js`, `/api/payments/razorpay/verify`) and frontend (`CheckoutPage.jsx`) with HMAC-SHA256 signature verification.
- Until `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` are added to `backend/.env` (and Razorpay's `checkout.js` script is enabled in `frontend/index.html`), the server never fakes payment success and safely prompts customers to use Cash on Delivery.

### 2. Automatic WhatsApp Business Cloud API Notifications
- Backend credentials live strictly in `backend/.env`:
  - `WHATSAPP_API_VERSION` (default `v20.0`)
  - `WHATSAPP_PHONE_NUMBER_ID`
  - `WHATSAPP_ACCESS_TOKEN`
  - `WHATSAPP_USE_TEMPLATES` (`true` to send approved Meta templates, `false` for session text messages)
- On checkout, the backend sends the formatted order notification to the supplier's configured WhatsApp number (`Admin -> WhatsApp Notifications` or `Business Settings`) and logs every attempt in `whatsapp_notification_logs` (preventing duplicate sends per order/event).
- Customers who opt in at checkout receive automated status notifications (`ORDER_PLACED`, `CONFIRMED`, `REJECTED`, `PREPARING`, `DISPATCHED`, `DELIVERED`, `CANCELLED`).
- If Cloud API credentials are not yet configured, the supplier dashboard clearly displays setup guidance and provides a one-click **Manual Send** (`wa.me`) fallback link in the delivery logs.
