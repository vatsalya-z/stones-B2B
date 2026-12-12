-- ============================================================================
-- More product types for sellers: Pebbles, Cobbles, Wall Cladding
-- ============================================================================
-- Sellers pick: Category (e.g. Sandstone) -> Subcategory (e.g. Dholpur Beige)
-- -> Product type (Slabs, Tiles, Blocks, Articles, Pebbles, Cobbles, Cladding).
--
-- This migration only ADDS three product types and switches them on for the
-- stone families where they are actually sold. It never turns off anything an
-- admin has already configured (existing category_product_forms rows are left
-- untouched: on conflict do nothing).
-- ============================================================================

insert into public.product_forms (slug, name, description, display_order, is_active) values
  ('pebbles',  'Pebbles',       'River, tumbled and polished stone pebbles and gravel for landscaping', 50, true),
  ('cobbles',  'Cobbles',       'Cobblestones, setts and pavers cut for driveways and paths',           60, true),
  ('cladding', 'Wall Cladding', 'Split-face, ledge stone and wall panels for facades and feature walls', 70, true)
on conflict (slug) do nothing;

-- Switch the new types on for every active category / subcategory in these
-- stone families (the main category and all of its subcategories).
with families as (
  select c.id
  from public.categories c
  left join public.categories p on p.id = c.parent_id
  where c.is_active = true
    and coalesce(p.slug, c.slug) in (
      'sandstone', 'marble', 'granite', 'travertine', 'slate',
      'limestone', 'basalt', 'pebbles-and-cobbles'
    )
)
insert into public.category_product_forms (category_id, form_id, is_enabled, display_order)
select fam.id, f.id, true, f.display_order
from families fam
join public.product_forms f on f.slug in ('pebbles', 'cobbles', 'cladding')
on conflict (category_id, form_id) do nothing;
