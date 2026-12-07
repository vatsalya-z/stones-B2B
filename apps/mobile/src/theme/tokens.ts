/** Same palette as the website (packages/ui/tailwind-preset.mjs). */
export const COLORS = {
  primary: "#1F6B55", // brand-600
  secondary: "#2B8063", // brand-500
  accent: "#C99A5B", // sand-500
  deepGreen: "#1F4D3F", // brand-800 (logo tile)
  background: "#FAF8F4", // stone-50
  surface: "#FFFFFF", // Surface White
  stoneBeige: "#F4EADB", // sand-100 (limestone)
  textPrimary: "#18231F", // ink
  textSecondary: "#58534B", // stone-600
  border: "#E6E1D8", // stone-200
  borderStrong: "#D3CCBF",
  success: "#16A34A",
  successSoft: "#EAF7EE",
  info: "#0EA5E9",
  infoSoft: "#E8F6FD",
  warning: "#F59E0B",
  warningSoft: "#FEF5E4",
  error: "#EF4444",
  errorSoft: "#FDECEC",
  overlay: "rgba(31, 77, 63, 0.56)",
  white: "#FFFFFF",
  // Tints from the shared StonesDekho palette (packages/ui/tailwind-preset.mjs)
  deepGreenElevated: "#1D5B49",
  deepGreenBorder: "#2B6656",
  primarySoft: "#EEF6F2",
  primaryBorder: "#AFD4C4",
  accentSoft: "#FBF6EE",
  accentBorder: "#E9D5B6",
  ivoryElevated: "#FCFBF7",
  textOnDarkMuted: "#D6EAE1",
} as const;

export const SPACING = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const RADII = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;

export const TOUCH_TARGET_MIN = 44;
export const BUTTON_HEIGHT = 48;

export const SHADOWS = {
  subtle: {
    shadowColor: "#18231F",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  card: {
    shadowColor: "#18231F",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  elevated: {
    shadowColor: "#1F4D3F",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.09,
    shadowRadius: 16,
    elevation: 5,
  },
  command: {
    shadowColor: "#1F4D3F",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 22,
    elevation: 8,
  },
} as const;
