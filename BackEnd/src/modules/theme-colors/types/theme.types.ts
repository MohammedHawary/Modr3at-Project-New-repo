export interface ColorMode {
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  border: string;
  militaryOlive: string;
  militaryKhaki: string;
  militaryGold: string;
  militaryDark: string;
  militarySurface: string;
}

export interface ThemeColors {
  light: ColorMode;
  dark: ColorMode;
}

export interface DesignTokens {
  fontSizeBase: number;
  fontSizeHeading: number;
  fontSizeSmall: number;
  fontWeightBody: number;
  fontWeightHeading: number;
  borderRadius: number;
  buttonRadius: number;
  cardRadius: number;
  hoverOpacity: number;
  hoverScale: number;
  shadowIntensity: number;
  letterSpacing: number;
  lineHeight: number;
}

export interface GlobalThemePayload {
  colors?: Partial<ThemeColors>;
  designTokens?: Partial<DesignTokens>;
}

export interface PersonalThemePayload {
  colors: ThemeColors | null;
  designTokens: DesignTokens | null;
}

export const DEFAULT_LIGHT_MODE: ColorMode = {
  background: "#ffffff",
  foreground: "#1a1a2e",
  card: "#f8f9fa",
  cardForeground: "#1a1a2e",
  primary: "#4a7c3f",
  primaryForeground: "#ffffff",
  secondary: "#f0f4f0",
  secondaryForeground: "#1a1a2e",
  muted: "#f0f0f0",
  mutedForeground: "#6b7280",
  accent: "#d4a520",
  accentForeground: "#1a1a2e",
  border: "#e5e7eb",
  militaryOlive: "#4a7c3f",
  militaryKhaki: "#bdb76b",
  militaryGold: "#d4a520",
  militaryDark: "#2d5016",
  militarySurface: "#f5f7f0",
};

export const DEFAULT_DARK_MODE: ColorMode = {
  background: "#0f172a",
  foreground: "#e2e8f0",
  card: "#1e293b",
  cardForeground: "#e2e8f0",
  primary: "#4a7c3f",
  primaryForeground: "#ffffff",
  secondary: "#1e293b",
  secondaryForeground: "#e2e8f0",
  muted: "#1e293b",
  mutedForeground: "#94a3b8",
  accent: "#d4a520",
  accentForeground: "#ffffff",
  border: "#334155",
  militaryOlive: "#4a7c3f",
  militaryKhaki: "#bdb76b",
  militaryGold: "#d4a520",
  militaryDark: "#2d5016",
  militarySurface: "#1a2e1a",
};

export const DEFAULT_THEME_COLORS: ThemeColors = {
  light: DEFAULT_LIGHT_MODE,
  dark: DEFAULT_DARK_MODE,
};

export const DEFAULT_DESIGN_TOKENS: DesignTokens = {
  fontSizeBase: 16,
  fontSizeHeading: 28,
  fontSizeSmall: 14,
  fontWeightBody: 400,
  fontWeightHeading: 700,
  borderRadius: 8,
  buttonRadius: 6,
  cardRadius: 12,
  hoverOpacity: 0.9,
  hoverScale: 1.02,
  shadowIntensity: 0.5,
  letterSpacing: 0,
  lineHeight: 1.5,
};

export const DEFAULT_GLOBAL_THEME: Record<string, unknown> = {
  light: DEFAULT_LIGHT_MODE as unknown as Record<string, unknown>,
  dark: DEFAULT_DARK_MODE as unknown as Record<string, unknown>,
  designTokens: DEFAULT_DESIGN_TOKENS as unknown as Record<string, unknown>,
};

const EMERALD_LIGHT: ColorMode = {
  background: "#f5fbf7",
  foreground: "#0f1a0f",
  card: "#ecf6f0",
  cardForeground: "#0f1a0f",
  primary: "#10b981",
  primaryForeground: "#ffffff",
  secondary: "#d4f0e0",
  secondaryForeground: "#0f1a0f",
  muted: "#e8f5ee",
  mutedForeground: "#5a8a6a",
  accent: "#34d399",
  accentForeground: "#0f1a0f",
  border: "#c5e5d4",
  militaryOlive: "#588c6c",
  militaryKhaki: "#aec9b4",
  militaryGold: "#10b981",
  militaryDark: "#1a3a2a",
  militarySurface: "#f0faf4",
};

const EMERALD_DARK: ColorMode = {
  background: "#06180f",
  foreground: "#d4e8d4",
  card: "#0f261a",
  cardForeground: "#d4e8d4",
  primary: "#34d399",
  primaryForeground: "#06180f",
  secondary: "#1a3f2a",
  secondaryForeground: "#c5e0d0",
  muted: "#0f2218",
  mutedForeground: "#588a6a",
  accent: "#6ee7b7",
  accentForeground: "#06180f",
  border: "#1f4030",
  militaryOlive: "#1a3f2a",
  militaryKhaki: "#4a7a5a",
  militaryGold: "#34d399",
  militaryDark: "#040e08",
  militarySurface: "#0a1e12",
};

const ROYAL_GOLD_LIGHT: ColorMode = {
  background: "#fdfbf5",
  foreground: "#1a1a0f",
  card: "#fefcf5",
  cardForeground: "#1a1a0f",
  primary: "#b8860b",
  primaryForeground: "#ffffff",
  secondary: "#f5f0e0",
  secondaryForeground: "#1a1a0f",
  muted: "#f5f0e5",
  mutedForeground: "#8a7a5a",
  accent: "#d4a520",
  accentForeground: "#1a1a0f",
  border: "#e8e0ce",
  militaryOlive: "#8a7a3a",
  militaryKhaki: "#c9b88a",
  militaryGold: "#d4a520",
  militaryDark: "#3a2e1a",
  militarySurface: "#faf8f0",
};

const ROYAL_GOLD_DARK: ColorMode = {
  background: "#1a1508",
  foreground: "#e8dcc8",
  card: "#2a2210",
  cardForeground: "#e8dcc8",
  primary: "#d4a520",
  primaryForeground: "#1a1508",
  secondary: "#3a3020",
  secondaryForeground: "#d4c8b0",
  muted: "#221c0e",
  mutedForeground: "#8a7a50",
  accent: "#e8c040",
  accentForeground: "#1a1508",
  border: "#4a3e28",
  militaryOlive: "#3a3020",
  militaryKhaki: "#7a6a42",
  militaryGold: "#d4a520",
  militaryDark: "#0f0c04",
  militarySurface: "#1e180c",
};

export const THEME_TEMPLATES: Record<string, GlobalThemePayload> = {
  classic: {
    colors: { light: DEFAULT_LIGHT_MODE, dark: DEFAULT_DARK_MODE },
    designTokens: DEFAULT_DESIGN_TOKENS,
  },
  emerald: {
    colors: { light: EMERALD_LIGHT, dark: EMERALD_DARK },
    designTokens: DEFAULT_DESIGN_TOKENS,
  },
  royal_gold: {
    colors: { light: ROYAL_GOLD_LIGHT, dark: ROYAL_GOLD_DARK },
    designTokens: DEFAULT_DESIGN_TOKENS,
  },
};

