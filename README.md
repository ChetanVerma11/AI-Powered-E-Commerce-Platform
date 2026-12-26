# ShopMind AI

**ShopMind AI** is a full-stack MERN e-commerce web application that integrates practical, grounded AI features directly into the shopping workflow — natural-language product search, a catalog-aware shopping assistant, personalized recommendations, AI product summaries, review sentiment analysis, and side-by-side smart comparisons.

Designed to feel like a clean, modern real-world retail platform rather than a generic chatbot template.

---

## Screenshots

### Home

**Home page**

![Home page](screenshots/home-hero.png)

**Shop by category**

![Shop by category](screenshots/home-categories.png)

**AI recommendations**

![AI recommendations](screenshots/home-recommendations.png)

**New arrivals**

![New arrivals](screenshots/home-new-arrivals.png)

### Shop

**Product listing with filters**

![Product listing with filters](screenshots/shop-products.png)

**Ratings, brands and pagination**

![Ratings, brands and pagination](screenshots/shop-pagination.png)

### AI Shopping Assistant

**AI shopping assistant**

![AI shopping assistant](screenshots/ai-assistant.png)

### Account

**Create account page**

![Create account page](screenshots/register.png)

---

## Key Features

### Storefront & E-Commerce Core
- **40 seeded products across 8 categories** (Electronics, Fashion, Shoes, Accessories, Home & Kitchen, Beauty, Books, Fitness)
- **Full REST API backend** with Express.js, Mongoose, JWT authentication, bcrypt password hashing, Helmet, CORS, rate limiting, Morgan logging, and request validation
- **Multi-facet browsing**: Search, category filter, brand filter, price range, minimum rating, stock availability, sorting, and pagination
- **Rich Product Details**: Image gallery, specifications, stock status, quantity controls, Buy Now, Wishlist, Compare, customer reviews, related products, and frequently bought together
- **Complete Cart & Multi-Step Checkout**: Address → Order Summary → Payment (MockPay sandbox, structured for drop-in Razorpay/Stripe integration) → Confirmation & Order Tracking
- **Promo Codes**: Try `SHOPMIND10` (10% off), `WELCOME500` (₹500 off ₹2,500+), or `FIRST15` (15% off ₹1,500+, max ₹1,500)
- **Customer Account**: User Dashboard, Order History, Order Tracking & Cancellation, Profile & Saved Addresses, Wishlist

### Integrated AI Features (Grounded in Real MongoDB Data)
All AI features run through a modular backend service (`server/services/aiService.js`). When `AI_API_KEY` is configured, it enhances phrasing with any OpenAI-compatible LLM provider (OpenAI, Groq, OpenRouter, Gemini OpenAI endpoint). When omitted, it runs a deterministic local NLP + catalog scoring engine so **every AI feature works out of the box** without inventing products.

1. **AI Shopping Assistant (`/ai-assistant` + floating drawer)**:
   - Understands budget, category, color, use-case, and follow-up comparison questions
   - Recommends only actual database products with live prices, ratings, images, and Add to Cart actions
2. **Natural-Language Product Search (`POST /api/ai/search`)**:
   - Converts queries like `"comfortable black shoes for college under 2000"` into structured filter chips (`Category`, `Color`, `Use Case`, `Max Price`, `Preferences`)
3. **Personalized Recommendation Engine (`GET /api/ai/recommendations`)**:
   - Weighs browsing history, wishlist, cart, past orders, category/brand affinity, and popularity
   - Gracefully falls back to diverse trending picks for guests
4. **AI Product Summary (`GET /api/ai/summary/:productId`)**:
   - Synthesizes specifications and verified reviews into *Best for*, *Main advantages*, *Possible drawbacks*, and *Who should buy it*
5. **AI Review Insights (`GET /api/ai/review-insights/:productId`)**:
   - Sentiment breakdown bar (positive / neutral / negative), appreciated features, common complaints, and concise buyer summary
6. **Smart Product Comparison (`/compare` & `POST /api/ai/compare`)**:
   - Side-by-side matrix for 2–4 products with *Best Overall*, *Lowest Price*, *Top Rated* badges and an AI *"Which one should I buy?"* verdict

### Admin Dashboard (Role-Protected)
- **Overview**: Total revenue, orders, customers, products, pending orders, low-stock alerts, revenue chart, category sales, and recent customer activity
- **Product Management**: Create, edit, delete, and feature/unfeature products
- **Category Management**: Add and delete categories
- **Order Management**: Filter orders and update fulfillment status (`Pending` → `Confirmed` → `Processing` → `Shipped` → `Out for Delivery` → `Delivered` / `Cancelled`)
- **User Management**: Toggle roles and account status, inspect order count and spend
- **Inventory Management**: Track low/out-of-stock SKUs and update stock inline
- **Analytics**: Interactive Recharts dashboards for revenue, orders, category share, and top-selling SKUs

---

## Technology Stack

| Layer | Tech |
| :--- | :--- |
| Frontend | React 18, Vite, React Router 6, Tailwind CSS, Axios, Context API, Lucide React, Recharts |
| Backend | Node.js, Express.js, JWT, bcryptjs, Helmet, CORS, Morgan, express-validator, express-rate-limit |
| Database | MongoDB + Mongoose (with optional `mongodb-memory-server` fallback in local dev) |
| AI Layer | Modular adapter supporting OpenAI-compatible LLMs + deterministic local NLP engine fallback |

---

## Architecture & Folder Structure

```text
E-commerce/
├── .env.example
├── package.json              # Root convenience scripts (concurrently)
├── server/
│   ├── config/db.js          # MongoDB connection (+ dev in-memory fallback)
│   ├── controllers/          # Auth, Users, Products, Categories, Cart, Wishlist, Orders, Reviews, AI, Admin, Public
│   ├── middleware/           # auth (protect/authorize), errorHandler, validate
│   ├── models/               # 12 Mongoose schemas (User, Product, Category, Cart, Wishlist, Order, Review, SearchHistory, Recommendation, Conversation, ContactMessage, Newsletter)
│   ├── routes/               # Express REST API routers
│   ├── services/aiService.js # Modular AI service (LLM adapter + local NLP engine)
│   ├── utils/                # helpers.js, seedData.js (40 products), seed.js
│   └── server.js             # Entry point
└── client/
    ├── src/
    │   ├── components/       # Navbar, Footer, ProductCard, ProductGrid, SearchBar, FilterSidebar, CartItem, AIChat, RecommendationSection, RatingStars, Modal, Toast, ProtectedRoute, CompareBar
    │   ├── context/          # AuthContext, StoreContext
    │   ├── layouts/          # MainLayout, AdminLayout
    │   ├── pages/            # All 30+ public, customer, and admin pages
    │   ├── services/api.js   # Axios instance with JWT interceptor
    │   └── utils/format.js   # Currency, discount, date, session helpers
    └── vite.config.js
```

---

## Getting Started

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Environment Variables
Copy `.env.example` into `server/.env` (and optionally `client/.env` if deploying separately):

```bash
cp .env.example server/.env
```

Key variables:
- `MONGO_URI` — Your MongoDB Atlas URI or local `mongodb://127.0.0.1:27017/shopmind-ai`
- `USE_IN_MEMORY_DB` — Set `true` in local development to automatically launch an embedded MongoDB server if no local `mongod` is running
- `JWT_SECRET` — Strong random string (required in production)
- `AI_API_KEY`, `AI_BASE_URL`, `AI_MODEL` — Optional OpenAI-compatible LLM configuration
- `DEMO_CUSTOMER_PASSWORD`, `DEMO_ADMIN_PASSWORD` — Optional passwords used by `seed.js`

Never commit real secrets or API keys.

### 3. Seed Database (External MongoDB)
If you are using your own MongoDB instance:
```bash
npm run seed
```
*(In local dev with `USE_IN_MEMORY_DB=true`, the server auto-seeds automatically on startup when the database is empty.)*

### 4. Run Development Servers
```bash
npm run dev
```
- **Frontend**: `http://localhost:5173`
- **Backend API**: `http://localhost:5000/api`
- **Health Check**: `http://localhost:5000/api/health`

Or run separately:
```bash
npm run dev:server
npm run dev:client
```

### 5. Production Build
```bash
npm run build
```

---

## Demo Accounts (Local Development)

When seeded via `server/utils/seed.js`, the following development accounts are created (override passwords via `DEMO_CUSTOMER_PASSWORD` and `DEMO_ADMIN_PASSWORD` in `server/.env`):

- **Customer**: `demo@shopmind.ai` (default local-dev seed password: `DEMO_CUSTOMER_PASSWORD` env var)
- **Admin**: `admin@shopmind.ai` (default local-dev seed password: `DEMO_ADMIN_PASSWORD` env var)

> **Security Note**: Remove demo defaults and set strong unique credentials before deploying to production.

---

## REST API Overview

| Prefix | Endpoints |
| :--- | :--- |
| `/api/auth` | `POST /register`, `POST /login`, `GET /me`, `POST /logout`, `POST /forgot-password`, `POST /reset-password` |
| `/api/users` | `GET /dashboard`, `PUT /profile`, `POST /addresses`, `DELETE /addresses/:id`, `POST /browsing-history` |
| `/api/products` | `GET /`, `GET /suggestions`, `GET /:slug`, `POST /` *(admin)*, `PUT /:id` *(admin)*, `DELETE /:id` *(admin)* |
| `/api/categories` | `GET /`, `POST /` *(admin)*, `PUT /:id` *(admin)*, `DELETE /:id` *(admin)* |
| `/api/cart` | `GET /`, `POST /`, `PUT /:productId`, `DELETE /:productId`, `DELETE /clear` |
| `/api/wishlist` | `GET /`, `POST /toggle`, `POST /:productId/move-to-cart`, `DELETE /:productId` |
| `/api/orders` | `GET /`, `POST /`, `GET /:id`, `PUT /:id/cancel` |
| `/api/reviews` | `GET /product/:productId`, `POST /`, `DELETE /:id` |
| `/api/ai` | `GET /status`, `POST /search`, `POST /chat`, `GET /chat/:sessionId`, `GET /recommendations`, `GET /summary/:productId`, `GET /review-insights/:productId`, `POST /compare`, `GET /recent-searches` |
| `/api/admin` | `GET /dashboard`, `GET /products`, `GET /categories`, `GET /orders`, `PUT /orders/:id/status`, `GET /users`, `PUT /users/:id`, `PUT /inventory/:id` |
| `/api/public` | `POST /contact`, `POST /newsletter` |

---

## Future Improvements
- Live Razorpay / Stripe webhook payment verification
- Transactional emails (Resend / Nodemailer) for order updates & password resets
- Vector embeddings (MongoDB Atlas Vector Search) for semantic visual/description similarity
- Product image uploads via Cloudinary / S3
- Automated Jest/Playwright end-to-end test suite
