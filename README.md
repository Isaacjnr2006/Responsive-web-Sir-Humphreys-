# Sir Humphrey's — Clothing Store

> Elevated streetwear. Luxury editorial aesthetic.  
> Built with HTML, CSS, JavaScript (frontend) + PHP & MySQL (backend).

---

## 🚀 Quick Start

### Requirements
- PHP 8.0+ with PDO & MySQL extensions
- MySQL 8.0+ or MariaDB 10.5+
- Apache (with `mod_rewrite`) or Nginx
- A browser

---

## 📁 Project Structure

```
sir-humphreys/
├── index.html              ← Main storefront (standalone frontend)
├── .htaccess               ← Apache rewrite rules
├── css/
│   └── style.css           ← Full stylesheet
├── js/
│   ├── data.js             ← Product catalogue (static JS)
│   ├── store.js            ← Cart & state management
│   ├── ui.js               ← DOM rendering functions
│   └── main.js             ← Event wiring & init
├── php/
│   ├── config.php          ← DB connection & helpers
│   ├── schema.sql          ← Full database schema
│   └── seed.php            ← DB seeder (run once)
└── api/
    ├── auth.php            ← Register / Login / JWT
    ├── products.php        ← Product listing & search
    ├── orders.php          ← Place & retrieve orders
    └── wishlist.php        ← Wishlist management
```

---

## ⚙️ Backend Setup (PHP + MySQL)

### 1. Database

```sql
-- In MySQL:
CREATE DATABASE sir_humphreys CHARACTER SET utf8mb4;
```

### 2. Configure DB credentials

Edit `php/config.php`:

```php
define('DB_HOST', 'localhost');
define('DB_NAME', 'sir_humphreys');
define('DB_USER', 'root');
define('DB_PASS', ' ');
```

### 3. Run the seeder

```bash
php php/seed.php
```

This will:
- Create all tables (users, products, orders, coupons, etc.)
- Seed 22 products across 6 categories
- Create a demo user: `demo@sirhumphreys.com` / `demo1234`

### 4. Serve the project

```bash
# Apache: place in /var/www/html/sir-humphreys/
# OR use PHP built-in server:
php -S localhost:8080
```

Then visit: `http://localhost:8080`

---

## 🌐 Frontend (Standalone)

The frontend works **completely without a backend**. Open `index.html` directly in any browser:

- Products are loaded from `js/data.js`
- Cart persists in `localStorage`
- User accounts stored in `localStorage` (simulated)
- All coupon logic runs client-side

---

## 🔌 API Endpoints

All endpoints return JSON.

### Auth
| Method | URL | Description |
|--------|-----|-------------|
| POST | `/api/auth.php?action=register` | Create account |
| POST | `/api/auth.php?action=login` | Sign in |
| GET  | `/api/auth.php?action=me` | Get current user (JWT) |

### Products
| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/products.php?action=list` | List products |
| GET | `/api/products.php?action=list&category=shoes` | Filter by category |
| GET | `/api/products.php?action=list&search=denim` | Search |
| GET | `/api/products.php?action=list&sort=price-asc` | Sort |
| GET | `/api/products.php?action=get&id=1` | Single product |
| GET | `/api/products.php?action=categories` | All categories |

### Orders
| Method | URL | Description |
|--------|-----|-------------|
| POST | `/api/orders.php?action=place` | Place order |
| GET  | `/api/orders.php?action=list` | My orders (JWT) |
| POST | `/api/orders.php?action=validate-coupon` | Validate coupon |

### Wishlist (requires JWT)
| Method | URL | Description |
|--------|-----|-------------|
| GET    | `/api/wishlist.php?action=list` | Get wishlist |
| POST   | `/api/wishlist.php?action=add` | Add item |
| DELETE | `/api/wishlist.php?action=remove&product_id=1` | Remove item |
| POST   | `/api/wishlist.php?action=toggle` | Toggle item |

---

## 💳 Payment Simulation

The checkout uses a **simulated payment system**:
- Live card number preview with brand detection (Visa / Mastercard / Amex)
- Full validation (card number length, expiry, CVV)
- 2-second processing animation
- Unique order number generated (e.g. `SH-A3F9K2`)
- Confirmation with estimated delivery date

> No real charges are made. In production, integrate Stripe, PayPal, or Paynow.

---

## 🎟️ Promo Codes

| Code | Discount |
|------|----------|
| `WELCOME20` | 20% off everything |
| `SUMMER15` | 15% off |
| `FREESHIP` | Free shipping |
| `SH10` | $10 off (min $30) |
| `SALE50` | 50% off |

---

## 🛡️ Security Notes

- Passwords hashed with `bcrypt` (cost 12)
- JWT tokens for stateless auth (30-day expiry)
- Server-side price calculation (never trust client totals)
- PDO prepared statements (SQL injection protection)
- CORS headers configured in config.php
- Change `JWT_SECRET` in production!

---

## 📱 Responsive

Fully responsive across desktop, tablet, and mobile.

---

*© 2026 Sir Humphrey's. All rights reserved.*
