# StonesDekho design lock

The look, feel and wording of StonesDekho are fixed. This page lists what is
locked, where it lives, and how to change it on purpose. The test
`packages/utils/tests/design-lock.test.ts` fails if any locked value changes,
so an accidental change cannot ship.

## What is locked

| Thing | Source of truth | Locked by |
| --- | --- | --- |
| Colours (brand green, sand, warm neutrals) | `packages/ui/tailwind-preset.mjs` | exact hex values in the test |
| Logo colours and "Facet Stone" mark | `packages/ui/src/brand.tsx` (`BRAND`, `BRAND_MARK_PATHS`) | test |
| Font: Plus Jakarta Sans | `apps/marketplace/app/layout.tsx`, preset `fontFamily` | test |
| Shared CSS classes (`btn-*`, `input-base`, `label-base`, `type-*`, `surface-card`) | `apps/marketplace/styles/globals.css`, copied byte-for-byte to seller and admin | test: all three files must be identical |
| One popup for the whole site | `apps/marketplace/components/ui/sheet.tsx` | test |
| Name, tagline, motto, description, canonical URL | `packages/utils/src/brand-copy.ts` (`BRAND_COPY`) | test |

### Brand copy (do not reword in pages — import `BRAND_COPY`)

- **Name:** StonesDekho
- **Tagline:** India's Stone B2B Marketplace
- **Motto:** Source · Compare · Deal
- **Headline:** Natural stone, straight from India's quarries
- **Description (≤160 chars):** India's B2B marketplace for natural stone. Find marble, granite and sandstone from Indian suppliers, post one requirement and compare quotes.
- **Canonical site:** https://www.stonesdekho.com (the apex domain redirects here)

### Layers (z-index) — keep this order

| Layer | z-index |
|---|---|
| Sticky header | `z-30` |
| Bottom bars (mobile tab bar, product price bar) | `z-40` |
| Chat launcher and panel | `z-[60]` |
| Mobile menu drawer, full-screen photo viewer | `z-[65]` |
| `Sheet` popups (enquiry, sign-in) | `z-[70]` |

Anything full-screen (drawer, modal, lightbox) must render through `createPortal(…, document.body)`
when it lives inside the header: the sticky header is its own stacking context, and its
`backdrop-blur` makes `position: fixed` children size to the header instead of the screen.

### Stone photos

A photo must show the stone it is labelled as. `apps/marketplace/lib/images.ts` holds
`MISLABELLED_IMAGES` (files that show a different stone) and `CATEGORY_IMAGES` (only exact
matches). Where there is no true photo, `StonePlaceholder` is shown — never a generic photo of
another stone or of the material. Products only ever show their own photos.

## Rules for every change

1. **Colours:** use Tailwind tokens (`brand-*`, `sand-*`, `stone-*`). No raw hex in components.
2. **Buttons:** `btn-primary` (main action), `btn-secondary`, `btn-ghost`, `btn-on-dark`; sizes `btn-sm` / default / `btn-lg`. One primary button per area.
3. **Forms:** `label-base` + `input-base`; `PasswordInput` from `@stone/ui` for passwords. Ask only for what the server needs; extra fields go under "Add details".
4. **Popups:** always `Sheet` (right side on desktop, bottom sheet on phones). No new modal components.
5. **Type:** `type-h1`, `type-h2`, `type-h2-sm`, `type-h3`, `type-lead`, `type-eyebrow`.
6. **Cards:** `surface-card`; product grids are 2 columns on phones.
7. **Mobile:** tap targets at least 44 px; the bottom tab bar and product action bar must stay usable; test at 375 px wide.
8. **Copy:** say only what the product does today. No invented numbers, awards, "verified" claims, addresses or reviews. Prices only from real listings ("Price on request" otherwise).
9. **Photos:** a photo must show the stone it is labelled as. If there is no true photo, use the brand placeholder.
10. **globals.css:** edit `apps/marketplace/styles/globals.css`, then copy it to `apps/seller/styles/globals.css` and `apps/admin/styles/globals.css`.

## Changing something on purpose

1. Change the source file from the table above.
2. Update the locked value in `packages/utils/tests/design-lock.test.ts`.
3. Update this page.
4. Run `pnpm -s turbo run typecheck lint test --filter='!@stone/web'`.

## SEO and AI search (keep working)

- `robots.txt` (`apps/marketplace/app/robots.ts`) allows Google, Bing and AI search crawlers (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Applebot …) on public pages.
- `llms.txt` and `llms-full.txt` (`apps/marketplace/app/llms*.txt/route.ts`) describe the site for AI assistants; wording comes from `BRAND_COPY`.
- Sitemap: `apps/marketplace/app/sitemap.ts`. Canonical host from `getSiteUrl()` (always www).
- Bing IndexNow: set `INDEXNOW_API_KEY` and `CRON_SECRET`; the daily cron in `apps/marketplace/vercel.json` submits changed pages.
- Category pages carry buying guides and FAQs (`apps/marketplace/lib/stone-guides.ts`) with FAQPage JSON-LD.
