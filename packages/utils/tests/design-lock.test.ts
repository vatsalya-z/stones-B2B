/**
 * Design lock — fails when the StonesDekho look or brand copy changes by accident.
 *
 * If a change here is intentional (a real rebrand), update the locked values
 * below AND docs/DESIGN_LOCK.md in the same commit, so the change is reviewed.
 */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { BRAND_COPY } from "../src/brand-copy";

const ROOT = resolve(__dirname, "../../..");
const read = (p: string) => readFileSync(resolve(ROOT, p), "utf8");
const WEB_APPS = ["marketplace", "seller", "admin"] as const;

/** Locked palette (packages/ui/tailwind-preset.mjs). */
const LOCKED_PALETTE = {
  brand: {
    50: "#EEF6F2", 100: "#D6EAE1", 200: "#AFD4C4", 300: "#7FB8A1", 400: "#4E9A7E", 500: "#2B8063",
    600: "#1F6B55", 700: "#1D5B49", 800: "#1F4D3F", 900: "#183C32", 950: "#0D231D",
  },
  sand: {
    50: "#FBF6EE", 100: "#F4EADB", 200: "#E9D5B6", 300: "#DDBD8E", 400: "#D0A770", 500: "#C99A5B",
    600: "#B07F42", 700: "#8E6535", 800: "#6E4E2B", 900: "#523A22", 950: "#2E2013",
  },
  neutral: {
    50: "#FAF8F4", 100: "#F3F0EA", 200: "#E6E1D8", 300: "#D3CCBF", 400: "#A59D8F", 500: "#787167",
    600: "#58534B", 700: "#423F39", 800: "#2A2E2B", 900: "#18231F", 950: "#0E1512",
  },
} as const;

/** Classes every app relies on (styles/globals.css). */
const REQUIRED_CLASSES = [
  "btn", "btn-primary", "btn-secondary", "btn-ghost", "btn-on-dark", "btn-lg", "btn-sm", "btn-arrow",
  "input-base", "label-base",
  "type-eyebrow", "type-display", "type-h1", "type-h2", "type-h1-sm", "type-h2-sm", "type-h3", "type-lead",
  "surface-card",
];

describe("design lock: colours", () => {
  it("keeps the brand, sand and neutral palettes", async () => {
    const preset = await import(resolve(ROOT, "packages/ui/tailwind-preset.mjs"));
    expect(preset.brand).toEqual(LOCKED_PALETTE.brand);
    expect(preset.sand).toEqual(LOCKED_PALETTE.sand);
    expect(preset.neutral).toEqual(LOCKED_PALETTE.neutral);
  });

  it("keeps the logo colours and mark geometry", () => {
    const brand = read("packages/ui/src/brand.tsx");
    for (const [key, hex] of Object.entries({
      green: "#1F4D3F", greenText: "#1F6B55", sand: "#C99A5B", sandOnDark: "#DDBD8E", limestone: "#F4EADB", ink: "#18231F",
    })) {
      expect(brand, `BRAND.${key}`).toContain(`${key}: "${hex}"`);
    }
    expect(brand).toContain('stone: "M13 36L21 17L40 12L53 25L49 46L29 53Z"');
    expect(brand).toContain('facet: "M21 17L40 12L31 31Z"');
  });

  it("every web app uses the shared preset", () => {
    for (const app of WEB_APPS) {
      const dir = resolve(ROOT, "apps", app);
      const config = readdirSync(dir).find((f) => f.startsWith("tailwind.config."));
      expect(config, `${app} tailwind config`).toBeTruthy();
      const text = readFileSync(resolve(dir, config!), "utf8");
      expect(text, `${app} must use the StonesDekho preset`).toContain("packages/ui/tailwind-preset.mjs");
      expect(text).toContain("presets: [stonesdekhoPreset]");
    }
  });
});

describe("design lock: styles and type", () => {
  it("all web apps share one identical globals.css", () => {
    const base = read("apps/marketplace/styles/globals.css");
    for (const app of WEB_APPS) {
      expect(read(`apps/${app}/styles/globals.css`), `apps/${app}/styles/globals.css differs from marketplace`).toBe(base);
    }
  });

  it("globals.css defines every shared component class", () => {
    const css = read("apps/marketplace/styles/globals.css");
    for (const cls of REQUIRED_CLASSES) {
      expect(css, `.${cls}`).toMatch(new RegExp(`\\.${cls}\\s*\\{`));
    }
  });

  it("uses Plus Jakarta Sans as the brand font", () => {
    expect(read("apps/marketplace/app/layout.tsx")).toContain("Plus_Jakarta_Sans");
    expect(read("packages/ui/tailwind-preset.mjs")).toMatch(/Plus Jakarta Sans|--font-sans/);
  });

  it("keeps the single shared popup component", () => {
    expect(existsSync(resolve(ROOT, "apps/marketplace/components/ui/sheet.tsx"))).toBe(true);
  });
});

describe("design lock: brand copy", () => {
  it("keeps the name, tagline and canonical site", () => {
    expect(BRAND_COPY.name).toBe("StonesDekho");
    expect(BRAND_COPY.tagline).toBe("India's Stone B2B Marketplace");
    expect(BRAND_COPY.motto).toBe("Source · Compare · Deal");
    expect(BRAND_COPY.siteUrl).toBe("https://www.stonesdekho.com");
    expect(BRAND_COPY.title).toContain(BRAND_COPY.tagline);
  });

  it("keeps the description search-snippet length", () => {
    expect(BRAND_COPY.description.length).toBeGreaterThan(80);
    expect(BRAND_COPY.description.length).toBeLessThanOrEqual(160);
  });

  it("makes no unverifiable claims", () => {
    const all = Object.values(BRAND_COPY).join(" ").toLowerCase();
    for (const banned of ["#1", "no. 1", "largest", "best price guaranteed", "100%", "lakh+", "trusted by", "award"]) {
      expect(all, `brand copy must not say "${banned}"`).not.toContain(banned);
    }
  });
});
