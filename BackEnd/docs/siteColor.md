# تخصيص ألوان وتصميم الموقع — APIs / DB Schema / Prisma

يوثّق هذا الملف تبويب **"ألوان الموقع"** (ThemeColorsEditor) في لوحة الأدمن، وكذلك **"المظهر الشخصي"** (PersonalThemeEditor) لكل مستخدم.

النظام يدير شيئين:

1. **الألوان (Colors)** — Light & Dark modes، 18 لون لكل وضع.
2. **توكنز التصميم (Design Tokens)** — حجم/سمك الخط، الحواف (radius)، تأثيرات Hover، شدة الظلال، تباعد الأحرف، ارتفاع السطر.

ويُطبَّق على مستويين:

- **عام (Global)** — يحفظه الأدمن فقط ويراه كل الزوار → جدول `theme_colors`.
- **شخصي (Per-user)** — كل مستخدم مسجَّل يقدر يخصص مظهره → جدول `user_theme_preferences`.

---

## 1. شكل البيانات (Shape)

### ThemeColors

```ts
type ColorMode = {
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
};

type ThemeColors = { light: ColorMode; dark: ColorMode };
// كل القيم HEX (#rrggbb) — يحوّلها الفرونت إلى HSL ويضخها في CSS variables.
```

### DesignTokens

```ts
type DesignTokens = {
  fontSizeBase: number; // 12-22 px
  fontSizeHeading: number; // 16-40 px
  fontSizeSmall: number; // 10-16 px
  fontWeightBody: number; // 300-700
  fontWeightHeading: number; // 400-900
  borderRadius: number; // 0-24 px (عام)
  buttonRadius: number; // 0-24 px
  cardRadius: number; // 0-32 px
  hoverOpacity: number; // 0.5-1
  hoverScale: number; // 1-1.15
  shadowIntensity: number; // 0-1
  letterSpacing: number; // -5..15 (يقسم على 100 → em)
  lineHeight: number; // 1.2-2.2
};
```

---

## 2. APIs المطلوبة

كل الـ endpoints ترجع/تستقبل JSON. الأدمن فقط يقدر يكتب على الإعدادات العامة، أما `/me/theme` فمتاح لأي مستخدم مسجَّل لتخصيص ذاته.

### 2.1 الإعدادات العامة (Admin only)

| Method | Endpoint                         | الصلاحية     | الوصف                                                                                                             |
| ------ | -------------------------------- | ------------ | ----------------------------------------------------------------------------------------------------------------- |
| GET    | `/api/theme/global`              | عام (للجميع) | يرجع `{ colors, designTokens }` العامة. لو مفيش يرجع الافتراضي.                                                   |
| PUT    | `/api/theme/global`              | admin        | تحديث Deep-merge للـ `colors` و/أو `designTokens`.                                                                |
| DELETE | `/api/theme/global`              | admin        | إعادة تعيين الإعدادات العامة للقيم الافتراضية.                                                                    |
| POST   | `/api/theme/global/template/:id` | admin        | تطبيق تمبليت جاهز (classic/blue/purple/warm/gray/royal_gold/emerald/ruby/midnight/rose_gold/obsidian/ocean_teal). |

**Body مثال (PUT):**

```json
{
  "colors": {
    "dark": { "primary": "#d4a520" }
  },
  "designTokens": { "borderRadius": 14, "hoverScale": 1.03 }
}
```

**Response (GET):**

```json
{
  "colors": { "light": { ... }, "dark": { ... } },
  "designTokens": { "fontSizeBase": 16, ... }
}
```

### 2.2 المظهر الشخصي (Authenticated user)

| Method | Endpoint               | الوصف                                                         |
| ------ | ---------------------- | ------------------------------------------------------------- |
| GET    | `/api/me/theme`        | يرجع تفضيلات المستخدم الحالي (قد تكون `null` للون أو التوكن). |
| PUT    | `/api/me/theme`        | تحديث Deep-merge على `colors` و/أو `designTokens` للمستخدم.   |
| DELETE | `/api/me/theme`        | حذف تخصيص المستخدم → يرجع للمظهر العام.                       |
| DELETE | `/api/me/theme/colors` | حذف تخصيص الألوان فقط.                                        |
| DELETE | `/api/me/theme/tokens` | حذف تخصيص توكنز التصميم فقط.                                  |

> الفرونت يدمج: **Defaults ← Global ← Personal** بهذا الترتيب.

### 2.3 ملاحظات تنفيذ مهمة

- استخدم **Deep-merge** عند الـ PUT (لأن المستخدم قد يحدّث لون واحد فقط في وضع واحد).
- خزّن HEX كما هو — التحويل لـ HSL يحصل في الفرونت (`hexToHsl`) ثم يُحقن في `<style id="custom-theme-colors">`.
- بعد كل GET للمظهر يستدعي الفرونت `applyColors()` و `applyDesignTokens()` تلقائياً.
- التمبليتات (`themeTemplates`) مُعرَّفة في الكود (`ThemeColorsContext.tsx`) — مش في DB.

---

## 3. DB Schema (PostgreSQL)

```sql
-- إعدادات المظهر العامة (صف واحد فقط، id=1)
CREATE TABLE theme_colors (
  id            INTEGER PRIMARY KEY DEFAULT 1,
  colors        JSONB   NOT NULL DEFAULT '{}'::jsonb,  -- { light, dark, designTokens }
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT theme_colors_singleton CHECK (id = 1)
);

-- تفضيلات المظهر لكل مستخدم
CREATE TABLE user_theme_preferences (
  user_id        TEXT PRIMARY KEY REFERENCES system_users(id) ON DELETE CASCADE,
  -- ملاحظة: user_id قد يأتي من system_users أو unit_users — لو الاتنين مدمجين في users موحد استخدم users(id)
  colors         JSONB,            -- ThemeColors أو null
  design_tokens  JSONB,            -- DesignTokens أو null
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_user_theme_updated ON user_theme_preferences(updated_at DESC);
```

> في المخطط الحالي على Supabase: عمود `theme_colors.colors` يحوي كل من الألوان وتوكنز التصميم في JSONB واحد بالشكل `{ light, dark, designTokens }`. يمكنك فصلهم لعمودين (`colors`, `design_tokens`) إذا أردت أوضحية أكبر — كلا الشكلين مدعوم.

---

## 4. Prisma Models

```prisma
/// إعدادات المظهر العامة للموقع — صف واحد فقط (id = 1)
model ThemeColors {
  id        Int      @id @default(1)
  /// JSON يحوي { light: ColorMode, dark: ColorMode, designTokens: DesignTokens }
  colors    Json     @default("{}")
  updatedAt DateTime @updatedAt @map("updated_at")

  @@map("theme_colors")
}

/// تفضيلات المظهر الشخصية لكل مستخدم
model UserThemePreference {
  /// معرّف المستخدم (system_users.id أو unit_users.id)
  userId       String   @id @map("user_id")
  /// الألوان المخصصة (light + dark) أو null
  colors       Json?
  /// توكنز التصميم المخصصة أو null
  designTokens Json?    @map("design_tokens")
  updatedAt    DateTime @updatedAt @map("updated_at")

  @@map("user_theme_preferences")
}
```

### TypeScript types مساعدة

```ts
// types/theme.ts
export type ColorMode = {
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
};
export type ThemeColors = { light: ColorMode; dark: ColorMode };

export type DesignTokens = {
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
};

export type GlobalThemePayload = {
  colors: ThemeColors;
  designTokens: DesignTokens;
};

export type PersonalThemePayload = {
  colors: ThemeColors | null;
  designTokens: DesignTokens | null;
};
```

---

## 5. ملاحظات الترحيل (Node.js / Django)

- الفرونت حالياً يستدعي `supabase.from('theme_colors').upsert(...)` و `supabase.from('user_theme_preferences').upsert(...)`. استبدلهم بـ `fetch('/api/theme/global', { method: 'PUT', body: ... })` و `fetch('/api/me/theme', ...)`.
- استخدم **Deep-merge** server-side (lodash `merge` في Node، أو `dict deep update` في Django) لتفادي مسح الحقول غير المُرسَلة.
- ضع **Auth middleware**: PUT/DELETE على `/api/theme/global` يتطلب role=`admin`؛ `/api/me/theme` يتطلب أي مستخدم مسجَّل.
- Cache: GET `/api/theme/global` يُستدعى عند تحميل أي صفحة → فعّل HTTP cache بسيط (5-30 ثانية) أو ETag.
- التمبليتات الجاهزة تظل في الفرونت (لا تحتاج DB).

---

## 6. خريطة الملفات في الفرونت

| المجال                     | الملف                                                    |
| -------------------------- | -------------------------------------------------------- |
| إعدادات الأدمن (UI)        | `src/components/admin/ThemeColorsEditor.tsx`             |
| المظهر الشخصي (UI)         | `src/components/PersonalThemeEditor.tsx`                 |
| الـ Context والمنطق        | `src/contexts/ThemeColorsContext.tsx`                    |
| التطبيق الفعلي على الـ DOM | `applyColors()` / `applyDesignTokens()` داخل الـ Context |
