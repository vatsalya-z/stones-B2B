import stonesdekhoPreset from "../../packages/ui/tailwind-preset.mjs";

/**
 * Colours, fonts and shadows come from the shared StonesDekho preset
 * (packages/ui/tailwind-preset.mjs). Keep brand values there, not here.
 * @type {import('tailwindcss').Config}
 */
const config = {
  presets: [stonesdekhoPreset],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./features/**/*.{ts,tsx}",
    "../../packages/ui/src/**/*.{ts,tsx}",
  ],
  plugins: [],
};

export default config;
