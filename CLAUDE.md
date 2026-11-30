# Project Guide

## Current system

Zenvora is a Vietnamese product storefront and store-operations dashboard. The project is a small JavaScript/Express application with static HTML, CSS, and browser-side JavaScript; it does not use a frontend build framework.

### Storefront

- `index.html` provides the shared storefront shell and loads `site.js` and `app.js`.
- `app.js` implements client-side hash routes for the home page, product catalog and detail pages, cart, checkout, order tracking, and account flows.
- `style.css`, `tokens.css`, and `storefront.css` define the shared and storefront styles.
- The home page renders category navigation, a hero, product sections, and product cards. The former promotion strip, trust-benefit row, promotional cards, and newsletter block have been removed.
- The home page includes a Combo category section with configurable bulk-order links to Facebook and Instagram.
- Customer orders are submitted through the Express API. Checkout requires a typed delivery address and accepts an optional email.

### Admin

- `admin.html` is the operations dashboard shell; `admin.js` implements sign-in, product/category/order/customer/transaction/account management, reports, and settings.
- `admin.css` contains dashboard-specific styles.
- Admin forms submit to the same-origin `/api` endpoints. Product slugs are generated from product names.

### Server and data

- `server.js` serves the static frontend and mounts API routers from `backend/routes/`.
- `backend/lib/supabase.js` creates the server-side Supabase client using `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. The service-role key must remain server-side; do not use the anon key for admin database writes.
- `backend/middleware/auth.js` authenticates bearer tokens and enforces admin/staff access.
- `backend/supabase/schema.sql` defines the database schema and row-level security policies. Related setup scripts are in `backend/supabase/`.
- Apply Supabase migrations in date order, including `20261125_social_settings_checkout_email.sql` for checkout email and social links.
- A demo in-memory store is used when Supabase is not configured or available.

### Deployment and local commands

- Vercel serves the static frontend files first and forwards remaining requests to `server.js` using `vercel.json`.
- Configure `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in the deployment environment; never commit `.env` or secrets.
- `npm start` starts the server; `npm run dev` starts it with Node's watch mode.
- Run `node --check app.js`, `node --check admin.js`, and `node --check server.js` after JavaScript changes.
