-- Read-only check: which migrations in supabase/migrations are live in this database.
-- Paste into Supabase Dashboard -> SQL Editor -> Run. It changes nothing.
-- Every row should say "applied". Run any "MISSING" file (in date order) from
-- supabase/migrations, then run this check again.

with checks(migration, ok) as (
  values
    ('20261030100000_foundation_identity',            to_regprocedure('public.handle_new_user()') is not null),
    ('20261030100100_sellers',                        to_regclass('public.seller_profiles') is not null),
    ('20261030100200_catalogue',                      to_regclass('public.categories') is not null),
    ('20261030100300_commerce',                       to_regclass('public.quotations') is not null),
    ('20261030100400_notifications',                  to_regclass('public.notifications') is not null),
    ('20261030100500_storage',                        exists (select 1 from storage.buckets where id = 'seller-cover-images')),
    ('20261031100600_messaging_and_notifications',    exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'get_or_create_conversation')),
    ('20261031110000_admin_console',                  exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'admin_dashboard_metrics')),
    ('20261031120000_guest_enquiries_and_rfqs',       exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'enquiries' and column_name = 'guest_phone')),
    ('20261102140000_orders_and_order_items',         to_regclass('public.orders') is not null),
    ('20261104120000_buyer_addresses_single_default', exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'set_default_buyer_address')),
    ('20261104130000_buyer_addresses_rpc_null_safe',  exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'set_default_buyer_address' and p.prosrc ilike '%is distinct from auth.uid()%')),
    ('20261111150000_lead_assignments_and_matching',  to_regclass('public.lead_assignments') is not null),
    ('20261111170000_seller_subscriptions',           to_regclass('public.seller_subscriptions') is not null),
    ('20261111180000_subscription_entitlements_hardening', to_regclass('public.seller_lead_usage') is not null),
    ('20261111190000_atomic_lead_assignment_and_lifecycle_hardening', exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'assign_rfq_lead_with_credit')),
    ('20261113080000_search_leads',                   to_regclass('public.search_leads') is not null),
    ('20261127100000_stone_taxonomy_forms_and_seo',   to_regclass('public.category_product_forms') is not null),
    ('20261208100000_site_leads',                     to_regclass('public.site_leads') is not null),
    ('20261212100000_more_product_forms',             exists (select 1 from public.product_forms where slug = 'pebbles')),
    ('20261212110000_seller_product_form_columns',    has_column_privilege('authenticated', 'public.products', 'form_id', 'INSERT')),
    ('20261213100000_admin_direct_verify_and_approve', pg_get_functiondef('public.admin_review_seller(uuid,text,text)'::regprocedure) like '%verify_direct%'),
    ('20261213110000_simple_seller_onboarding', pg_get_functiondef('public.admin_moderate_product(uuid,text,text)'::regprocedure) like '%via_product%')
)
select migration, case when ok then 'applied' else 'MISSING - run this file' end as status
from checks
order by migration;
