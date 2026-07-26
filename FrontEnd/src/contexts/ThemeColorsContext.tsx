import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  deepMergeTheme,
  themeService,
  loadPersonalFromStorage,
  type ColorMode,
  type DesignTokens,
  type ThemeColors,
  type UpdateGlobalThemePayload,
} from "@/services/themeService";

export type { ColorMode, DesignTokens, ThemeColors };

export const defaultDesignTokens: DesignTokens = {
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

export const defaultColors: ThemeColors = {
  light: {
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
  },
  dark: {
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
  },
};

export interface ThemeTemplate {
  id: string;
  name: string;
  light: ThemeColors["light"];
  dark: ThemeColors["dark"];
}

export const themeTemplates: ThemeTemplate[] = [
  { id: "classic", name: "كلاسيكي أخضر ذهبي", light: defaultColors.light, dark: defaultColors.dark },
  {
    id: "blue", name: "أزرق داكن هادئ",
    light: { background: "#f8fbff", foreground: "#1a2a3a", card: "#ffffff", cardForeground: "#1a2a3a", primary: "#3399cc", primaryForeground: "#ffffff", secondary: "#eef4f8", secondaryForeground: "#2a3a4a", muted: "#f0f5f8", mutedForeground: "#5a7a8a", accent: "#e0eef5", accentForeground: "#1a2a3a", border: "#d0e0ea", militaryOlive: "#c0d8e8", militaryKhaki: "#88aabb", militaryGold: "#3399cc", militaryDark: "#f0f5f8", militarySurface: "#f8fbff" },
    dark: { background: "#0e1a28", foreground: "#e8e0d0", card: "#152535", cardForeground: "#e8e0d0", primary: "#4db8e8", primaryForeground: "#0e1a28", secondary: "#1e3548", secondaryForeground: "#d0d8e0", muted: "#182838", mutedForeground: "#6888a0", accent: "#285a7a", accentForeground: "#e8f0f8", border: "#1e3040", militaryOlive: "#1e3548", militaryKhaki: "#5a7a90", militaryGold: "#4db8e8", militaryDark: "#0a1420", militarySurface: "#122030" },
  },
  {
    id: "purple", name: "بنفسجي أنيق",
    light: { background: "#fbf8ff", foreground: "#2a1a3a", card: "#ffffff", cardForeground: "#2a1a3a", primary: "#cc44aa", primaryForeground: "#ffffff", secondary: "#f5eef8", secondaryForeground: "#3a2a4a", muted: "#f5f0f8", mutedForeground: "#7a5a8a", accent: "#f0e0f5", accentForeground: "#2a1a3a", border: "#e8d0ea", militaryOlive: "#d8c0e0", militaryKhaki: "#a088b0", militaryGold: "#cc44aa", militaryDark: "#f5f0f8", militarySurface: "#fbf8ff" },
    dark: { background: "#1a0e28", foreground: "#e8e0f0", card: "#251838", cardForeground: "#e8e0f0", primary: "#dd55bb", primaryForeground: "#1a0e28", secondary: "#2e1e42", secondaryForeground: "#d8d0e0", muted: "#221838", mutedForeground: "#8868a0", accent: "#5a2878", accentForeground: "#f0e8f8", border: "#2e1838", militaryOlive: "#2e1e42", militaryKhaki: "#7a5890", militaryGold: "#dd55bb", militaryDark: "#120a20", militarySurface: "#1e1230" },
  },
  {
    id: "warm", name: "بني دافئ",
    light: { background: "#fef9f5", foreground: "#3a2a1a", card: "#ffffff", cardForeground: "#3a2a1a", primary: "#cc7a30", primaryForeground: "#ffffff", secondary: "#f8f0e8", secondaryForeground: "#4a3a2a", muted: "#f8f2ea", mutedForeground: "#8a6a4a", accent: "#f0e0d0", accentForeground: "#3a2a1a", border: "#e8d8c8", militaryOlive: "#e0d0c0", militaryKhaki: "#b09878", militaryGold: "#cc7a30", militaryDark: "#f8f2ea", militarySurface: "#fef9f5" },
    dark: { background: "#1e140e", foreground: "#f0e0c8", card: "#2a1e15", cardForeground: "#f0e0c8", primary: "#e08830", primaryForeground: "#1e140e", secondary: "#3a2a1e", secondaryForeground: "#e0d0b8", muted: "#2a1e15", mutedForeground: "#9a7a5a", accent: "#6a4a28", accentForeground: "#f8f0e0", border: "#3a2818", militaryOlive: "#3a2a1e", militaryKhaki: "#8a6a40", militaryGold: "#e08830", militaryDark: "#140e08", militarySurface: "#221815" },
  },
  {
    id: "gray", name: "رمادي كلاسيكي",
    light: { background: "#fafafa", foreground: "#262626", card: "#ffffff", cardForeground: "#262626", primary: "#d4a520", primaryForeground: "#ffffff", secondary: "#f2f2f2", secondaryForeground: "#333333", muted: "#f5f5f5", mutedForeground: "#737373", accent: "#ededed", accentForeground: "#262626", border: "#e6e6e6", militaryOlive: "#e0e0e0", militaryKhaki: "#b3b3b3", militaryGold: "#d4a520", militaryDark: "#f5f5f5", militarySurface: "#fafafa" },
    dark: { background: "#1a1a1a", foreground: "#f2f2f2", card: "#262626", cardForeground: "#f2f2f2", primary: "#d4a520", primaryForeground: "#1a1a1a", secondary: "#333333", secondaryForeground: "#e6e6e6", muted: "#2e2e2e", mutedForeground: "#8c8c8c", accent: "#595959", accentForeground: "#f2f2f2", border: "#333333", militaryOlive: "#333333", militaryKhaki: "#737373", militaryGold: "#d4a520", militaryDark: "#141414", militarySurface: "#202020" },
  },
  {
    id: "royal_gold", name: "ذهبي ملكي",
    light: { background: "#fdfbf7", foreground: "#2c1810", card: "#ffffff", cardForeground: "#2c1810", primary: "#d4af37", primaryForeground: "#ffffff", secondary: "#f9f6f0", secondaryForeground: "#5d4a35", muted: "#f5f0e8", mutedForeground: "#8b7355", accent: "#f0e6d0", accentForeground: "#2c1810", border: "#e8dcc8", militaryOlive: "#d4af37", militaryKhaki: "#b8860b", militaryGold: "#ffd700", militaryDark: "#2c1810", militarySurface: "#fdfbf7" },
    dark: { background: "#1a0f0a", foreground: "#f5f0e8", card: "#2c1810", cardForeground: "#f5f0e8", primary: "#ffd700", primaryForeground: "#1a0f0a", secondary: "#3d2518", secondaryForeground: "#e8dcc8", muted: "#2c1810", mutedForeground: "#b8860b", accent: "#5d4a35", accentForeground: "#f9f6f0", border: "#5d4a35", militaryOlive: "#d4af37", militaryKhaki: "#b8860b", militaryGold: "#ffd700", militaryDark: "#0d0805", militarySurface: "#24140c" },
  },
  {
    id: "emerald", name: "زمردي أنيق",
    light: { background: "#f0f9f4", foreground: "#0f5132", card: "#ffffff", cardForeground: "#0f5132", primary: "#059669", primaryForeground: "#ffffff", secondary: "#dcfce7", secondaryForeground: "#166534", muted: "#ecfdf5", mutedForeground: "#6b7280", accent: "#d1fae5", accentForeground: "#0f5132", border: "#a7f3d0", militaryOlive: "#10b981", militaryKhaki: "#34d399", militaryGold: "#059669", militaryDark: "#064e3b", militarySurface: "#f0f9f4" },
    dark: { background: "#064e3b", foreground: "#ecfdf5", card: "#065f46", cardForeground: "#ecfdf5", primary: "#10b981", primaryForeground: "#064e3b", secondary: "#0f5132", secondaryForeground: "#d1fae5", muted: "#065f46", mutedForeground: "#a7f3d0", accent: "#166534", accentForeground: "#ecfdf5", border: "#166534", militaryOlive: "#10b981", militaryKhaki: "#34d399", militaryGold: "#059669", militaryDark: "#022c22", militarySurface: "#0f5132" },
  },
  {
    id: "ruby", name: "ياقوتي درامي",
    light: { background: "#fef7f7", foreground: "#7f1d1d", card: "#ffffff", cardForeground: "#7f1d1d", primary: "#dc2626", primaryForeground: "#ffffff", secondary: "#fef2f2", secondaryForeground: "#991b1b", muted: "#fef2f2", mutedForeground: "#b91c1c", accent: "#fee2e2", accentForeground: "#7f1d1d", border: "#fecaca", militaryOlive: "#ef4444", militaryKhaki: "#f87171", militaryGold: "#dc2626", militaryDark: "#450a0a", militarySurface: "#fef7f7" },
    dark: { background: "#450a0a", foreground: "#fef2f2", card: "#5c0a0a", cardForeground: "#fef2f2", primary: "#ef4444", primaryForeground: "#450a0a", secondary: "#7f1d1d", secondaryForeground: "#fecaca", muted: "#5c0a0a", mutedForeground: "#fca5a5", accent: "#991b1b", accentForeground: "#fef2f2", border: "#991b1b", militaryOlive: "#ef4444", militaryKhaki: "#f87171", militaryGold: "#dc2626", militaryDark: "#2c0505", militarySurface: "#7f1d1d" },
  },
  {
    id: "midnight", name: "أزرق منتصف الليل",
    light: { background: "#f8fafc", foreground: "#1e293b", card: "#ffffff", cardForeground: "#1e293b", primary: "#334155", primaryForeground: "#ffffff", secondary: "#f1f5f9", secondaryForeground: "#475569", muted: "#f8fafc", mutedForeground: "#64748b", accent: "#e2e8f0", accentForeground: "#1e293b", border: "#cbd5e1", militaryOlive: "#475569", militaryKhaki: "#64748b", militaryGold: "#334155", militaryDark: "#0f172a", militarySurface: "#f8fafc" },
    dark: { background: "#0f172a", foreground: "#f8fafc", card: "#1e293b", cardForeground: "#f8fafc", primary: "#64748b", primaryForeground: "#0f172a", secondary: "#334155", secondaryForeground: "#e2e8f0", muted: "#1e293b", mutedForeground: "#94a3b8", accent: "#475569", accentForeground: "#f1f5f9", border: "#475569", militaryOlive: "#475569", militaryKhaki: "#64748b", militaryGold: "#334155", militaryDark: "#020617", militarySurface: "#1e293b" },
  },
  {
    id: "rose_gold", name: "وردي ذهبي",
    light: { background: "#fdf7f7", foreground: "#831843", card: "#ffffff", cardForeground: "#831843", primary: "#ec4899", primaryForeground: "#ffffff", secondary: "#fce7f3", secondaryForeground: "#be185d", muted: "#fdf2f8", mutedForeground: "#db2777", accent: "#fce7f3", accentForeground: "#831843", border: "#fbcfe8", militaryOlive: "#f472b6", militaryKhaki: "#fb7185", militaryGold: "#f59e0b", militaryDark: "#500724", militarySurface: "#fdf7f7" },
    dark: { background: "#500724", foreground: "#fce7f3", card: "#831843", cardForeground: "#fce7f3", primary: "#f472b6", primaryForeground: "#500724", secondary: "#be185d", secondaryForeground: "#fbcfe8", muted: "#831843", mutedForeground: "#fb7185", accent: "#db2777", accentForeground: "#fdf2f8", border: "#be185d", militaryOlive: "#f472b6", militaryKhaki: "#fb7185", militaryGold: "#f59e0b", militaryDark: "#2d0415", militarySurface: "#831843" },
  },
  {
    id: "obsidian", name: "أسود بركاني",
    light: { background: "#fafafa", foreground: "#111827", card: "#ffffff", cardForeground: "#111827", primary: "#374151", primaryForeground: "#ffffff", secondary: "#f9fafb", secondaryForeground: "#6b7280", muted: "#f3f4f6", mutedForeground: "#9ca3af", accent: "#e5e7eb", accentForeground: "#111827", border: "#d1d5db", militaryOlive: "#6b7280", militaryKhaki: "#9ca3af", militaryGold: "#374151", militaryDark: "#111827", militarySurface: "#fafafa" },
    dark: { background: "#111827", foreground: "#f9fafb", card: "#1f2937", cardForeground: "#f9fafb", primary: "#9ca3af", primaryForeground: "#111827", secondary: "#374151", secondaryForeground: "#e5e7eb", muted: "#1f2937", mutedForeground: "#d1d5db", accent: "#6b7280", accentForeground: "#f3f4f6", border: "#6b7280", militaryOlive: "#6b7280", militaryKhaki: "#9ca3af", militaryGold: "#374151", militaryDark: "#000000", militarySurface: "#1f2937" },
  },
  {
    id: "ocean_teal", name: "أزرق بحري",
    light: { background: "#f0fdfa", foreground: "#0f766e", card: "#ffffff", cardForeground: "#0f766e", primary: "#0d9488", primaryForeground: "#ffffff", secondary: "#ccfbf1", secondaryForeground: "#115e59", muted: "#ecfdf5", mutedForeground: "#5f6c7b", accent: "#99f6e4", accentForeground: "#0f766e", border: "#5eead4", militaryOlive: "#14b8a6", militaryKhaki: "#2dd4bf", militaryGold: "#0d9488", militaryDark: "#042f2e", militarySurface: "#f0fdfa" },
    dark: { background: "#042f2e", foreground: "#ecfdf5", card: "#134e4a", cardForeground: "#ecfdf5", primary: "#14b8a6", primaryForeground: "#042f2e", secondary: "#0f766e", secondaryForeground: "#99f6e4", muted: "#134e4a", mutedForeground: "#5eead4", accent: "#115e59", accentForeground: "#ccfbf1", border: "#115e59", militaryOlive: "#14b8a6", militaryKhaki: "#2dd4bf", militaryGold: "#0d9488", militaryDark: "#021b19", militarySurface: "#0f766e" },
  },
];

function hexToRgbComponents(hex: string) {
  const normalized = hex.replace("#", "");
  if (normalized.length !== 6) {
    return null;
  }
  return {
    r: parseInt(normalized.slice(0, 2), 16) / 255,
    g: parseInt(normalized.slice(2, 4), 16) / 255,
    b: parseInt(normalized.slice(4, 6), 16) / 255,
  };
}

export function hexToHsl(hex: string): string {
  const rgb = hexToRgbComponents(hex);
  if (!rgb) {
    return "0 0% 0%";
  }

  const { r, g, b } = rgb;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

export function hslToHex(hslStr: string): string {
  const parts = hslStr.replace(/%/g, "").split(/\s+/).map(Number);
  const h = parts[0] / 360;
  const s = parts[1] / 100;
  const l = parts[2] / 100;
  let r: number;
  let g: number;
  let b: number;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  const toHex = (x: number) => Math.round(x * 255).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

interface ThemeColorsContextType {
  colors: ThemeColors;
  designTokens: DesignTokens;
  effectiveColors: ThemeColors;
  effectiveDesignTokens: DesignTokens;
  personalColors: ThemeColors | null;
  personalDesignTokens: DesignTokens | null;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  updateColors: (mode: "light" | "dark", key: string, hex: string) => Promise<void>;
  updateDesignToken: (key: keyof DesignTokens, value: number) => Promise<void>;
  resetColors: () => Promise<void>;
  resetMode: (mode: "light" | "dark") => Promise<void>;
  resetDesignTokens: () => Promise<void>;
  applyTemplate: (templateId: string) => Promise<void>;
  updatePersonalColor: (mode: "light" | "dark", key: string, hex: string) => Promise<void>;
  updatePersonalDesignToken: (key: keyof DesignTokens, value: number) => Promise<void>;
  resetPersonalColors: () => Promise<void>;
  resetPersonalDesignTokens: () => Promise<void>;
  applyPersonalTemplate: (templateId: string) => Promise<void>;
  refreshTheme: () => Promise<void>;
}

const ThemeColorsContext = createContext<ThemeColorsContextType | null>(null);

function applyColors(colors: ThemeColors) {
  const varMap: Record<keyof ColorMode, string> = {
    background: "--background",
    foreground: "--foreground",
    card: "--card",
    cardForeground: "--card-foreground",
    primary: "--primary",
    primaryForeground: "--primary-foreground",
    secondary: "--secondary",
    secondaryForeground: "--secondary-foreground",
    muted: "--muted",
    mutedForeground: "--muted-foreground",
    accent: "--accent",
    accentForeground: "--accent-foreground",
    border: "--border",
    militaryOlive: "--military-olive",
    militaryKhaki: "--military-khaki",
    militaryGold: "--military-gold",
    militaryDark: "--military-dark",
    militarySurface: "--military-surface",
  };

  const oldEl = document.getElementById("custom-theme-colors");
  if (oldEl) oldEl.remove();

  const styleEl = document.createElement("style");
  styleEl.id = "custom-theme-colors";

  const buildCss = (selector: string, palette: ColorMode) => {
    let css = `${selector} {\n`;
    for (const [key, cssVar] of Object.entries(varMap)) {
      const hex = palette[key as keyof ColorMode];
      const hsl = hexToHsl(hex);
      css += `  ${cssVar}: ${hsl};\n`;
      if (key === "border") css += `  --input: ${hsl};\n  --sidebar-border: ${hsl};\n`;
      if (key === "primary") css += `  --ring: ${hsl};\n  --sidebar-primary: ${hsl};\n  --sidebar-ring: ${hsl};\n`;
      if (key === "card") css += `  --popover: ${hsl};\n`;
      if (key === "cardForeground") css += `  --popover-foreground: ${hsl};\n`;
      if (key === "background") css += `  --sidebar-background: ${hsl};\n`;
      if (key === "foreground") css += `  --sidebar-foreground: ${hsl};\n`;
      if (key === "primaryForeground") css += `  --sidebar-primary-foreground: ${hsl};\n`;
      if (key === "accent") css += `  --sidebar-accent: ${hsl};\n`;
      if (key === "accentForeground") css += `  --sidebar-accent-foreground: ${hsl};\n`;
    }
    css += "}\n";
    return css;
  };

  styleEl.textContent = [
    buildCss(":root, [data-theme=\"light\"]", colors.light),
    buildCss(".dark, [data-theme=\"dark\"]", colors.dark),
  ].join("\n");
  document.head.appendChild(styleEl);
}

function applyDesignTokens(tokens: DesignTokens) {
  const oldEl = document.getElementById("custom-design-tokens");
  if (oldEl) oldEl.remove();

  const styleEl = document.createElement("style");
  styleEl.id = "custom-design-tokens";
  styleEl.textContent = `
:root {
  --font-size-base: ${tokens.fontSizeBase}px;
  --font-size-heading: ${tokens.fontSizeHeading}px;
  --font-size-small: ${tokens.fontSizeSmall}px;
  --font-weight-body: ${tokens.fontWeightBody};
  --font-weight-heading: ${tokens.fontWeightHeading};
  --radius: ${tokens.borderRadius}px;
  --radius-button: ${tokens.buttonRadius}px;
  --radius-card: ${tokens.cardRadius}px;
  --hover-opacity: ${tokens.hoverOpacity};
  --hover-scale: ${tokens.hoverScale};
  --shadow-intensity: ${tokens.shadowIntensity};
  --letter-spacing: ${tokens.letterSpacing / 100}em;
  --line-height: ${tokens.lineHeight};
  --dt-font-size-base: ${tokens.fontSizeBase}px;
  --dt-font-size-heading: ${tokens.fontSizeHeading}px;
  --dt-font-size-small: ${tokens.fontSizeSmall}px;
  --dt-font-weight-body: ${tokens.fontWeightBody};
  --dt-font-weight-heading: ${tokens.fontWeightHeading};
  --dt-button-radius: ${tokens.buttonRadius}px;
  --dt-card-radius: ${tokens.cardRadius}px;
  --dt-hover-opacity: ${tokens.hoverOpacity};
  --dt-hover-scale: ${tokens.hoverScale};
  --dt-shadow-intensity: ${tokens.shadowIntensity};
  --dt-letter-spacing: ${tokens.letterSpacing / 100}em;
  --dt-line-height: ${tokens.lineHeight};
}
body {
  font-size: ${tokens.fontSizeBase}px;
  font-weight: ${tokens.fontWeightBody};
  letter-spacing: ${tokens.letterSpacing / 100}em;
  line-height: ${tokens.lineHeight};
}
h1, h2, h3, h4, h5, h6 {
  font-weight: ${tokens.fontWeightHeading};
}
h1 { font-size: ${tokens.fontSizeHeading * 1.5}px; }
h2 { font-size: ${tokens.fontSizeHeading * 1.2}px; }
h3 { font-size: ${tokens.fontSizeHeading}px; }
h4 { font-size: ${tokens.fontSizeHeading * 0.85}px; }
.text-sm, .text-xs, caption, small { font-size: ${tokens.fontSizeSmall}px; }
button, [role="button"], .btn {
  border-radius: ${tokens.buttonRadius}px !important;
  transition: all 0.2s ease;
}
button:hover, [role="button"]:hover, .btn:hover {
  opacity: ${tokens.hoverOpacity};
  transform: scale(${tokens.hoverScale});
}
.rounded-xl, .rounded-lg, [class*="rounded-"] {
  border-radius: ${tokens.cardRadius}px;
}
`;
  document.head.appendChild(styleEl);
}

export const ThemeColorsProvider = ({ children }: { children: ReactNode }) => {
  const { currentUserId, userRole } = useAuth();
  const [colors, setColors] = useState<ThemeColors>(defaultColors);
  const [designTokens, setDesignTokens] = useState<DesignTokens>(defaultDesignTokens);
  const [personalColors, setPersonalColors] = useState<ThemeColors | null>(null);
  const [personalDesignTokens, setPersonalDesignTokens] = useState<DesignTokens | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const effectiveColors = useMemo(
    () => deepMergeTheme(colors, personalColors ?? undefined),
    [colors, personalColors],
  );
  const effectiveDesignTokens = useMemo(
    () => deepMergeTheme(designTokens, personalDesignTokens ?? undefined),
    [designTokens, personalDesignTokens],
  );

  useEffect(() => {
    applyColors(effectiveColors);
  }, [effectiveColors]);

  useEffect(() => {
    applyDesignTokens(effectiveDesignTokens);
  }, [effectiveDesignTokens]);

  const refreshTheme = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Load global theme
      const globalTheme = await themeService.getGlobalTheme();
      setColors(deepMergeTheme(defaultColors, globalTheme.colors));
      setDesignTokens(deepMergeTheme(defaultDesignTokens, globalTheme.designTokens));

      // Load personal theme - check localStorage first, then DB
      const localPersonal = loadPersonalFromStorage(currentUserId);
      if (localPersonal.colors || localPersonal.designTokens) {
        // Use localStorage data immediately
        setPersonalColors(localPersonal.colors);
        setPersonalDesignTokens(localPersonal.designTokens);
      } else if (currentUserId) {
        // No local data, fetch from DB and save to localStorage
        try {
          const personalTheme = await themeService.getPersonalTheme();
          if (personalTheme.colors) {
            localStorage.setItem(`personal_theme_colors:${currentUserId}`, JSON.stringify(personalTheme.colors));
          }
          if (personalTheme.designTokens) {
            localStorage.setItem(`personal_theme_tokens:${currentUserId}`, JSON.stringify(personalTheme.designTokens));
          }
          setPersonalColors(personalTheme.colors);
          setPersonalDesignTokens(personalTheme.designTokens);
        } catch (personalError) {
          // Personal theme fetch failed, continue with null
          setPersonalColors(null);
          setPersonalDesignTokens(null);
        }
      } else {
        setPersonalColors(null);
        setPersonalDesignTokens(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "فشل تحميل إعدادات المظهر");
      setColors(defaultColors);
      setDesignTokens(defaultDesignTokens);
      setPersonalColors(null);
      setPersonalDesignTokens(null);
    } finally {
      setIsLoading(false);
    }
  }, [currentUserId]);

  const runSave = useCallback(async (saveFn: () => Promise<void>) => {
    setIsSaving(true);
    setError(null);
    try {
      await saveFn();
    } catch (err) {
      setError(err instanceof Error ? err.message : "فشل حفظ التغيييرات");
      throw err;
    } finally {
      setIsSaving(false);
    }
  }, []);

  const updateColors = useCallback(async (mode: "light" | "dark", key: string, hex: string) => {
    const previous = colors;
    const next = {
      ...colors,
      [mode]: {
        ...colors[mode],
        [key]: hex,
      },
    } as ThemeColors;

    setColors(next);
    await runSave(async () => {
      await themeService.updateGlobalTheme({
        colors: {
          [mode]: {
            [key]: hex,
          },
        },
      } as UpdateGlobalThemePayload);
    }).catch(() => {
      setColors(previous);
    });
  }, [colors, runSave]);

  const updateDesignToken = useCallback(async (key: keyof DesignTokens, value: number) => {
    const previous = designTokens;
    const next = {
      ...designTokens,
      [key]: value,
    };

    setDesignTokens(next);
    await runSave(async () => {
      await themeService.updateGlobalTheme({
        designTokens: {
          [key]: value,
        },
      } as UpdateGlobalThemePayload);
    }).catch(() => {
      setDesignTokens(previous);
    });
  }, [designTokens, runSave]);

  const resetColors = useCallback(async () => {
    const previousColors = colors;
    const previousTokens = designTokens;
    setColors(defaultColors);
    setDesignTokens(defaultDesignTokens);

    await runSave(async () => {
      await themeService.resetGlobalTheme();
      await refreshTheme();
    }).catch(() => {
      setColors(previousColors);
      setDesignTokens(previousTokens);
    });
  }, [colors, designTokens, refreshTheme, runSave]);

  const resetMode = useCallback(async (mode: "light" | "dark") => {
    const previous = colors;
    const next = {
      ...colors,
      [mode]: defaultColors[mode],
    };
    setColors(next);

    await runSave(async () => {
      await themeService.updateGlobalTheme({
        colors: {
          [mode]: defaultColors[mode],
        },
      } as UpdateGlobalThemePayload);
    }).catch(() => {
      setColors(previous);
    });
  }, [colors, runSave]);

  const resetDesignTokens = useCallback(async () => {
    const previous = designTokens;
    setDesignTokens(defaultDesignTokens);

    await runSave(async () => {
      await themeService.updateGlobalTheme({
        designTokens: defaultDesignTokens,
      } as UpdateGlobalThemePayload);
    }).catch(() => {
      setDesignTokens(previous);
    });
  }, [designTokens, runSave]);

  const applyTemplate = useCallback(async (templateId: string) => {
    const template = themeTemplates.find((item) => item.id === templateId);
    if (!template) return;

    const previous = colors;
    const next = {
      light: { ...template.light },
      dark: { ...template.dark },
    };
    setColors(next);

    await runSave(async () => {
      await themeService.applyGlobalTemplate(next, designTokens);
    }).catch(() => {
      setColors(previous);
    });
  }, [colors, designTokens, runSave]);

  const updatePersonalColor = useCallback(async (mode: "light" | "dark", key: string, hex: string) => {
    const base = personalColors ?? colors;
    const previous = personalColors;
    const next = {
      ...base,
      [mode]: {
        ...base[mode],
        [key]: hex,
      },
    } as ThemeColors;

    setPersonalColors(next);
    await runSave(async () => {
      await themeService.savePersonalTheme(currentUserId, next, personalDesignTokens);
    }).catch(() => {
      setPersonalColors(previous);
    });
  }, [colors, personalColors, personalDesignTokens, currentUserId, runSave]);

  const updatePersonalDesignToken = useCallback(async (key: keyof DesignTokens, value: number) => {
    const previous = personalDesignTokens;
    const next = {
      ...(personalDesignTokens ?? designTokens),
      [key]: value,
    };

    setPersonalDesignTokens(next);
    await runSave(async () => {
      await themeService.savePersonalTheme(currentUserId, personalColors, next);
    }).catch(() => {
      setPersonalDesignTokens(previous);
    });
  }, [designTokens, personalDesignTokens, personalColors, currentUserId, runSave]);

  const resetPersonalColors = useCallback(async () => {
    const previousColors = personalColors;
    const previousTokens = personalDesignTokens;
    setPersonalColors(null);
    setPersonalDesignTokens(null);

    await runSave(async () => {
      await themeService.resetPersonalTheme(currentUserId);
      if (currentUserId) {
        await themeService.deletePersonalTheme();
      }
    }).catch(() => {
      setPersonalColors(previousColors);
      setPersonalDesignTokens(previousTokens);
    });
  }, [personalColors, personalDesignTokens, currentUserId, runSave]);

  const resetPersonalDesignTokens = useCallback(async () => {
    const previous = personalDesignTokens;
    setPersonalDesignTokens(null);

    await runSave(async () => {
      await themeService.savePersonalTheme(currentUserId, personalColors, null);
      if (currentUserId) {
        await themeService.deletePersonalTokens();
      }
    }).catch(() => {
      setPersonalDesignTokens(previous);
    });
  }, [personalDesignTokens, personalColors, currentUserId, runSave]);

  const applyPersonalTemplate = useCallback(async (templateId: string) => {
    const template = themeTemplates.find((item) => item.id === templateId);
    if (!template) return;

    const previous = personalColors;
    const next = {
      light: { ...template.light },
      dark: { ...template.dark },
    };
    setPersonalColors(next);

    await runSave(async () => {
      await themeService.savePersonalTheme(currentUserId, next, personalDesignTokens);
    }).catch(() => {
      setPersonalColors(previous);
    });
  }, [personalColors, personalDesignTokens, currentUserId, runSave]);

  const value = useMemo<ThemeColorsContextType>(() => ({
    colors,
    designTokens,
    effectiveColors,
    effectiveDesignTokens,
    personalColors,
    personalDesignTokens,
    isLoading,
    isSaving,
    error,
    updateColors,
    updateDesignToken,
    resetColors,
    resetMode,
    resetDesignTokens,
    applyTemplate,
    updatePersonalColor,
    updatePersonalDesignToken,
    resetPersonalColors,
    resetPersonalDesignTokens,
    applyPersonalTemplate,
    refreshTheme,
  }), [
    applyPersonalTemplate,
    applyTemplate,
    colors,
    designTokens,
    effectiveColors,
    effectiveDesignTokens,
    error,
    isLoading,
    isSaving,
    personalColors,
    personalDesignTokens,
    refreshTheme,
    resetColors,
    resetDesignTokens,
    resetMode,
    resetPersonalColors,
    resetPersonalDesignTokens,
    updateColors,
    updateDesignToken,
    updatePersonalColor,
    updatePersonalDesignToken,
  ]);

  return <ThemeColorsContext.Provider value={value}>{children}</ThemeColorsContext.Provider>;
};

export const useThemeColors = () => {
  const ctx = useContext(ThemeColorsContext);
  if (!ctx) {
    throw new Error("useThemeColors must be used within ThemeColorsProvider");
  }
  return ctx;
};
