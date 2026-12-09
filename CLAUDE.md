# StonesDekho monorepo — rules for contributors and AI assistants

StonesDekho is India's Stone B2B Marketplace (pnpm + Turborepo).

- `apps/marketplace` — public site + buyer area at `/buyer/*` (www.stonesdekho.com). There is no buyer subdomain.
- `apps/seller` — seller.stonesdekho.com · `apps/admin` — admin.stonesdekho.com
- `apps/mobile` — Expo app · `apps/web` — legacy, do not edit
- `packages/ui` (brand, preset, shared components), `packages/utils` (incl. `BRAND_COPY`), `packages/database` (types, migrations tests), `supabase/migrations`

## The design is locked

Read `docs/DESIGN_LOCK.md` before any UI change. Colours, logo, font, shared CSS
classes, the `Sheet` popup and the brand copy are locked by
`packages/utils/tests/design-lock.test.ts`. Reuse `btn-*`, `input-base`,
`label-base`, `type-*`, `surface-card` and `Sheet`; do not invent new styles.
Name, tagline and description always come from `BRAND_COPY` in `@stone/utils`.

## Honesty rules

- Never invent facts: no made-up numbers, reviews, awards, addresses, phone numbers or "verified" claims.
- No fake listings or suppliers on the live site. Prices only from real listings; otherwise "Price on request".
- The WhatsApp number comes only from env vars (`NEXT_PUBLIC_WHATSAPP_NUMBER`, `EXPO_PUBLIC_WHATSAPP_NUMBER`).
- A photo must show the stone it is labelled as.

## Checks before you finish

```bash
pnpm -s turbo run typecheck lint test --filter='!@stone/web'
```

Builds need placeholder env, e.g.
`NEXT_PUBLIC_SUPABASE_URL=https://example.supabase.co NEXT_PUBLIC_SUPABASE_ANON_KEY=build-placeholder pnpm -s build:apps`.

## Working agreements

- Commit only when asked. New database changes go in `supabase/migrations` with tests in `packages/database/tests`.
- Never use real or demo account passwords; never use the DEV quick-login.
