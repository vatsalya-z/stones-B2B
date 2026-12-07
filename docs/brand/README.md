# StonesDekho brand

Chosen 2026-12-07: **Concept E "Facet Stone"** + **Quarry Green & Sandstone** palette
(other concepts are in `logo-concepts.html`, kept for reference).

## Mark

A rough-cut stone in limestone with one sandstone facet, on a quarry-green tile.
It stands for every category on the site, from granite blocks to semi-precious stones.

- Master SVG: `docs/brand/stonesdekho-mark.svg` (64 × 64 grid)
- React: `BrandMark`, `BrandLogo` from `@stone/ui` (`packages/ui/src/brand.tsx`)
- Wordmark: **Stones** in ink + **Dekho** in brand green (`text-brand-600`); on dark
  backgrounds white + sand (`text-sand-300`). Always use `<BrandLogo />`, never hand-built text.

## Colours

| Role | Token | Hex |
|---|---|---|
| Logo tile, deep surfaces | `brand-800` | `#1F4D3F` |
| Primary buttons, links, "Dekho" | `brand-600` | `#1F6B55` |
| Facet, secondary accent | `sand-500` | `#C99A5B` |
| "Dekho" on dark | `sand-300` | `#DDBD8E` |
| Limestone | `sand-100` | `#F4EADB` |
| Text / ink | `stone-900` | `#18231F` |
| Page background | `stone-50` | `#FAF8F4` |
| Warning / pending | `warn-*` | Tailwind amber values |
| Success | `emerald-*` | Tailwind default |
| Error | `red-*` | Tailwind default |

All values live in **`packages/ui/tailwind-preset.mjs`**, used by marketplace, seller and admin.
Do not add colours to an app's own `tailwind.config.mjs`, and do not use hex values in class names.

Legacy names are remapped there: `amber-*` and `orange-*` render as brand green,
`stone-*` as the warm neutrals. New code should prefer `brand-*` and `sand-*`.

## Type

Plus Jakarta Sans (400–800) via `next/font/google` in each app's root layout, exposed as
`--font-sans`. `font-serif` maps to the same family; Playfair Display was removed.

## Icon files

| File | Where |
|---|---|
| `icon.svg` | `apps/marketplace/public/`, `apps/seller/app/`, `apps/admin/app/` |
| `favicon.ico` (16/32/48) | `apps/*/public/` |
| `apple-icon.png` (180, full-bleed) | `apps/*/app/` |
| `stonesdekho-logo-512.png`, `stonesdekho-icon-192.png` | `apps/marketplace/public/brand/` |

Theme colour for mobile browsers: `#1F4D3F` (marketplace `viewport`).
