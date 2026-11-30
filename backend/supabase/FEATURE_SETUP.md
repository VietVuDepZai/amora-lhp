# Brand, checkout, and delivery setup

1. Apply `schema.sql` to a new Supabase project, then apply `20261122_brand_orders_delivery.sql` followed by `20261125_social_settings_checkout_email.sql`. Existing projects should apply any migrations they have not run yet, in date order.
2. Keep `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` on the server. Set `SUPABASE_ANON_KEY` (or `SUPABASE_PUBLISHABLE_KEY`) for browser Realtime; the public key is returned to the browser and must never be replaced with the service-role key.
3. Ensure Supabase Realtime is enabled for the project. Order-change messages contain only the order ID; the customer tracking API requires the random tracking token returned at checkout.
4. Redeploy after applying the migration and setting environment variables. Delivery assignment/status writes use database functions so simultaneous claims and invalid state transitions are rejected atomically.

Checkout accepts a typed delivery address and an optional email address. Email is saved on the order and customer record. The latest migration adds the Combo category; assign products to it in Admin for them to appear in the home-page Combo section. Configure Facebook and Instagram page URLs in Admin → Cài đặt thương hiệu; those links appear in the storefront footer and below the Combo heading. The storefront and admin use Supabase Realtime Broadcast, selected to remain compatible with Vercel Functions. If Realtime cannot connect, the order views indicate that they are refreshing periodically instead.
