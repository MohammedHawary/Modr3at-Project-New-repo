# 🎨 Theme Colors System — Frontend vs Backend (دليل شامل)

> هذا الملف يشرح **بالتفصيل الكامل** كيف يعمل نظام الألوان والمظاهر في الموقع، إيش يعمله الـ **Frontend** و إيش يعمله الـ **Backend**، مع أمثلة كود حقيقية لكل خطوة.
>
> الهدف: أي AI أو Developer جديد يقدر يفهم النظام بالكامل من غير ما يلخبط.

---

## 📚 جدول المحتويات

1. [نظرة عامة على النظام](#1-overview)
2. [الـ Data Models (الشكل الكامل للبيانات)](#2-data-models)
3. [مسؤوليات الـ Frontend بالتفصيل](#3-frontend)
4. [مسؤوليات الـ Backend بالتفصيل](#4-backend)
5. [مخططات التدفق (Flow Diagrams)](#5-flows)
6. [أمثلة كاملة End-to-End](#6-examples)
7. [حالات خاصة و Edge Cases](#7-edge-cases)
8. [قائمة فحص للـ Migration](#8-migration-checklist)

---

<a name="1-overview"></a>
## 1. نظرة عامة على النظام

النظام عنده **مستويين** من المظاهر:

| المستوى | من يعدله | يؤثر على | مكان التخزين |
|---------|----------|----------|---------------|
| **Global Theme** (المظهر العام) | الأدمن فقط من تاب `ThemeColorsEditor` | جميع المستخدمين الذين لم يخصصوا مظهرهم | DB → جدول `theme_colors` (id=1) |
| **Personal Theme** (المظهر الشخصي) | كل مستخدم لنفسه من تاب `PersonalThemeEditor` | المستخدم الحالي فقط على جميع أجهزته | LocalStorage (سريع) + DB → جدول `user_theme_preferences` (للمزامنة) |

**القاعدة الذهبية:**
```
Effective Theme = Personal Theme (إن وُجد) ELSE Global Theme ELSE Defaults
```

والكل ينطبق فوق الـ `next-themes` mode (`light` أو `dark`) المخزن أيضاً في localStorage تحت المفتاح `theme`.

---

<a name="2-data-models"></a>
## 2. الـ Data Models (الشكل الكامل للبيانات)

### 2.1 `ThemeColors` — مجموعة الألوان

```ts
interface ColorMode {
  background: string;          // hex, مثال "#0f1a0f"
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
  // الألوان العسكرية المخصصة
  militaryOlive: string;
  militaryKhaki: string;
  militaryGold: string;
  militaryDark: string;
  militarySurface: string;
}

interface ThemeColors {
  light: ColorMode;   // 18 لون للوضع الفاتح
  dark: ColorMode;    // 18 لون للوضع الداكن
}
```

### 2.2 `DesignTokens` — إعدادات التصميم

```ts
interface DesignTokens {
  fontSizeBase: number;       // 12-22 px
  fontSizeHeading: number;    // 16-40 px
  fontSizeSmall: number;      // 10-16 px
  fontWeightBody: number;     // 300-700
  fontWeightHeading: number;  // 400-900
  borderRadius: number;       // 0-24 px
  buttonRadius: number;       // 0-24 px
  cardRadius: number;         // 0-32 px
  hoverOpacity: number;       // 0.5-1
  hoverScale: number;         // 1-1.15
  shadowIntensity: number;    // 0-1
  letterSpacing: number;      // -5 → 15  (يُقسم على 100 = em)
  lineHeight: number;         // 1.2-2.2
}
```

### 2.3 الـ JSON المخزن في DB

#### في `theme_colors.colors` (Global):
```json
{
  "colors": { "light": { ... }, "dark": { ... } },
  "designTokens": { "fontSizeBase": 16, "borderRadius": 12, ... }
}
```

#### في `user_theme_preferences` (Personal):
```json
{
  "user_id": "ahmed_admin",
  "colors": { "light": { ... }, "dark": { ... } },         // قد تكون NULL
  "design_tokens": { "fontSizeBase": 18, ... },             // قد تكون NULL
  "updated_at": "2026-05-10T12:34:56Z"
}
```

---

<a name="3-frontend"></a>
## 3. مسؤوليات الـ Frontend بالتفصيل

### 3.1 ✅ ما يعمله الـ Frontend (مهم جداً)

الـ Frontend هو **قلب** نظام المظهر. كل شيء بصري يحدث هناك:

#### أ) **حقن الـ CSS Variables ديناميكياً**
الـ Frontend يبني `<style id="custom-theme-colors">` ويحقنه في `<head>` ويحوّل الألوان من `hex` إلى `hsl` لأن tailwind يستخدم `hsl(var(--primary))`.

```ts
// مأخوذ من ThemeColorsContext.tsx → applyColors()
function buildCSS(selector: string, modeColors: ColorMode) {
  let css = `${selector} {\n`;
  for (const [key, cssVar] of Object.entries(varMap)) {
    const hex = modeColors[key];
    const hsl = hexToHsl(hex);  // "#d4a520" → "44 75% 49%"
    css += `  ${cssVar}: ${hsl};\n`;
    // مفاتيح إضافية (input, ring, popover, sidebar...)
    if (key === "primary") css += `  --ring: ${hsl};\n`;
    if (key === "card") css += `  --popover: ${hsl};\n`;
    // ... إلخ
  }
  return css + "}\n";
}

styleEl.textContent =
  buildCSS(":root", colors.light) +    // الوضع الفاتح
  buildCSS(".dark", colors.dark);       // الوضع الداكن
document.head.appendChild(styleEl);
```

#### ب) **حقن الـ Design Tokens**
ستايل ثاني مستقل `<style id="custom-design-tokens">`:

```ts
:root {
  --radius: 12px;
  --dt-font-size-base: 16px;
  /* ... */
}
body {
  font-size: 16px;
  font-weight: 400;
  letter-spacing: 0em;
  line-height: 1.6;
}
button:hover {
  opacity: 0.9;
  transform: scale(1.02);
}
```

#### ج) **دمج Personal مع Global (Merge)**
```ts
useEffect(() => {
  if (personalColors) {
    applyColors({
      light: { ...colors.light, ...personalColors.light },  // shallow merge
      dark: { ...colors.dark, ...personalColors.dark },
    });
  } else {
    applyColors(colors);
  }
}, [colors, personalColors]);
```

#### د) **حفظ الـ Personal في LocalStorage فوراً (Optimistic UI)**
```ts
function colorsKey(userId: string | null) {
  return "personal_theme_colors:" + (userId || "_anon");
}

const savePersonalColors = (c: ThemeColors) => {
  localStorage.setItem(colorsKey(currentUserId), JSON.stringify(c));
  savePersonalToDb(c, personalDesignTokens);  // background sync
};
```

#### هـ) **تحويلات الألوان** (`hex ↔ hsl`)
دوال موجودة في الـ Frontend فقط — الـ Backend لا يحتاجها.

#### و) **التمبليتات الجاهزة (Templates)**
الـ 12 تمبليت (`classic`, `blue`, `purple`, `warm`, `gray`, `royal_gold`, `emerald`, `ruby`, `midnight`, `rose_gold`, `obsidian`, `ocean_teal`) **مخزنة كـ constants في الـ Frontend** — مش في الـ DB. الـ Backend ما يعرفش عنهم.

#### ز) **معالجة Login / Logout**
- عند تغيير `currentUserId`: إعادة تحميل الـ personal theme من localStorage ثم من DB كـ fallback.
- عند Logout: لا يتم مسح localStorage تلقائياً (المستخدم لو رجع يدخل بنفس الـ ID يلاقي الـ theme).

### 3.2 ❌ ما لا يعمله الـ Frontend

- لا يحفظ الـ Global theme في localStorage (لأنه مشترك بين كل المستخدمين).
- لا يطبّق فاليديشن صارم على الألوان (الـ Backend مسؤول عن ذلك).

---

<a name="4-backend"></a>
## 4. مسؤوليات الـ Backend بالتفصيل

الـ Backend دوره **بسيط جداً** — مجرد CRUD على JSONB + auth + validation.

### 4.1 Endpoints المطلوبة

#### A) Global Theme (Admin only)

| Method | Endpoint | الوصف | Body |
|--------|----------|-------|------|
| `GET`  | `/api/theme/global` | جلب المظهر العام | — |
| `PUT`  | `/api/theme/global` | حفظ/تحديث (deep merge) | `{ colors?, designTokens? }` |
| `DELETE` | `/api/theme/global` | إعادة لكامل الافتراضي | — |
| `POST` | `/api/theme/global/template` | تطبيق تمبليت | `{ templateId: "blue" }` |

#### B) Personal Theme (Authenticated user)

| Method | Endpoint | الوصف | Body |
|--------|----------|-------|------|
| `GET`  | `/api/me/theme` | جلب المظهر الشخصي | — |
| `PUT`  | `/api/me/theme` | حفظ/تحديث (deep merge) | `{ colors?, designTokens? }` |
| `DELETE` | `/api/me/theme` | حذف كامل (back to global) | — |
| `DELETE` | `/api/me/theme/colors` | حذف الألوان فقط | — |
| `DELETE` | `/api/me/theme/tokens` | حذف الـ tokens فقط | — |

### 4.2 المسؤوليات الرئيسية للـ Backend

1. **Authentication & Authorization**
   - التحقق من JWT في كل request.
   - Global endpoints → فقط `role = 'admin'`.
   - Personal endpoints → أي user authenticated، ويعدّل سجله فقط.

2. **Validation**
   - الألوان: فاليديت إنها `#RRGGBB` صحيحة (regex `/^#[0-9a-fA-F]{6}$/`).
   - Tokens: فاليديت كل قيمة في رينجها (مثلاً `fontSizeBase` بين 12-22).

3. **Deep Merge على PUT**
   ```ts
   // Pseudo-code
   const existing = await db.theme_colors.findFirst({ where: { id: 1 } });
   const merged = {
     colors: {
       light: { ...existing.colors.colors.light, ...body.colors?.light },
       dark:  { ...existing.colors.colors.dark,  ...body.colors?.dark  },
     },
     designTokens: { ...existing.colors.designTokens, ...body.designTokens },
   };
   await db.theme_colors.upsert({ where: { id: 1 }, update: { colors: merged }, create: { id: 1, colors: merged } });
   ```

4. **Cache على GET** (اختياري لكن مُستحسن)
   - الـ Global theme بيتقرأ من كل user عند فتح الموقع → ضع cache بـ 60s أو invalidate-on-write.

5. **مفيش ألوان أو templates مخزنة في الـ Backend**
   - الـ Backend ما يحفظش defaults أو templates → الـ Frontend مسؤول عنهم.
   - الـ Backend بس يستقبل ويحفظ ويرجع JSONB كما هو.

---

<a name="5-flows"></a>
## 5. مخططات التدفق (Flow Diagrams)

### 5.1 تحميل الموقع لأول مرة

```
[App.tsx mount]
       │
       ▼
[ThemeColorsProvider]
       │
       ├─► load Global  ── GET /api/theme/global ──► setColors(merged with defaults)
       │
       └─► load Personal:
              ├─► localStorage[personal_theme_colors:userId]?
              │       ├─ موجود → setPersonalColors(local)  ✅ سريع
              │       └─ مفقود → GET /api/me/theme
              │                       └─► localStorage.setItem(...) + setPersonalColors(...)
              ▼
[useEffect → applyColors(merge)]
       │
       └─► <style id="custom-theme-colors"> يُحقن في <head>
                  └─► CSS variables تتغير → كل الموقع يتلون فوراً
```

### 5.2 الأدمن يغيّر لون أساسي (Global)

```
User clicks color picker → updateColors("dark", "primary", "#ff0000")
       │
       ├─► setColors(prev => ...)  ← React state update
       │       │
       │       └─► useEffect → applyColors() → CSS يتغير فوراً ✅
       │
       └─► save(next)  ── PUT /api/theme/global ──► DB upsert
```

### 5.3 المستخدم العاده يخصص لونه (Personal)

```
User clicks color picker → updatePersonalColor("dark", "primary", "#00ff00")
       │
       ├─► setPersonalColors(prev => ...) ← React state
       │       │
       │       └─► useEffect → applyColors(merge) → CSS يتغير فوراً ✅
       │
       ├─► localStorage.setItem("personal_theme_colors:ahmed", JSON)  ← فوري
       │
       └─► savePersonalToDb()  ── PUT /api/me/theme  ── DB upsert (background)
```

### 5.4 المستخدم يضغط "إعادة للافتراضي" في Personal

```
resetPersonalColors()
       │
       ├─► setPersonalColors(null)
       ├─► setPersonalDesignTokens(null)
       │       │
       │       └─► useEffect → applyColors(globalColors فقط)  ← يرجع للـ Global
       │
       ├─► localStorage.removeItem("personal_theme_colors:ahmed")
       ├─► localStorage.removeItem("personal_theme_tokens:ahmed")
       │
       └─► DELETE /api/me/theme  → DB row يتحذف
```

---

<a name="6-examples"></a>
## 6. أمثلة كاملة End-to-End

### مثال 1: الأدمن يطبّق تمبليت "Emerald"

**Frontend:**
```tsx
// ThemeColorsEditor.tsx
<TemplateCard template={emeraldTemplate} onApply={() => applyTemplate("emerald")} />

// ThemeColorsContext.tsx
const applyTemplate = (templateId: string) => {
  const template = themeTemplates.find(t => t.id === templateId);
  const next = { light: { ...template.light }, dark: { ...template.dark } };
  setColors(next);
  save(next, designTokens);  // PUT /api/theme/global
};
```

**HTTP Request:**
```http
PUT /api/theme/global
Authorization: Bearer <admin-jwt>
Content-Type: application/json

{
  "colors": {
    "light": { "primary": "#10b981", "background": "#f5fbf7", ... },
    "dark":  { "primary": "#34d399", "background": "#06180f", ... }
  },
  "designTokens": { "fontSizeBase": 16, "borderRadius": 12, ... }
}
```

**Backend (Express example):**
```ts
app.put("/api/theme/global", requireAdmin, async (req, res) => {
  const { colors, designTokens } = req.body;
  // 1. Validate
  if (colors) validateColors(colors);
  if (designTokens) validateTokens(designTokens);
  // 2. Deep merge with existing
  const existing = await prisma.themeColors.findUnique({ where: { id: 1 } });
  const merged = deepMerge(existing?.colors ?? {}, { colors, designTokens });
  // 3. Upsert
  const updated = await prisma.themeColors.upsert({
    where: { id: 1 },
    update: { colors: merged },
    create: { id: 1, colors: merged },
  });
  res.json(updated);
});
```

**Response:**
```json
{ "id": 1, "colors": { "colors": { ... }, "designTokens": { ... } } }
```

---

### مثال 2: المستخدم يكبر حجم الخط شخصياً

**Frontend:**
```tsx
// PersonalThemeEditor.tsx
<TokenSlider
  label="حجم الخط الأساسي"
  value={effectiveTokens.fontSizeBase}
  onChange={v => updatePersonalDesignToken("fontSizeBase", v)}
/>

// ThemeColorsContext.tsx
const updatePersonalDesignToken = (key, value) => {
  setPersonalDesignTokens(prev => {
    const next = { ...(prev || designTokens), [key]: value };
    savePersonalTokens(next);   // localStorage + DB
    return next;
  });
};
```

**localStorage بعد التحديث:**
```json
// key: "personal_theme_tokens:ahmed_user"
{ "fontSizeBase": 20, "fontSizeHeading": 24, "borderRadius": 12, ... }
```

**HTTP Request:**
```http
PUT /api/me/theme
Authorization: Bearer <user-jwt>
Content-Type: application/json

{ "designTokens": { "fontSizeBase": 20 } }
```

**Backend:**
```ts
app.put("/api/me/theme", requireAuth, async (req, res) => {
  const userId = req.user.id;
  const { colors, designTokens } = req.body;
  const existing = await prisma.userThemePreference.findUnique({ where: { userId } });
  const merged = {
    colors: colors ? deepMerge(existing?.colors, colors) : existing?.colors,
    designTokens: designTokens ? { ...(existing?.designTokens as object), ...designTokens } : existing?.designTokens,
  };
  const result = await prisma.userThemePreference.upsert({
    where: { userId },
    update: { ...merged, updatedAt: new Date() },
    create: { userId, ...merged },
  });
  res.json(result);
});
```

**Response:**
```json
{
  "userId": "ahmed_user",
  "colors": null,
  "designTokens": { "fontSizeBase": 20, "fontSizeHeading": 24, ... },
  "updatedAt": "2026-05-10T13:00:00Z"
}
```

---

### مثال 3: مستخدم جديد يفتح الموقع لأول مرة

```
1. Browser: localStorage["personal_theme_colors:_anon"] = NULL
2. Frontend: GET /api/theme/global → { colors: {...}, designTokens: {...} }
3. Frontend: setColors(global) → applyColors(global)
4. النتيجة: المستخدم يشوف المظهر الذي ضبطه الأدمن

[المستخدم يسجل دخول كـ "ahmed_user"]

5. Frontend: currentUserId يتغير → useEffect يُعاد تشغيله
6. Browser: localStorage["personal_theme_colors:ahmed_user"] = NULL
7. Frontend: GET /api/me/theme → { colors: null, designTokens: { fontSizeBase: 20 } }
8. Frontend: localStorage.setItem(..., JSON) + setPersonalDesignTokens(...)
9. Frontend: applyColors(global) + applyDesignTokens(merged with fontSizeBase=20)
10. النتيجة: المستخدم يشوف ألوان الأدمن لكن بخط أكبر (تخصيصه الشخصي)
```

---

### مثال 4: الأدمن يحذف كامل الـ Global theme (يرجعه للـ defaults)

**Frontend:**
```tsx
// ThemeColorsContext.tsx
const resetColors = async () => {
  setColors(defaultColors);
  setDesignTokens(defaultDesignTokens);
  await supabase.from("theme_colors").delete().eq("id", 1);
};
```

**Backend equivalent:**
```ts
app.delete("/api/theme/global", requireAdmin, async (_req, res) => {
  await prisma.themeColors.delete({ where: { id: 1 } }).catch(() => {});
  res.json({ ok: true });
});
```

**النتيجة:**
- DB: السجل id=1 يتحذف.
- عند أي تحميل تالٍ: GET يرجع 404/null → الـ Frontend يستخدم `defaultColors` المخزنة عنده.

---

<a name="7-edge-cases"></a>
## 7. حالات خاصة و Edge Cases

### 7.1 المستخدم Anon (مش مسجل دخول)
- `currentUserId === null` → يُستخدم مفتاح `personal_theme_colors:_anon` في localStorage.
- لا يتم استدعاء `/api/me/theme` (لأن مفيش JWT).
- التخصيصات تبقى على الجهاز فقط ولا تتزامن.

### 7.2 المستخدم يفتح الموقع من جهاز جديد
- localStorage فاضي → الـ Frontend يستدعي `/api/me/theme` كـ fallback.
- لو رجع شيء من DB → يحفظه في localStorage للمرة الجاية.

### 7.3 تعارض بين localStorage و DB
- **localStorage يفوز دائماً** (لأنه أسرع وأحدث usually).
- المزامنة تحدث فقط لو localStorage فاضي.
- ⚠️ هذا يعني: لو المستخدم عدّل من جهاز ثاني، التغييرات ما تظهرش على الجهاز الأول لحد ما يمسح localStorage.
- **حل بديل (مستقبلاً):** استخدام `updatedAt` للمقارنة وأخذ الأحدث.

### 7.4 الـ Personal فيه `colors` لكن مفيش `designTokens` (أو العكس)
- الـ Frontend يدعم هذا: كل واحد مستقل.
- Merge للـ colors فقط، أو للـ tokens فقط، حسب اللي موجود.

### 7.5 لو DB فيها بيانات قديمة بدون wrapper `{ colors, designTokens }`
الـ Frontend يدعم legacy format:
```ts
if (stored.colors) {
  // new format
} else {
  // legacy: stored is the ThemeColors directly
  const legacyColors = stored as unknown as ThemeColors;
  if (legacyColors.light) { ... }
}
```

### 7.6 الـ `next-themes` mode (light/dark)
- مخزن في localStorage تحت مفتاح `theme` (مدار من مكتبة `next-themes`).
- الـ Backend ما يعرفش عنه ولا يحفظه.
- Class `.dark` يضاف على `<html>` تلقائياً → CSS ينتقل بين `:root {...}` و `.dark {...}`.

---

<a name="8-migration-checklist"></a>
## 8. قائمة فحص للـ Migration من Supabase إلى Node.js/Django

### Backend Tasks
- [ ] إنشاء جدول `theme_colors` (id INTEGER PK, colors JSONB, updated_at TIMESTAMPTZ).
- [ ] إنشاء جدول `user_theme_preferences` (user_id PK FK system_users, colors JSONB nullable, design_tokens JSONB nullable, updated_at).
- [ ] كتابة 4 endpoints للـ Global (GET/PUT/DELETE/POST template).
- [ ] كتابة 5 endpoints للـ Personal (GET/PUT/DELETE/DELETE-colors/DELETE-tokens).
- [ ] middleware: `requireAdmin` و `requireAuth`.
- [ ] فاليديشن hex regex + range checks للـ tokens.
- [ ] Deep merge utility.
- [ ] Cache على GET الـ Global (60s).

### Frontend Tasks
- [ ] استبدال `supabase.from("theme_colors")...` بـ `fetch("/api/theme/global")`.
- [ ] استبدال `supabase.from("user_theme_preferences")...` بـ `fetch("/api/me/theme")`.
- [ ] إبقاء كل دوال `applyColors`, `applyDesignTokens`, `hexToHsl`, `hslToHex`, `themeTemplates` كما هي.
- [ ] إبقاء logic الـ localStorage كما هو (المفاتيح، الـ fallback).
- [ ] إبقاء كل الـ React state و useEffect كما هي.
- [ ] إضافة `Authorization: Bearer <token>` لكل الطلبات.
- [ ] (اختياري) cleanup للـ localStorage عند Logout.

### Testing
- [ ] أدمن يغير لون → يظهر فوراً + يُحفظ في DB.
- [ ] مستخدم عاده ما يقدرش يستدعي `/api/theme/global` (403).
- [ ] مستخدم يخصص شخصياً → localStorage + DB يتحدثان.
- [ ] مسح cache المتصفح → الـ Personal يرجع من DB تلقائياً.
- [ ] إعادة Personal → يرجع للـ Global بشكل صحيح.

---

## 📌 ملخص في 30 ثانية

| الموضوع | Frontend | Backend |
|---------|----------|---------|
| تحويل hex ↔ hsl | ✅ | ❌ |
| حقن `<style>` ديناميكياً | ✅ | ❌ |
| تخزين الـ templates | ✅ (constants) | ❌ |
| Merge personal + global | ✅ (في الـ render) | ✅ (في الـ PUT) |
| LocalStorage | ✅ (فوري) | ❌ |
| تخزين دائم (DB) | ❌ | ✅ |
| Auth & validation | ❌ (تثق فيه) | ✅ |
| Defaults | ✅ (constants) | ❌ |
| Cache | ❌ | ✅ (مستحسن) |

**الخلاصة:** الـ Frontend مسؤول عن **العرض والتجربة الفورية**، الـ Backend مسؤول عن **التخزين الدائم والأمان فقط**. الـ Backend جاهل بالكامل بالـ CSS أو templates.
