-- Read-only check: why can't a seller list a product?
-- Paste into the Supabase SQL Editor and run. It changes nothing.
-- Every row should say OK. Any row that says PROBLEM is the cause.

with seller as (
  select sp.id, sp.business_name, sp.verification_status
  from public.seller_profiles sp
  order by sp.created_at desc
)
select check_name, result from (
  select 1 as n, 'Seller may write product type (form_id)' as check_name,
    case when has_column_privilege('authenticated', 'public.products', 'form_id', 'INSERT')
          and has_column_privilege('authenticated', 'public.products', 'form_attributes', 'INSERT')
          and has_column_privilege('authenticated', 'public.products', 'form_id', 'UPDATE')
         then 'OK' else 'PROBLEM: run migration 20261212110000_seller_product_form_columns.sql' end as result
  union all
  select 2, 'Product types exist',
    case when (select count(*) from public.product_forms where is_active) >= 7
         then 'OK (' || (select count(*) from public.product_forms where is_active) || ' active)'
         else 'PROBLEM: only ' || (select count(*) from public.product_forms where is_active)
              || ' active, run 20261127100000 and 20261212100000 migrations' end
  union all
  select 3, 'Stones have product types switched on',
    case when (select count(distinct category_id) from public.category_product_forms where is_enabled) > 0
         then 'OK (' || (select count(distinct category_id) from public.category_product_forms where is_enabled) || ' stones)'
         else 'PROBLEM: no stone has any product type enabled' end
  union all
  select 4, 'Photo bucket exists',
    case when exists (select 1 from storage.buckets where id = 'product-images')
         then 'OK' else 'PROBLEM: product-images bucket missing, run 20261030100500_storage.sql' end
  union all
  select 5, 'Free plan limit trigger',
    case when exists (select 1 from pg_trigger where tgname = 'trg_check_seller_product_listing_limit')
         then 'OK (Free plan = 5 listings, drafts count)' else 'not installed' end
) checks
union all
select 'Seller: ' || s.business_name,
  'status=' || s.verification_status
  || case when s.verification_status = 'verified' then ' (can Send for review)'
          else ' (only Save draft works until admin verifies)' end
  || ', listings=' || (select count(*) from public.products p
                       where p.seller_id = s.id and p.moderation_status not in ('archived', 'rejected'))
  || case when (select count(*) from public.products p
                where p.seller_id = s.id and p.moderation_status not in ('archived', 'rejected')) >= 5
          then ' PROBLEM: Free plan full (5), archive one or upgrade' else '' end
from seller s;
