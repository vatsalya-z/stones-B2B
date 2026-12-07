# StonesDekho — Master Audit, Structure & Work Plan

**Date:** 2026-12-07
**Git HEAD:** `39cc22e` (main)
**Live site checked:** https://www.stonesdekho.com, https://seller.stonesdekho.com, https://buyer.stonesdekho.com
**Scope:** Read-only audit. Is audit me koi code change nahi kiya gaya.

> Goal: StonesDekho ko **IndiaMART jaisa B2B + B2C natural stone marketplace** banana — jahan buyers stone search karein, suppliers (quarry, factory, exporter, trader) list hon, RFQ/lead system ho, aur stone related articles/guides bhi hon. Ye document batata hai **abhi kya bana hai, kaise kaam karta hai, kya toota hai, kya missing hai, aur kis order me kaam karna hai.**

---

## 0. Ek nazar me (Executive Summary)

| Area | Status | Short verdict |
|---|---|---|
| Backend / Database (Supabase) | 🟢 Strong | 26 tables, RLS, moderation, lead engine, subscriptions — foundation achhi hai |
| Public marketplace (www) | 🟡 Working but weak | Pages chal rahe hain, lekin data almost empty (2 products, 1 supplier), fake seed fallback, UI "AI-generated" feel |
| Seller portal (seller.) | 🟡 Working | Login, products, quotes, orders, subscription pages hain; forgot-password missing |
| Admin portal (admin.) | 🟡 Working | Moderation, users, categories, reports hain; branding basic |
| Buyer area (`www…/buyer/*`) | 🟢 Fixed (Phase 1) | Pehle 404 tha; ab marketplace app ke andar |
| Mobile app (Expo) | 🟡 Built, not shipped | Buyer + seller tabs ready, store pe publish nahi |
| Articles / Blog / Stone guides | 🔴 Missing | Koi table, page, ya CMS nahi |
| Payments | 🔴 Missing | Decision doc hai (escrow model), code/table nahi |
| Reviews / Ratings | 🔴 Missing | Koi table ya UI nahi |
| Branding (logo, icons, favicon) | ✅ Done 2026-12-07 | Facet Stone mark + Quarry Green & Sandstone; see docs/brand/README.md |
| Design system / theme | 🔴 Weak | Tailwind stone+amber palette, system font, har page alag style, emoji icons |
| Code health | 🟡 | 4 apps me same code copy-paste, legacy `apps/web` abhi bhi repo me, split apps me tests nahi |
| SEO | 🟢 Good base | Sitemap, robots, schema, llms.txt, IndexNow, GA4/GTM done |

**Sabse pehle 3 kaam:** (1) Buyer portal fix, (2) Fake/seed data aur jhoothe claims hatao, (3) Brand identity + design system banao — phir UI rebuild.

---

## 1. Project Structure (kya kahan hai)

Ye ek **pnpm + Turborepo monorepo** hai. Ek database (Supabase), multiple apps.

```
stones-B2B/
├── apps/
│   ├── marketplace/  → stonesdekho.com        (public site, port 3000)   ✅ LIVE
│   ├── seller/       → seller.stonesdekho.com (supplier panel, 3002)     ✅ LIVE
│   ├── admin/        → admin.stonesdekho.com  (admin panel, 3003)        ✅ LIVE
│   ├── buyer/        → buyer.stonesdekho.com  (3001)                     ❌ FOLDER HI NAHI HAI
│   ├── web/          → PURANA monolith (sab kuch ek app me) — legacy, abhi bhi buyer portal ka code yahin hai
│   ├── mobile/       → Expo React Native app (buyer + seller)            ⏳ not published
│   └── worker/       → background jobs — sirf scaffold, kuch karta nahi
├── packages/
│   ├── auth/         → shared login/session/role guards
│   ├── database/     → Supabase clients + generated DB types
│   ├── validation/   → Zod schemas (forms, actions)
│   ├── ui/           → shared components (bahut chhota — sirf `cn()` + status badges)
│   ├── utils/        → money, slug, pagination, portal URLs, file signature check
│   ├── email/        → email provider wrapper
│   ├── types/        → shared TS types
│   └── config/       → eslint/tsconfig
├── supabase/
│   ├── migrations/   → 18 SQL migrations (schema + RLS + functions)
│   └── seed.sql      → sirf categories seed
└── docs/             → ~40 purane audit/report docs (kai outdated)
```

**Tech stack:** Next.js 15 (App Router) · React 19 · TypeScript · Tailwind 3 · Supabase (Postgres + Auth + Storage + Realtime) · Zod · lucide-react icons · Vercel hosting · Expo 58 (mobile) · GA4 + GTM.

### 1.1 Kaise kaam karta hai (high level)

```
Buyer (browser / mobile)
   │  search, browse, RFQ, enquiry
   ▼
apps/marketplace (Next.js server components + server actions)
   │  Supabase anon key + user cookie  → RLS ke through data
   │  service-role key (server only)   → lead matching, guest RFQ, cron
   ▼
Supabase Postgres ── RLS policies, triggers, RPC functions
   ▲
   │  same DB, same auth cookie (.stonesdekho.com)
apps/seller  ←→  apps/admin  ←→  apps/mobile
```

- **Login (SSO):** Supabase auth cookie `.stonesdekho.com` domain pe set hota hai, isliye ek baar login → sab subdomains pe login.
- **Roles:** `user_roles` table (buyer, seller, admin, super_admin). Har panel server-side role check karta hai.
- **`/dashboard` route (marketplace):** login ke baad role dekh ke redirect — seller → seller portal, admin → admin portal, buyer → `NEXT_PUBLIC_BUYER_URL/buyer/dashboard` (ye abhi 404 hai) ya `/profile`.

---

## 2. Database (Supabase) — kya data store hota hai

| Group | Tables | Kaam |
|---|---|---|
| Identity | `profiles`, `user_roles`, `admin_audit_logs` | User info, roles, admin action log |
| Seller | `seller_profiles`, `seller_verification_documents` | Supplier business profile, GST/KYC docs, verification |
| Catalogue | `categories`, `products`, `product_images`, `product_specifications`, `product_favourites`, `product_forms`, `category_product_forms` | 3-level stone taxonomy (Stone → Variety → Form e.g. Marble → Makrana → Slab), products, images, specs, wishlist |
| Commerce | `enquiries`, `enquiry_status_history`, `quotations`, `quotation_items` | Buyer enquiry/RFQ → seller quotation |
| Orders | `orders`, `order_items`, `order_status_history`, `buyer_addresses` | Quote accept hone ke baad order tracking (payment nahi) |
| Leads | `lead_assignments`, `search_leads`, `seller_lead_usage` | RFQ ko matching suppliers me distribute karna, quota count |
| Subscriptions | `subscription_plans`, `seller_subscriptions`, `subscription_events` | Seller plans + lead limits (payment gateway nahi) |
| Messaging | `conversations`, `messages`, `notifications` | Buyer–seller chat (realtime), in-app notifications |
| Admin | `platform_settings` | Site settings |

**Strong points:** product moderation trigger (seller khud approve nahi kar sakta, edit karne pe wapas review me), RLS har table pe, atomic lead assignment, idempotency.

**Missing tables (marketplace ke liye zaroori):**
- `articles` / `article_categories` / `authors` — blog, stone guides, news
- `reviews` / `ratings` — supplier & product reviews
- `payments`, `payment_events`, `payouts`, `invoices` — payment decision ke hisaab se
- `cities` / `stone_hubs` — location pages (Kishangarh, Makrana, Udaipur, Silvassa…)
- `banners` / `homepage_sections` — admin se homepage control
- `seo_pages` (optional) — city × stone landing pages

---

## 3. Har Page ka Audit — Public Marketplace (`apps/marketplace`)

Legend: ✅ theek · ⚠️ chalta hai par issue · ❌ toota/missing

| URL | Kya hai | Status | Issues |
|---|---|---|---|
| `/` | Homepage = product catalogue + category grid + suppliers + applications | ⚠️ | Asli homepage nahi, seedha product listing. Live pe sirf **2 products** ("Blue Marble", "Red Stone"). "500+ Verified Quarries" claim jhootha dikhta hai (live = 1 supplier). Mobile pe product images first paint pe blank. 12 home components ban ke pade hain par use nahi ho rahe (hero, trust strip, how-it-works, etc.) |
| `/products` | Product listing + filters | ⚠️ | Filters achhe hain; DB me 0 result aaye to **fake seed products** dikhte hain (`lib/db.ts` fallback) |
| `/products/[slug]` | Product detail | ⚠️ | Price public se hata diya (by design). Seed product ka slug khola to buyer fake product pe enquiry bhej sakta hai |
| `/products/[slug]/enquiry` | Enquiry form | ⚠️ | Success ke baad `/buyer/enquiries` link → **404** |
| `/categories` | Category explorer | ✅ | — |
| `/categories/[slug]` | Stone page (e.g. Marble) | ✅ | Achha SEO content (origin, finish, thickness, density). Design dark/heavy |
| `/categories/[slug]/[variety]` | Variety page (e.g. Makrana) | ✅ | — |
| `/categories/[slug]/[variety]/[form]` | Form page (slab/tile/block) | ✅ | Subcategory DB me na ho to seed fallback |
| `/suppliers` | Supplier directory | ⚠️ | Live = "1 Verified Entities". Empty-state design nahi |
| `/suppliers/[slug]` | Supplier storefront (mini website) | ⚠️ | Reviews, rating, catalogue PDF, "response rate" missing |
| `/search` | Search results | ✅ | Postgres full-text search. Typo tolerance / synonyms (e.g. "marbel", "sang-e-marmar") nahi |
| `/request-quote` | Post RFQ / BOQ | ✅ | Guest bhi bhej sakta hai; matching engine suppliers ko lead deta hai |
| `/how-it-works`, `/about`, `/contact`, `/terms`, `/privacy` | Static pages | ⚠️ | Generic AI copy; legal pages ko lawyer review chahiye |
| `/profile` | Buyer ka temporary profile | ⚠️ | Asli buyer dashboard ki jagah ye patch hai. Service-role client se data padhta hai (RLS bypass) |
| `/login`, `/register`, `/register/buyer`, `/register/seller`, `/forgot-password`, `/reset-password` | Auth | ✅ | Mobile OTP login nahi (IndiaMART ka main flow mobile OTP hai) |
| `/buyer/*` | Buyer portal | ❌ | **Marketplace app me ye routes hain hi nahi → 404** |
| `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/llms-full.txt` | SEO | ✅ | — |
| Articles / Blog / Guides | — | ❌ | Exist nahi karta |
| City pages (`/marble-suppliers-in-kishangarh`) | — | ❌ | Exist nahi karta (IndiaMART ka biggest SEO traffic source) |

### 3.1 Header / Navigation
- Desktop: Logo · Categories mega-menu · Sellers (VERIFIED) · Quarry Hubs · Post BOQ · **Get Best Price** · Sign In.
- Mobile: IndiaMART jaisa header — hamburger, logo, search bar, **camera icon**, **mic icon**.
- ❌ **Mic (voice search) production me kaam nahi karega** — `next.config.mjs` me `Permissions-Policy: microphone=()` browser ko mic band karne bolta hai.
- ❌ **Photo search fake hai** — upload ki gayi file ka *naam* search query ban jata hai, image analysis nahi hota. Ya to hatao ya asli visual search banao.
- ⚠️ Seller login page pe "0% Commission" likha hai, jabki payment decision doc me platform commission model hai — business decision clear karo.

---

## 4. Seller Portal (`apps/seller` → seller.stonesdekho.com)

| Route | Status | Note |
|---|---|---|
| `/login`, `/register` | ✅ | Forgot/reset password page **nahi** hai seller app me |
| `/seller/dashboard` | ✅ | Stats, leads |
| `/seller/products`, `/new`, `/[id]/edit` | ✅ | 3-level taxonomy picker, image upload, moderation status |
| `/seller/enquiries`, `/[id]` | ✅ | Leads/RFQs inbox |
| `/seller/quotes`, `/new`, `/[id]` | ✅ | Quotation builder |
| `/seller/orders`, `/[id]` | ✅ | Order status update |
| `/seller/messages` | ✅ | Realtime chat |
| `/seller/notifications` | ✅ | — |
| `/seller/analytics` | ⚠️ | Basic charts |
| `/seller/store` | ✅ | Storefront settings (logo, cover) |
| `/seller/verification` | ✅ | GST/KYC docs upload |
| `/seller/profile` | ✅ | — |
| `/seller/subscription`, `/plans`, `/billing`, `/history` | ⚠️ | Plans dikhte hain, **payment gateway nahi**; upgrade manual/admin se |

**Missing (IndiaMART level ke liye):** bulk product upload (CSV/Excel), lead "buy" system / BuyLeads marketplace, catalogue PDF, WhatsApp notification, seller ka response-time score, GST auto-verify API.

---

## 5. Admin Portal (`apps/admin` → admin.stonesdekho.com)

Routes: dashboard, users, sellers (+verify), buyers, products (+moderation gallery), categories (CRUD + image), enquiries, quotes, orders, subscriptions, reports, audit log, settings. ✅ Sab bane hain.

**Missing:** Article/blog CMS, homepage banner manager, review moderation, lead re-assignment manual tool, payment/payout reconciliation, SEO page manager, bulk import tools. Admin login pe forgot-password nahi.

---

## 6. Buyer Portal — 🔴 Sabse bada problem

- `docs/architecture/VERCEL_FOUR_APPS_DEPLOYMENT_GUIDE.md` kehta hai `apps/buyer` (port 3001) hona chahiye — **lekin repo me ye folder hi nahi hai.**
- Buyer portal ka pura code (`dashboard, rfqs, quotations, quotes/compare, orders, enquiries, favourites, messages, notifications, addresses, profile, settings`) sirf **legacy `apps/web/app/buyer/`** me hai.
- Live: `buyer.stonesdekho.com` → **Vercel `DEPLOYMENT_NOT_FOUND`**. `www.stonesdekho.com/buyer/dashboard` → **404**.
- Marketplace ke ye links abhi tootay hue hain: enquiry success → `/buyer/enquiries`, `/buyer/quotes`; product enquiry form → `/buyer/rfqs`; messages/notifications CTA → `/buyer/messages/...`.

**Matlab:** Buyer RFQ bhej sakta hai, lekin **seller ka quotation dekh nahi sakta, compare nahi kar sakta, chat nahi kar sakta, order track nahi kar sakta** (web pe). Marketplace loop adhoora hai.

**Fix options:**
1. **(Recommended)** `apps/web/app/buyer/*` + uske components/features ko naye `apps/buyer` me move karo, Vercel project `stoneb2b-buyer` banao, `NEXT_PUBLIC_BUYER_URL` set karo.
2. Ya buyer routes ko marketplace app ke andar `/account/*` me daal do (simpler — ek app kam). B2C buyers ke liye ye zyada natural hai.

---

## 7. Core Business Flows (cross-check)

### Flow A — Guest/Buyer RFQ (Get Best Price) ✅ backend · ⚠️ frontend
```
Buyer → "Get Best Price" / Post BOQ / product "Request Quote"
  → RFQ form (stone, variety, form, qty, unit, city, phone)
  → server action → enquiries row (guest allowed)
  → supplier-matching.ts: material + variety + location + verified score
  → lead_assignments (atomic, quota-aware via seller_lead_usage)
  → notification to matched sellers (+ cron /api/cron/lead-outbox retries)
  → Seller sees lead in /seller/enquiries → sends quotation
  → Buyer should see quote in /buyer/quotes  ❌ (portal missing)
```
⚠️ Cron ka schedule repo me nahi (`vercel.json` nahi) — Vercel dashboard me set hai ya nahi verify karo. `CRON_SECRET` production me set hona zaroori.

### Flow B — Seller onboarding ✅
```
seller.stonesdekho.com/register → email verify → seller_profiles
  → verification docs upload → admin verify → products add
  → product pending_review → admin approve → public listing
```
⚠️ Sirf verified seller ke approved products public me aate hain — achha hai, lekin naye seller ko ye clear nahi batata ki "kyun mera product dikh nahi raha" (onboarding checklist chahiye).

### Flow C — Quote → Order ⚠️
Quotation accept → order banta hai → status updates. **Payment, invoice, GST bill, logistics tracking nahi.**

### Flow D — Messaging ✅ (seller side) / ❌ (buyer web side — portal missing)

### Flow E — Subscription ⚠️
Plans + lead quotas + entitlements DB level pe solid. Payment gateway (Razorpay) nahi, to seller khud upgrade nahi kar sakta.

---

## 8. Branding, Theme & UI Audit

### 8.1 Abhi ki halat
- **Logo:** Koi asli logo nahi. Header me inline SVG (amber triangle/cube) + "Stones**Dekho**" text. Favicon `icon.svg` = black square pe triangle. Schema me logo bhi yahi `icon.svg` hai (Google ko proper PNG logo chahiye, min 112×112).
- **Icons:** lucide-react + kahin-kahin **emoji** (🏪 ✨ seller login pe) + custom "IndiaMART style" SVG icons. Mixed style.
- **Colors:** Tailwind ke default `stone` (grey-brown) + `amber` (orange). Brand colors define hain (`brand.primary`, `brand.accent`) lekin components zyada tar direct `amber-600`, `stone-900` use karte hain → koi central control nahi.
- **Fonts:** Body = system font (har device pe alag dikhta), headings me Playfair Display (TTF, heavy files). Seller/admin apps me alag setup.
- **"AI-generated" feel kyun lagta hai:**
  - Har section me badge-pill ("LIVE QUARRY & FACTORY INVENTORY", "CURATED STONE COLLECTIONS"), gradient, rounded-3xl cards, shadow — sab ek saath, bina hierarchy ke.
  - Over-marketing copy: "500+ Verified Quarries", "Live Inventory", "Zero intermediary broker markups" — data support nahi karta → trust kam.
  - Category section ka heading desktop pe tight column me toot raha hai (live screenshot me "Explore by Stone Category" ek narrow column me wrap).
  - Buttons ke 4–5 alag styles, spacing inconsistent, text sizes `text-[10px]`, `text-[11px]` jaise random values.
  - Mobile header IndiaMART ka copy lagta hai (comments me bhi "matching IndiaMART's red/teal mic" likha hai) — apni identity nahi.
- **Images:** Category/hero images AI-generated stock style; product images empty state me grey box.
- **3 web apps ke 3 alag `tailwind.config` + `globals.css`** → design drift guaranteed.

### 8.2 Kya chahiye (Brand & Design System)
1. **Brand identity kit**
   - Logo: primary (horizontal), icon-only mark, mono (white/black), favicon set (16/32/48, apple-touch 180, android 192/512), OG image 1200×630, Google logo PNG.
   - Brand concept idea: stone slab / quarry block / marble vein se bana simple geometric mark; "Dekho" = discovery (eye/lens) element.
   - Tagline, tone of voice (professional, trustworthy, Indian B2B — IndiaMART/Tradeindia jaisa bharosemand, luxury nahi).
2. **Design tokens (ek jagah, sab apps share karein)** → `packages/ui` me:
   - Colors: primary (deep stone/charcoal ya deep green), accent (ek CTA color), neutral scale, success/warn/error, verified-green.
   - Typography: ek web font (e.g. Inter / Manrope / Plus Jakarta Sans) via `next/font`, 6-step type scale.
   - Spacing, radius (max 2–3 values), shadow (2 levels), breakpoints.
   - CSS variables + `tailwind.config` preset shared from `packages/config`.
3. **Component library** (`packages/ui`): Button, Input, Select, Badge, Card, ProductCard, SupplierCard, Modal/Drawer, Tabs, Table, Pagination, EmptyState, Skeleton, Toast, Breadcrumb, Rating, VerifiedBadge, Icon set.
4. **Icon system:** sirf lucide (ya ek custom stone icon set: slab, block, tile, quarry, truck, GST, etc.). Emoji hatao.
5. **Photography guideline:** real supplier photos, consistent aspect ratio (4:3), placeholder illustration for empty images.
6. Figma me pehle design → phir code.

---

## 9. Technical / Code Health Issues

| # | Issue | Severity | Where |
|---|---|---|---|
| T1 | Buyer portal not deployed / folder missing | 🔴 Critical | `apps/buyer` missing, `apps/web/app/buyer` |
| T2 | Fake seed products/suppliers shown when DB returns 0 or error | 🔴 High | `apps/marketplace/lib/db.ts` (`filterSeedProducts`, `SEED_*`), `features/matching/supplier-matching.ts` |
| T3 | Massive code duplication — `lib/*`, `features/*`, `components/ui/*` 4 apps me copy | 🟠 High | marketplace, seller, admin, web (e.g. seller app me `features/admin/*`, admin app me `components/seller/*`) |
| T4 | Legacy `apps/web` still in repo; `pnpm dev` sab apps chalata hai → web & marketplace dono port 3000 | 🟠 | root `package.json`, `apps/web` |
| T5 | Tests sirf legacy `apps/web/tests` me; marketplace/seller/admin me 0 tests | 🟠 | — |
| T6 | `eslint.ignoreDuringBuilds: true` — lint errors build me pakde nahi jaate | 🟡 | `apps/*/next.config.mjs` |
| T7 | Voice search blocked by Permissions-Policy; photo search fake | 🟡 | `next.config.mjs`, `mobile-indiamart-header.tsx`, `hero-search-location-bar.tsx` |
| T8 | `/profile` page & some APIs use service-role (RLS bypass) for user's own data | 🟡 | `app/(public)/profile/page.tsx`, `api/buyer/profile` |
| T9 | Hardcoded Supabase project ref & Google verification token in code | 🟡 | `middleware.ts`, `next.config.mjs`, `app/layout.tsx` |
| T10 | Forgot-password missing in seller & admin apps | 🟡 | `apps/seller/app`, `apps/admin/app` |
| T11 | Worker app is an empty scaffold; email sending/outbox not running as service | 🟡 | `apps/worker` |
| T12 | ~40 old docs, many outdated (README still says `apps/web`) | 🟢 | `docs/`, `README.md` |
| T13 | Lead-outbox cron schedule not in repo | 🟡 | no `vercel.json` |
| T14 | 12 unused home components + several unused UI components | 🟢 | `apps/marketplace/components/home/*` etc. |
| T15 | `.pnpm-store copy/` folder committed in git | 🟢 | repo root |

---

## 10. IndiaMART jaisa banne ke liye Feature Gap

| Feature | IndiaMART me | StonesDekho me | Priority |
|---|---|---|---|
| Mobile OTP login / quick signup | ✅ main flow | ❌ email+password only | P1 |
| "Get Best Price" lead form everywhere | ✅ | ✅ | — |
| Buyer dashboard (quotes, compare, chat) | ✅ | ❌ (web) | **P0** |
| Supplier storefront mini-site | ✅ | ⚠️ basic | P1 |
| Ratings & reviews | ✅ | ❌ | P1 |
| TrustSEAL / verified badges levels | ✅ | ⚠️ single verified flag | P2 |
| City + product SEO pages | ✅ huge | ❌ | P1 |
| BuyLeads (seller khud leads buy kare) | ✅ | ⚠️ auto-assign only | P2 |
| Paid seller plans + payment | ✅ | ⚠️ plans without payment | P1 |
| Bulk catalogue upload | ✅ | ❌ | P2 |
| WhatsApp / SMS alerts | ✅ | ❌ | P1 |
| Articles / buying guides / price trends | ⚠️ | ❌ | P1 (SEO + trust) |
| Price display (min–max per sq.ft) | ✅ | ❌ removed | Decide |
| B2C: small qty orders, stone calculator, design ideas | — | ❌ | P2 |
| Hindi / regional language | ✅ | ❌ | P3 |
| Mobile app on Play Store | ✅ | ⏳ built | P2 |

---

## 11. Stone Articles / Knowledge Hub — Plan

Ye SEO + trust dono ke liye sabse powerful cheez hogi.

**Content types:** Stone guides (Makrana vs Vietnam marble), Buying guides (slab thickness kaise choose karein), Price trends (monthly marble rate in Kishangarh), Project inspiration (temple, villa, hotel), Supplier stories, Glossary (gangsaw, honed, leathered, calibrated), News/industry.

**DB:** `articles (id, slug, title, excerpt, body_json/markdown, cover_image, category_id, author_id, status draft|published, published_at, seo_title, seo_description, related_category_ids[], related_product_ids[])`, `article_categories`, `authors`.

**Pages:** `/guides`, `/guides/[slug]`, `/guides/category/[slug]`, `/glossary/[term]`, `/price-trends/[stone]`.

**Admin:** Rich-text editor (TipTap) + image upload + preview + schedule + SEO fields.

**Linking:** Har category/variety page pe related guides; har article me "Get Best Price" CTA + related suppliers → lead generation.

---

## 12. Recommended Work Plan (phase-wise)

> Rule: Pehle **foundation aur trust**, phir **design**, phir **features**. Har phase ke end pe live check.

### Phase 0 — Cleanup & Decisions (Week 1)
- [ ] Business decisions final karo: commission vs 0% commission, public price dikhana ya nahi, B2C scope kya hai, buyer portal subdomain ya `/account`.
- [x] Fake seed fallback band (2026-12-07): sample products/sellers sirf `NEXT_PUBLIC_ENABLE_DEMO_CATALOG=true` pe; RFQ leads kabhi sample suppliers ko nahi jaate (`lib/demo-catalog.ts`).
- [x] Jhoothe claims hataye: "500+ Verified Quarries", "Live Inventory", fake "34+ Lots" badges, "0% Commission", "24h Pro-Formas", "ISPM-15 crates", "Zero broker markups". Category tab counts ab real data se.
- [x] Voice search fix (`microphone=(self)`); fake photo search (file ka naam search karta tha) hata diya.
- [x] Homepage "Explore by Stone Category" header layout bug (desktop pe narrow column) fix.
- [ ] `apps/web` ko archive/delete plan; README update; `.pnpm-store copy` remove.

### Phase 1 — Buyer Area Fix — code done 2026-12-07
Decision: **buyer ka alag subdomain nahi hoga.** Buyer seedha public site pe kaam karta hai — `www.stonesdekho.com/buyer/...`. Sirf `seller.` aur `admin.` subdomains hain.
- [x] Buyer pages (`dashboard, rfqs, quotations, quotes/compare, orders, enquiries, favourites, messages, notifications, addresses, profile, settings`) + unke APIs `apps/web` se `apps/marketplace` me laaye.
- [x] Marketplace `/dashboard`: buyer → `/buyer/dashboard` (same site), seller/admin → unke portals.
- [x] Seller app ke `/buyer/*` links → `www.stonesdekho.com/buyer/*`. `@stone/utils` me `buyer` portal = marketplace URL.
- [x] Header: Saved → `/buyer/favourites`, My Orders & RFQs → `/buyer/rfqs`, Settings → `/buyer/settings`, account → `/dashboard`. Mobile menu ke seller/admin links (pehle 404) fix.
- [x] Forgot/reset password — seller aur admin me naye pages; marketplace ka reset link (`/auth/reset-password` 404 tha) fix. Har portal apne domain pe reset link bhejta hai.
- [ ] **Supabase Auth → Redirect URLs** me add: `https://www.stonesdekho.com/auth/reset-password`, `https://seller.stonesdekho.com/auth/reset-password`, `https://admin.stonesdekho.com/auth/reset-password`.
- [ ] Live E2E: RFQ → seller quote → buyer `/buyer/quotes` me dekhe & accept kare → order; har portal pe password reset.

### Phase 2 — Brand Identity (Week 2–3)
- [x] Logo + icon + favicon set + 512/192 PNG (Facet Stone, 2026-12-07). OG image 1200×630 still pending.
- [x] Shared Tailwind preset (packages/ui/tailwind-preset.mjs) applied to marketplace, seller, admin; Plus Jakarta Sans; Playfair removed.
- [x] Redesign pass 1 (2026-12-07): desktop header (search + category strip), mobile header and drawer, homepage (hero, categories, latest listings, how buying works, stone hubs, suppliers, seller band), product card (price shown), supplier card, footer. Fake homepage suppliers and blanket supplier claims removed. Emoji, sub-12px text, blur and all-caps labels removed across marketplace, seller and admin.
- [x] Redesign pass 2 (2026-12-07): products listing with sidebar filters, mobile filter sheet and price sort; product detail (price card, specs table, sold-by box, enquiry form, mobile price bar); supplier list and supplier profile; request-quote page and RFQ modal; contact-supplier modal; how-it-works rewritten. Fake claims removed ("8 verified quarries active", "250,000 sq.ft", dummy helpline number, ASTM/ISPM-15/FOB/seaworthy promises, "Trade Desk"). Buyer dashboard and nav copy simplified. Card radius, font weight and shadow normalised across buyer, seller and admin pages.
- [x] Pass 3 (2026-12-07): categories index (simple grid + search, 1000-line explorer removed), category, variety and product-type pages rewritten; About page rewritten; old brand name "StoneB2B" and "Payment Model B Architecture Notice" removed from buyer and seller order/quote screens and supplier emails; "Buyer Protection Guarantee", "Trade Desk", seaworthy/FOB copy removed; seller and admin headings and empty states simplified; 1200×630 share image (app/opengraph-image.png) added and wired into every page.
- [x] Mobile (2026-12-07): `apps/mobile` moved to Plus Jakarta Sans and the brand colours (tokens + 19 files of hard-coded hex); new Facet app icon, adaptive icon, splash and in-app BrandLogo; escrow / "Payment Model B" claims replaced with an honest "About payment" note; onboarding and auth screens rewritten in plain sentence case. Dev quick-login stays, behind `__DEV__` only. tsc, eslint and 32 vitest tests pass.
- [x] Design pass 4 (2026-12-08): type scale in the shared preset (nothing under 12px; 13px meta, 14–16px body; fixed heading scale `type-h1/h2/h3`), one button/input set in `globals.css`, framer-motion reveals (respects reduced motion), brand graphics (`components/brand/decor.tsx`: facet lines, marble veins, curved section edges), new homepage, shared `PageHero` on every inner page, cards with hover lift, frosted sticky header, new footer, and one `Sheet` popup (right side on desktop, bottom sheet on phones) for post-requirement, contact-supplier and sign-in.
- [x] Leads and support pass (2026-12-08): website chat widget (WhatsApp + guided assistant) and the contact form now save to `site_leads` (migration `20261208100000_site_leads.sql`); before this the contact form only logged to the server console. Admin **Leads** page (`/admin/leads`) with status, notes (audited through `admin_update_site_lead`), filters and CSV export; new-leads alert on the admin dashboard. Mobile Help screen (buyer + seller) with WhatsApp and call-back request into the same inbox.
- [x] Mobile web: app-style bottom tab bar, folding footer, quick filter chips and removable applied-filter chips on search results.
- [x] One look across all three apps: seller and admin share the marketplace stylesheet; admin panel moved from the dark theme to the light brand theme; seller/admin login and password pages redesigned; unverifiable badges removed.
- [x] Auth: show/hide on every password field (web `PasswordInput` in `@stone/ui`, mobile `Input`); "resend confirmation email" on `/auth/verify-email` and seller sign-up (the old button wrongly sent people to forgot-password).
- [ ] **Owner to do:** apply the `site_leads` migration in Supabase; set `NEXT_PUBLIC_WHATSAPP_NUMBER` (web) and `EXPO_PUBLIC_WHATSAPP_NUMBER` (app) to show WhatsApp; confirm the contact page address; deploy the phone-login fix and rotate the demo account passwords.
- [x] Security (2026-12-08): `/api/auth/mobile` signed anyone into a shared demo buyer account with any OTP. Now returns 410; phone tab removed from sign-in. Mobile search no longer asks guests for a phone number before showing results.
- [ ] Not touched: legacy `apps/web` (not deployed, still has old copy — archive/delete decision pending). Logged-in flows (web and mobile) need a check against live Supabase.
- [ ] Color palette, font, tone of voice.
- [ ] Brand guidelines page (Figma).

### Phase 3 — Design System (Week 3–4)
- [ ] `packages/ui` me tokens + shared Tailwind preset + base components.
- [ ] Teeno apps same preset use karein.
- [ ] Figma me key screens: Home, Listing, Product, Supplier, RFQ, Buyer dashboard, Seller dashboard.

### Phase 4 — UI Rebuild (Week 4–7)
- [ ] Naya homepage: hero search → categories → popular stones → stone hubs (cities) → featured suppliers → how it works → guides → CTA.
- [ ] Product listing + detail, supplier listing + storefront, RFQ flow.
- [ ] Seller & admin panels new components pe.
- [ ] Mobile-first QA, accessibility (contrast, keyboard), Core Web Vitals.

### Phase 5 — Code Consolidation (parallel, Week 4–7)
- [ ] Duplicate `lib/`, `features/` ko `packages/*` me move (db queries, auth, messaging, matching).
- [ ] Tests ko naye apps me shift; ESLint build me on.
- [ ] Cron schedule `vercel.json` me; worker/email outbox live.

### Phase 6 — Growth Features (Week 7–12)
- [ ] Articles/Knowledge hub + admin CMS.
- [ ] City × stone SEO landing pages.
- [ ] Reviews & ratings + moderation.
- [ ] Mobile OTP login (MSG91/Twilio via Supabase phone auth).
- [ ] WhatsApp/SMS lead alerts.
- [ ] Razorpay for seller subscriptions (pehle), phir buyer order payments (escrow) baad me.

### Phase 7 — Scale (3 mahine+)
- [ ] BuyLeads marketplace, trust levels, bulk upload, price trends, Hindi, mobile app Play Store/App Store launch, real visual (photo) search.

---

## 13. Supplier/Content Seeding (UI se bhi zyada zaroori)

Marketplace bina data ke khaali dikhta hai, chahe UI kitna bhi achha ho.
- [ ] Pehle 50–100 real suppliers onboard (Kishangarh, Makrana, Udaipur, Rajsamand, Jalore, Bangalore granite, Dholpur, Kota).
- [ ] Har supplier ke 5–20 real products with real photos.
- [ ] Admin "assisted listing" tool — team khud supplier ki taraf se listing bana sake.
- [ ] 20–30 launch articles.

---

## 14. Definition of Done (har page ke liye checklist)

- [ ] Design system components hi use hue (no random colors/sizes)
- [ ] Mobile 360px + desktop 1440px dono pe check
- [ ] Empty, loading, error states
- [ ] Real data only (no seed/fake in production)
- [ ] SEO: title, description, canonical, schema, OG image
- [ ] Accessibility: contrast AA, labels, keyboard
- [ ] Lighthouse ≥ 90 (performance, SEO, a11y)
- [ ] Server-side auth/role check + RLS respected
- [ ] Analytics event (GA4) for key action

---

## 15. Key Files Reference

| Kya | File |
|---|---|
| Marketplace data layer (+ seed fallback) | `apps/marketplace/lib/db.ts` |
| Lead matching engine | `apps/marketplace/features/matching/supplier-matching.ts` |
| RFQ server actions | `apps/marketplace/features/rfq/public-rfq-actions.ts` |
| Role-based redirect | `apps/marketplace/app/dashboard/route.ts` |
| Portal URLs | `packages/utils/src/portal-urls.ts` |
| Subdomain rules | `apps/marketplace/lib/subdomains.ts` |
| Theme | `apps/*/tailwind.config.mjs`, `apps/*/styles/globals.css` |
| Header / logo | `apps/marketplace/components/layout/site-header.tsx`, `mobile-indiamart-header.tsx` |
| Security headers / CSP | `apps/*/next.config.mjs` |
| DB schema | `supabase/migrations/*.sql` |
| Buyer portal (legacy) | `apps/web/app/buyer/*` |
| Deployment guide | `docs/architecture/VERCEL_FOUR_APPS_DEPLOYMENT_GUIDE.md` |
