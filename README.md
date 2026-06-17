# WP Tours & Travels 🌴

> **Premium Sri Lanka Tourism Platform** — A luxury travel booking system built to global standards (Airbnb/Booking.com/Expedia tier).

[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue?logo=typescript)](https://typescriptlang.org)
[![Prisma](https://img.shields.io/badge/Prisma-5-green?logo=prisma)](https://prisma.io)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-cyan?logo=tailwindcss)](https://tailwindcss.com)

---

## 🏢 Company Profile

| Field | Value |
|---|---|
| **Company** | WP Tours & Travels |
| **Phone** | +94 711 275 414 / 071 127 5414 |
| **Email** | wasanthawasantha364@gmail.com |
| **Address** | Walahanduwa, Galle, Sri Lanka 80000 |
| **Hours** | 24/7 |

---

## 🏗️ Architecture

```
wp-tours/                    # Monorepo root (Turborepo)
├── apps/
│   ├── web/                 # Next.js 14 App Router (Port 3000)
│   └── api/                 # Express.js REST API (Port 4000)
├── packages/
│   └── shared/              # Shared TypeScript types & validators
├── prisma/                  # Database schema & migrations
├── nginx/                   # Reverse proxy config
└── docker-compose.yml       # Full stack Docker setup
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js >= 20
- PostgreSQL >= 15
- Redis >= 7
- npm >= 10

### 1. Clone & Install
```bash
git clone <repo-url>
cd wp-tours
npm install
```

### 2. Environment Setup
```bash
cp .env.example .env
# Edit .env with your actual values (see Environment Variables section)
```

### 3. Database Setup
```bash
npm run db:migrate      # Run migrations
npm run db:seed         # Seed with sample Sri Lanka data
npm run db:studio       # Open Prisma Studio (optional)
```

### 4. Run Development
```bash
npm run dev             # Starts both web (3000) and api (4000)
```

---

## 🐳 Docker Deployment

```bash
# Copy and configure environment
cp .env.example .env

# Build and start all services
docker compose up -d

# Run migrations in container
docker compose exec api npx prisma migrate deploy
docker compose exec api npx ts-node prisma/seed.ts
```

Services:
- **Web**: http://localhost:3000
- **API**: http://localhost:4000
- **Nginx**: http://localhost:80

---

## ☁️ Cloud Deployment

### Vercel (Frontend)
```bash
cd apps/web
vercel deploy
```

### Railway (Backend + DB + Redis)
```bash
# Create Railway project
# Add PostgreSQL + Redis plugins
# Deploy API service pointing to apps/api
# Set all environment variables
railway up
```

---

## 🔑 Environment Variables

Copy `.env.example` to `.env` and fill in:

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `REDIS_URL` | Redis connection string |
| `JWT_SECRET` | JWT signing secret (min 32 chars) |
| `STRIPE_SECRET_KEY` | Stripe secret key |
| `STRIPE_PUBLISHABLE_KEY` | Stripe public key |
| `CLOUDINARY_*` | Cloudinary credentials |
| `SMTP_*` | Email SMTP credentials |
| `OPENAI_API_KEY` | OpenAI API key for AI features |
| `GOOGLE_CLIENT_ID/SECRET` | Google OAuth credentials |

---

## 📋 Features

### 🏝️ Core Modules
- **Destinations** — 10 Sri Lanka destinations with maps, weather, tips
- **Tour Packages** — 8 categories (Luxury, Budget, Family, Adventure, Honeymoon, Wildlife, Camping, Surfing)
- **Hotels** — Search, filter, availability calendar, booking
- **Transport** — Car, Van, Bus, Tuk Tuk, Airport Pickup, Driver hire

### 📅 Booking System
- Multi-step booking flow
- Coupon code system
- Stripe payment integration
- Email confirmation + PDF invoice
- Booking history & cancellation

### 👤 User Features
- JWT authentication + Google OAuth
- OTP email verification
- User dashboard
- Wishlist system
- Review system
- Notifications

### 🛠️ Admin CMS
- Complete CRUD for all entities
- Revenue analytics dashboard
- User management with RBAC
- Blog management
- Media library
- CMS page editor

### 🧠 AI Features
- AI Travel Planner (GPT-4o powered)
- Budget-based itinerary generator
- AI chat assistant
- Smart package recommendations

### 🌍 Multi-Language
English, Sinhala, Tamil, French, German, Spanish, Chinese, Japanese

---

## 🛡️ Security

- JWT + Refresh token rotation
- Bcrypt password hashing
- Rate limiting (express-rate-limit)
- Helmet security headers
- CORS configuration
- Zod input validation
- Prisma parameterized queries (SQL injection prevention)
- Role-based access control

---

## 🎨 Design System

| Token | Value |
|---|---|
| Primary (Gold) | `#D4AF37` |
| Secondary (Navy) | `#1a1a2e` |
| Accent (Teal) | `#00C9B8` |
| Dark BG | `#0d0d0d` |
| Display Font | Playfair Display |
| Body Font | Inter |

---

## 📞 Support

**WP Tours & Travels**  
📞 +94 711 275 414  
📧 wasanthawasantha364@gmail.com  
📍 Walahanduwa, Galle, Sri Lanka 80000  
🕐 Available 24/7  

---

## 📄 License

Private & Commercial — WP Tours & Travels © 2024
