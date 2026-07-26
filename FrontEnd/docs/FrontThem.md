# Theme & Design Tokens API — Frontend Guide

## Base URL

```
http://<server>:3002/api/v1
```

---

## 1. GET `/theme-colors` — Fetch global theme

Public, no auth needed.

**Response:**

```json
{
  "id": 1,
  "colors": {
    "light": {
      "background": "#ffffff",
      "foreground": "#1a1a2e",
      "card": "#f8f9fa",
      "cardForeground": "#1a1a2e",
      "primary": "#4a7c3f",
      "primaryForeground": "#ffffff",
      "secondary": "#f0f4f0",
      "secondaryForeground": "#1a1a2e",
      "muted": "#f0f0f0",
      "mutedForeground": "#6b7280",
      "accent": "#d4a520",
      "accentForeground": "#1a1a2e",
      "border": "#e5e7eb",
      "militaryOlive": "#4a7c3f",
      "militaryKhaki": "#bdb76b",
      "militaryGold": "#d4a520",
      "militaryDark": "#2d5016",
      "militarySurface": "#f5f7f0"
    },
    "dark": {
      "background": "#0f172a",
      "foreground": "#e2e8f0",
      "card": "#1e293b",
      "cardForeground": "#e2e8f0",
      "primary": "#4a7c3f",
      "primaryForeground": "#ffffff",
      "secondary": "#1e293b",
      "secondaryForeground": "#e2e8f0",
      "muted": "#1e293b",
      "mutedForeground": "#94a3b8",
      "accent": "#d4a520",
      "accentForeground": "#ffffff",
      "border": "#334155",
      "militaryOlive": "#4a7c3f",
      "militaryKhaki": "#bdb76b",
      "militaryGold": "#d4a520",
      "militaryDark": "#2d5016",
      "militarySurface": "#1a2e1a"
    }
  },
  "designTokens": {
    "fontSizeBase": 16,
    "fontSizeHeading": 28,
    "fontSizeSmall": 14,
    "fontWeightBody": 400,
    "fontWeightHeading": 700,
    "borderRadius": 8,
    "buttonRadius": 6,
    "cardRadius": 12,
    "hoverOpacity": 0.9,
    "hoverScale": 1.02,
    "shadowIntensity": 0.5,
    "letterSpacing": 0,
    "lineHeight": 1.5
  }
}
```

---

## 2. PUT `/theme-colors` — Update global theme (Admin)

**Auth:** Bearer token + ADMIN role.

**Body** (both optional — deep merge):

```json
{
  "colors": { "dark": { "primary": "#d4a520" } },
  "designTokens": { "borderRadius": 14, "hoverScale": 1.03 }
}
```

Only send the fields you want to change — unspecified fields keep their current values.

---

## 3. DELETE `/theme-colors` — Reset to defaults (Admin)

Restores all colors and design tokens to the hardcoded defaults.

---

## 4. POST `/theme-colors/template/:templateId` — Apply template (Admin)

Applies a predefined template. Currently no templates are defined on the backend — templates are managed on the frontend by sending the full payload via PUT.

---

## 5. GET `/me/theme` — Fetch user's personal theme

**Auth:** Bearer token (any role).

Returns the authenticated user's personal theme preferences:

```json
{
  "userId": 1,
  "colors": { "light": { ... }, "dark": { ... } },
  "designTokens": { "fontSizeBase": 18, ... }
}
```

If the user has no personal preferences, both `colors` and `designTokens` are `null`.

---

## 6. PUT `/me/theme` — Update personal theme

**Auth:** Bearer token (any role).

**Body** (both optional — deep merge):

```json
{
  "colors": { "dark": { "primary": "#ff0000" } },
  "designTokens": { "fontSizeBase": 18 }
}
```

---

## 7. DELETE `/me/theme` — Delete all personal theme

Removes the user's personal preferences. The user will fall back to the global theme.

---

## 8. DELETE `/me/theme/colors` — Delete only colors

Removes personal color preferences only, keeps design tokens.

---

## 9. DELETE `/me/theme/tokens` — Delete only tokens

Removes personal design tokens only, keeps colors.

---

## Applying Theme on the Frontend

### Merge order (last overrides previous):

```
Defaults → Global → Personal
```

### Applying to CSS:

```tsx
function hexToHsl(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b);
  let h = 0,
    s = 0,
    l = (max + min) / 2;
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

function applyColors(colors: { light: ColorMode; dark: ColorMode }) {
  const vars: string[] = [];
  for (const [mode, palette] of Object.entries(colors)) {
    for (const [key, hex] of Object.entries(palette)) {
      const name = key.replace(/([A-Z])/g, "-$1").toLowerCase();
      const cssVar = `--${name}`;
      const hsl = hexToHsl(hex);
      vars.push(`[data-theme="${mode}"] ${cssVar}: ${hsl};`);
    }
  }
  const style = document.createElement("style");
  style.id = "custom-theme-colors";
  style.textContent = `:root { ${vars.join(" ")} }`;
  document.head.appendChild(style);
}

function applyDesignTokens(tokens: DesignTokens) {
  const style = document.createElement("style");
  style.id = "custom-design-tokens";
  style.textContent = `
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
    }
  `;
  document.head.appendChild(style);
}
```

### React Hook Example:

```tsx
import { useEffect, useState } from "react";

interface ColorMode {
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

interface ThemeData {
  colors: { light: ColorMode; dark: ColorMode };
  designTokens: Record<string, number>;
}

async function fetchTheme(token?: string): Promise<ThemeData> {
  const [global, personal] = await Promise.all([
    fetch("/api/v1/theme-colors").then((r) => r.json()),
    token
      ? fetch("/api/v1/me/theme", {
          headers: { Authorization: `Bearer ${token}` },
        }).then((r) => r.json())
      : Promise.resolve({ colors: null, designTokens: null }),
  ]);

  // Merge: defaults < global < personal
  const merged = personal?.colors
    ? deepMerge(global.colors, personal.colors)
    : global.colors;
  const tokens = personal?.designTokens ?? global.designTokens;

  return { colors: merged, designTokens: tokens };
}

function useTheme(token?: string) {
  const [theme, setTheme] = useState<ThemeData | null>(null);

  useEffect(() => {
    fetchTheme(token).then((data) => {
      applyColors(data.colors);
      applyDesignTokens(data.designTokens);
      setTheme(data);
    });
  }, [token]);

  return theme;
}

function deepMerge(base: any, override: any): any {
  const result = { ...base };
  for (const key of Object.keys(override)) {
    if (
      override[key] &&
      typeof override[key] === "object" &&
      !Array.isArray(override[key])
    ) {
      result[key] = { ...result[key], ...override[key] };
    } else {
      result[key] = override[key];
    }
  }
  return result;
}
```

---

## TypeScript Types

```ts
interface ColorMode {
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

interface DesignTokens {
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

interface GlobalThemeResponse {
  id: number;
  colors: { light: ColorMode; dark: ColorMode };
  designTokens: DesignTokens;
}

interface PersonalThemeResponse {
  userId: number;
  colors: { light: ColorMode; dark: ColorMode } | null;
  designTokens: DesignTokens | null;
}

interface UpdateThemePayload {
  colors?: Record<string, unknown>;
  designTokens?: Record<string, unknown>;
}
```

---

## Endpoint Summary

| Method | Endpoint                     | Auth   | Purpose                  |
| ------ | ---------------------------- | ------ | ------------------------ |
| GET    | `/theme-colors`              | public | Global theme             |
| PUT    | `/theme-colors`              | ADMIN  | Update global theme      |
| DELETE | `/theme-colors`              | ADMIN  | Reset global to defaults |
| POST   | `/theme-colors/template/:id` | ADMIN  | Apply template           |
| GET    | `/me/theme`                  | JWT    | User's personal theme    |
| PUT    | `/me/theme`                  | JWT    | Update personal theme    |
| DELETE | `/me/theme`                  | JWT    | Delete personal theme    |
| DELETE | `/me/theme/colors`           | JWT    | Delete personal colors   |
| DELETE | `/me/theme/tokens`           | JWT    | Delete personal tokens   |
