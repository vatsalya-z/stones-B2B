/**
 * StonesDekho shared Tailwind preset — the single source of brand colour and type.
 * Used by apps/marketplace, apps/seller and apps/admin. Do not redefine these
 * colours in an app's own tailwind.config; change them here so every portal matches.
 *
 * Brand: "Facet Stone" mark, Quarry Green + Sandstone palette.
 *   brand-800 #1F4D3F  logo tile / deep green surfaces
 *   brand-600 #1F6B55  primary actions, links, "Dekho" on light backgrounds
 *   sand-500  #C99A5B  the coloured facet; secondary accent
 *   sand-300  #DDBD8E  "Dekho" on dark backgrounds
 *   sand-100  #F4EADB  limestone (stone body of the mark)
 *
 * Legacy class names are remapped so existing markup follows the brand:
 *   amber-*  -> brand (green)   — was the old CTA colour
 *   orange-* -> brand (green)
 *   stone-*  -> warm neutrals that darken into the brand ink
 * Real warnings / pending states use `warn-*` (yellow-amber), never brand.
 * Success uses Tailwind's emerald/green; errors use red.
 */

const brand = {
  50: "#EEF6F2",
  100: "#D6EAE1",
  200: "#AFD4C4",
  300: "#7FB8A1",
  400: "#4E9A7E",
  500: "#2B8063",
  600: "#1F6B55",
  700: "#1D5B49",
  800: "#1F4D3F",
  900: "#183C32",
  950: "#0D231D",
};

const sand = {
  50: "#FBF6EE",
  100: "#F4EADB",
  200: "#E9D5B6",
  300: "#DDBD8E",
  400: "#D0A770",
  500: "#C99A5B",
  600: "#B07F42",
  700: "#8E6535",
  800: "#6E4E2B",
  900: "#523A22",
  950: "#2E2013",
};

const neutral = {
  50: "#FAF8F4",
  100: "#F3F0EA",
  200: "#E6E1D8",
  300: "#D3CCBF",
  400: "#A59D8F",
  500: "#787167",
  600: "#58534B",
  700: "#423F39",
  800: "#2A2E2B",
  900: "#18231F",
  950: "#0E1512",
};

const warn = {
  50: "#FFFBEB",
  100: "#FEF3C7",
  200: "#FDE68A",
  300: "#FCD34D",
  400: "#FBBF24",
  500: "#F59E0B",
  600: "#D97706",
  700: "#B45309",
  800: "#92400E",
  900: "#78350F",
  950: "#451A03",
};

const sansStack = ["var(--font-sans)", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"];

/** @type {import('tailwindcss').Config} */
const preset = {
  theme: {
    extend: {
      colors: {
        brand: {
          ...brand,
          DEFAULT: brand[600],
          // semantic aliases kept for existing markup
          primary: neutral[900],
          secondary: neutral[600],
          accent: brand[600],
          "accent-hover": brand[700],
          surface: neutral[50],
          "surface-raised": neutral[100],
          border: neutral[200],
          muted: neutral[500],
          text: neutral[900],
          "text-muted": neutral[600],
        },
        sand,
        warn,
        stone: neutral,
        amber: brand,
        orange: brand,
        verified: "#15803d",
        "verified-bg": "#f0fdf4",
        "verified-border": "#bbf7d0",
      },
      fontFamily: {
        sans: sansStack,
        // One family across the product; old font-serif headings render in the brand sans.
        serif: sansStack,
        display: sansStack,
      },
      // Type scale. Nothing on the site goes below 12px; body copy is 14–16px.
      fontSize: {
        "2xs": ["0.75rem", { lineHeight: "1rem" }], // 12px — badges, fine print only
        xs: ["0.8125rem", { lineHeight: "1.25rem" }], // 13px — meta, captions
        sm: ["0.875rem", { lineHeight: "1.375rem" }], // 14px — UI text
        base: ["1rem", { lineHeight: "1.625rem" }], // 16px — body
        lg: ["1.125rem", { lineHeight: "1.75rem" }],
        xl: ["1.25rem", { lineHeight: "1.875rem" }],
        "2xl": ["1.5rem", { lineHeight: "2rem", letterSpacing: "-0.01em" }],
        "3xl": ["1.875rem", { lineHeight: "2.375rem", letterSpacing: "-0.015em" }],
        "4xl": ["2.25rem", { lineHeight: "2.75rem", letterSpacing: "-0.02em" }],
        "5xl": ["3rem", { lineHeight: "3.375rem", letterSpacing: "-0.025em" }],
        "6xl": ["3.75rem", { lineHeight: "4rem", letterSpacing: "-0.03em" }],
      },
      spacing: { 18: "4.5rem", 88: "22rem", 112: "28rem", 128: "32rem" },
      maxWidth: { "8xl": "88rem", "9xl": "96rem" },
      borderRadius: { "4xl": "2rem", "5xl": "2.5rem" },
      transitionTimingFunction: { "out-soft": "cubic-bezier(0.22, 1, 0.36, 1)" },
      keyframes: {
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        "float-y": { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-8px)" } },
      },
      animation: {
        marquee: "marquee 40s linear infinite",
        "float-y": "float-y 6s ease-in-out infinite",
      },
      boxShadow: {
        soft: "0 10px 30px -12px rgb(24 35 31 / 0.18)",
        lift: "0 18px 40px -16px rgb(31 77 63 / 0.35)",
        card: "0 1px 2px 0 rgb(24 35 31 / 0.06), 0 1px 3px 0 rgb(24 35 31 / 0.04)",
        "card-hover": "0 4px 12px -2px rgb(24 35 31 / 0.10)",
        product: "0 1px 3px 0 rgb(24 35 31 / 0.08)",
        "product-hover": "0 8px 20px -4px rgb(24 35 31 / 0.14)",
      },
      aspectRatio: { "4/3": "4 / 3", "3/2": "3 / 2", product: "3 / 2" },
    },
  },
};

export default preset;
export { brand, sand, neutral, warn };
