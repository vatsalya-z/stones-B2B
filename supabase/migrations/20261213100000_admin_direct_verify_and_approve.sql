-- Admin can verify a seller and approve a product without waiting for the seller to submit.
--
-- Before: admin_review_seller only accepted sellers in 'submitted' / 'under_review', and
-- admin_moderate_product only approved products in 'pending_review'. Sellers who never
-- submitted the verification form (status 'draft') could not be verified at all, and
-- "Approve & Publish" on a draft product failed with "invalid transition".
--
-- Now:
--   * seller draft | rejected -> verified is allowed, but a note on how the admin checked
--     the business (GST, phone call, visit…) is required and kept in the audit log.
--   * product draft | rejected | pending_review -> approved is allowed, only when the
--     seller is verified (unverified sellers' products never go public).
--   * product approved -> rejected is allowed (take a live listing down with a reason).
-- Safe to run more than once.

create or replace function public.admin_review_seller(_seller_id uuid, _new_status text, _reason text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare
  s public.seller_profiles;
  ok boolean;
  direct boolean;
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  select * into s from public.seller_profiles where id = _seller_id for update;
  if not found then
    raise exception 'seller not found' using errcode = 'P0002';
  end if;
  direct := s.verification_status in ('draft', 'rejected') and _new_status = 'verified';
  ok := (s.verification_status = 'submitted'    and _new_status in ('under_review', 'verified', 'rejected'))
     or (s.verification_status = 'under_review' and _new_status in ('verified', 'rejected'))
     or (s.verification_status = 'verified'     and _new_status = 'suspended')
     or (s.verification_status = 'suspended'    and _new_status = 'verified')
     or direct;
  if not ok then
    raise exception 'invalid transition % -> %', s.verification_status, _new_status
      using errcode = '22023';
  end if;
  if _new_status in ('rejected', 'suspended') and nullif(trim(_reason), '') is null then
    raise exception 'a reason is required' using errcode = '22023';
  end if;
  if direct and nullif(trim(_reason), '') is null then
    raise exception 'Write how you checked this business (GST, phone call, visit) before verifying.'
      using errcode = '22023';
  end if;
  update public.seller_profiles
     set verification_status = _new_status,
         verification_reason = case when _new_status in ('rejected', 'suspended') then _reason else null end,
         verified_at = case when _new_status = 'verified' then now() else null end
   where id = _seller_id;
  perform public._write_audit_log(
    case when direct then 'seller.verify_direct' else 'seller.review' end,
    'seller_profile', _seller_id,
    jsonb_build_object('from', s.verification_status, 'to', _new_status, 'reason', _reason));
end;
$$;

create or replace function public.admin_moderate_product(_product_id uuid, _status text, _reason text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare
  p public.products;
  ok boolean;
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
    raise exception 'invalid transition % -> %', p.moderation_status, _status
      using errcode = '22023';
  end if;
  if _status = 'approved' and not public.is_seller_verified(p.seller_id) then
    raise exception 'This seller is not verified yet. Verify the seller first (Admin → Sellers), then approve the product.'
      using errcode = '22023';
  end if;
  if _status in ('rejected', 'archived') and nullif(trim(_reason), '') is null then
    raise exception 'a reason is required' using errcode = '22023';
  end if;
  update public.products
     set moderation_status = _status,
         rejection_reason = case when _status = 'approved' then null else _reason end
   where id = _product_id;
  perform public._write_audit_log('product.moderate', 'product', _product_id,
    jsonb_build_object('from', p.moderation_status, 'to', _status, 'reason', _reason));
end;
$$;

revoke all on function public.admin_review_seller(uuid, text, text) from public, anon;
revoke all on function public.admin_moderate_product(uuid, text, text) from public, anon;
grant execute on function public.admin_review_seller(uuid, text, text) to authenticated;
grant execute on function public.admin_moderate_product(uuid, text, text) to authenticated;
