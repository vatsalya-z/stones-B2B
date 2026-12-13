-- Simple seller onboarding: a new seller can list products straight away.
--
-- Before: a seller had to send GST + documents and wait for admin verification before
-- "Send for review" worked (products_guard refused pending_review for unverified sellers).
--
-- Now:
--   * any seller can send a product for review;
--   * the admin approves it; if the seller is not verified yet, approving also verifies the
--     seller in the same step, with a short note on how the admin checked the business
--     (kept in the audit log as seller.verify_direct).
-- Products still go public only when approved AND the seller is verified, so the
-- "Verified" badge on the marketplace always means an admin checked the business.
-- Safe to run more than once.

create or replace function public.products_guard()
returns trigger language plpgsql set search_path = '' as $$
begin
  if current_user <> 'authenticated' or public.is_admin() then
    if new.moderation_status = 'approved' and (tg_op = 'INSERT' or old.moderation_status <> 'approved') then
      new.published_at := coalesce(new.published_at, now());
    end if;
    return new;
  end if;

  if tg_op = 'INSERT' then
    if new.moderation_status not in ('draft', 'pending_review') then
      raise exception 'sellers cannot set status %', new.moderation_status using errcode = '42501';
    end if;
    new.published_at := null;
    new.rejection_reason := null;
  else
    if new.published_at is distinct from old.published_at
       or new.rejection_reason is distinct from old.rejection_reason
       or new.seller_id <> old.seller_id then
      raise exception 'protected product fields cannot be changed' using errcode = '42501';
    end if;
    if new.moderation_status in ('approved', 'rejected') and new.moderation_status <> old.moderation_status then
      raise exception 'sellers cannot approve or reject products' using errcode = '42501';
    end if;
    if old.moderation_status = 'approved' and new.moderation_status = 'approved' then
      new.moderation_status := 'pending_review';
    elsif old.moderation_status = 'rejected' and new.moderation_status = 'rejected' then
      new.moderation_status := 'draft';
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.admin_moderate_product(_product_id uuid, _status text, _reason text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare
  p public.products;
  s public.seller_profiles;
  ok boolean;
  verify_seller boolean := false;
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  select * into p from public.products where id = _product_id for update;
  if not found then
    raise exception 'product not found' using errcode = 'P0002';
  end if;
  ok := (p.moderation_status in ('pending_review', 'draft', 'rejected') and _status = 'approved')
     or (p.moderation_status in ('pending_review', 'approved') and _status = 'rejected')
     or (_status = 'archived' and p.moderation_status <> 'archived');
  if not ok then
    raise exception 'invalid transition % -> %', p.moderation_status, _status using errcode = '22023';
  end if;

  if _status = 'approved' and not public.is_seller_verified(p.seller_id) then
    select * into s from public.seller_profiles where id = p.seller_id for update;
    if s.verification_status = 'suspended' then
      raise exception 'This seller is suspended. Reactivate the seller first.' using errcode = '22023';
    end if;
    if nullif(trim(_reason), '') is null then
      raise exception 'This seller is not verified yet. Write how you checked the business to verify the seller and approve together.'
        using errcode = '22023';
    end if;
    verify_seller := true;
  end if;

  if _status in ('rejected', 'archived') and nullif(trim(_reason), '') is null then
    raise exception 'a reason is required' using errcode = '22023';
  end if;

  if verify_seller then
    update public.seller_profiles
       set verification_status = 'verified', verification_reason = null, verified_at = now()
     where id = p.seller_id;
    perform public._write_audit_log('seller.verify_direct', 'seller_profile', p.seller_id,
      jsonb_build_object('from', s.verification_status, 'to', 'verified', 'reason', _reason,
                         'via_product', _product_id));
  end if;

  update public.products
     set moderation_status = _status,
         rejection_reason = case when _status = 'approved' then null else _reason end
   where id = _product_id;
  perform public._write_audit_log('product.moderate', 'product', _product_id,
    jsonb_build_object('from', p.moderation_status, 'to', _status, 'reason', _reason));
end;
$$;

revoke all on function public.products_guard() from public, anon, authenticated;
revoke all on function public.admin_moderate_product(uuid, text, text) from public, anon;
grant execute on function public.admin_moderate_product(uuid, text, text) to authenticated;
