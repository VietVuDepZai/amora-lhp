-- Optional cleanup: deletes product rows only. Do not run unless you intend to clear the catalog.
-- order_items.product_id is ON DELETE SET NULL, so historical order rows remain intact.
begin;
delete from public.products;
commit;
