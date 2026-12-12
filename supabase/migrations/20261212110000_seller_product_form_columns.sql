-- ============================================================================
-- Fix: sellers could not save any product ("permission denied for table products")
-- ============================================================================
-- 20261127100000_stone_taxonomy_forms_and_seo added products.form_id and
-- products.form_attributes, but sellers only have column-level INSERT/UPDATE
-- grants on products, and these two columns were never added to them. The
-- seller app always writes both columns, so every Save draft / Send for review
-- failed after that migration.
--
-- This migration:
--   1. lets signed-in sellers write form_id and form_attributes, and
--   2. checks in the database (not only in the app) that a seller can only
--      pick a product type that is switched on for that stone.
-- Safe to run more than once.
-- ============================================================================

grant insert (form_id, form_attributes) on public.products to authenticated;
grant update (form_id, form_attributes) on public.products to authenticated;

-- A seller may only choose an active product type that is enabled for the
-- product's category. Admins, the service role and trusted functions skip this.
-- On update it runs only when the category or product type actually changes,
-- so old products keep saving even if an admin later switches a type off.
create or replace function public.products_check_form_allowed()
returns trigger language plpgsql set search_path = '' as $$
begin
  if current_user <> 'authenticated' or public.is_admin() then
    return new;
  end if;
  if new.form_id is null then
    return new;
  end if;
  if tg_op = 'UPDATE'
     and new.form_id is not distinct from old.form_id
     and new.category_id is not distinct from old.category_id then
    return new;
  end if;
  if not exists (
    select 1
    from public.category_product_forms cpf
    join public.product_forms pf on pf.id = cpf.form_id
    where cpf.category_id = new.category_id
      and cpf.form_id = new.form_id
      and cpf.is_enabled = true
      and pf.is_active = true
  ) then
    raise exception 'This product type is not available for the selected stone.'
      using errcode = '23514';
  end if;
  return new;
end;
$$;

drop trigger if exists products_check_form_allowed_trg on public.products;
create trigger products_check_form_allowed_trg
  before insert or update of form_id, category_id on public.products
  for each row execute function public.products_check_form_allowed();
