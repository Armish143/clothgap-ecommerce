# ClothGap - E-commerce Store

A full-stack clothing store with a customer storefront and an admin dashboard, built with the MERN stack.

> Portfolio project. ClothGap is a made-up brand; product photos are free stock images from Unsplash.

<!-- Add screenshots here: home, shop with filters, product page, checkout, admin dashboard -->
<!-- ![Home page](docs/home.png) -->

## Features

**Storefront**
- Home page with categories, featured products and new arrivals
- Shop page with search, filters (department, category, size, price), sorting and pagination. Filters live in the URL, so a filtered page can be shared or refreshed
- Product page with sizes, stock status, ratings and customer reviews
- Cart saved in the browser, checkout with cash on delivery and coupon codes
- Sign up, log in and an order history page

**Admin dashboard** (`/admin`)
- Revenue, orders, customers and product totals, with a 14-day revenue chart and orders-by-status chart
- Recent orders, top sellers and low-stock alerts
- Manage products, categories, coupons and reviews
- Update order status (stock is returned automatically when an order is cancelled)
- Manage customer accounts and roles
- Store settings: name, currency, delivery fee, free-delivery limit, announcement bar

## Tech stack

| Part | Technology |
| --- | --- |
| Frontend | React 19, Vite, React Router, Axios, Recharts, React Icons, plain CSS |
| Backend | Node.js, Express 5, Mongoose, JWT, bcrypt |
| Database | MongoDB |

## Project structure

```
client/                 React app
  src/pages/            Store pages
  src/pages/admin/      Admin dashboard pages
  src/components/       Layouts, product card, route guards
  src/context/          Auth, cart and settings state
  src/api.js            All API calls in one place
server/                 Express API
  models/               Mongoose models
  controllers/          Request logic
  routes/               API routes
  middleware/           Login check, admin check, error handling
  seed.js               Creates the admin account and demo data
```

## Run it locally

You need Node.js 20+ and MongoDB (local or MongoDB Atlas).

```bash
# 1. Install dependencies
npm run install:all

# 2. Create the backend settings file, then open it and fill it in
cp server/.env.example server/.env

# 3. Create the admin account and demo products
npm run seed

# 4. Start the backend and the frontend in two terminals
npm run dev:server
npm run dev:client
```

- Store: http://localhost:5173
- Admin dashboard: http://localhost:5173/admin (log in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `server/.env`)
- API: http://localhost:5000/api

Demo coupons created by the seed: `WELCOME10` (10% off) and `SAVE500` (Rs 500 off orders over Rs 5,000).

### Settings (`server/.env`)

| Name | What it is |
| --- | --- |
| `MONGO_URL` | MongoDB connection string |
| `JWT_SECRET` | Long random string used to sign login tokens (required) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Admin account created by `npm run seed` |
| `CLIENT_URL` | Frontend URL allowed by CORS (needed when deployed) |

When deploying the frontend, set `VITE_API_URL` to the backend URL ending in `/api`.

## How a few things work

- **Prices are never trusted from the browser.** The checkout sends only product ids, sizes and quantities; the server reads prices from the database and calculates the discount, delivery fee and total.
- **Stock cannot go below zero.** Stock is taken with a conditional update, so two customers cannot both buy the last item.
- **Admin routes are checked on the server.** The frontend hides admin pages, but every admin API route also verifies the token and reads the role from the database.
- **Passwords are hashed** with bcrypt, and new sign-ups are always customers.

## Possible next steps

- Online payment (Stripe test mode)
- Image upload instead of image URLs
- Email confirmation for orders
- Automated tests

## Known limitations
- Coupons count how often they are used, but have no maximum-use or per-customer limit yet.
- Stock is tracked per product, not per size.
- The login token is kept in `localStorage`. This is simple, but an httpOnly cookie would be safer in production.
- There are no automated tests yet.

## Author
Armish Noor, BS Information Technology (University of the Punjab, 2026), Gujranwala, Pakistan

[GitHub](https://github.com/Armish143) | [LinkedIn](https://www.linkedin.com/in/armish-noor) | aarn69870@gmail.com
