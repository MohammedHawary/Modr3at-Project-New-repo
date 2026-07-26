# تبويب تعديل العناوين (Site Content Editor)

هذا الملف يوثّق احتياجات الـ APIs، شكل البيانات في قاعدة البيانات، ونموذج Prisma الخاص بتبويب **تعديل العناوين** الموجود في صفحة الأدمن (`/admin` → "تعديل العناوين").

---

## 1. نظرة عامة

التبويب يسمح للأدمن بالتحكم في كل النصوص الظاهرة على الصفحة الرئيسية (Hero, القيادة, سلاح المدرعات, عن المركز, الفوتر) بالإضافة إلى الصور (شعار، خلفيات، صور القادة، معرض الصور).

البيانات كلها متخزنة كـ **JSON** في صفّين فقط:

- صف واحد في جدول `site_content` (id = 1) → يحتوي على كل النصوص.
- صف واحد في جدول `site_images` (id = 1) → يحتوي على كل الصور (Base64 data URLs).

---

## 2. شكل البيانات (Data Shape)

### 2.1 `site_content.content` (JSONB)

```ts
{
  heroTitle: string;                    // العنوان الرئيسي في الهيرو
  heroSubtitle: string;                 // العنوان الفرعي
  heroSubtitle2: string;                // النص التحتي

  aboutTitle: string;                   // عنوان قسم "عن المركز"
  aboutText1: string;                   // فقرة أولى
  aboutText2: string;                   // فقرة ثانية
  stats: { num: string; label: string }[];  // إحصائيات (مثلاً: +5000 متدرب)

  commandersSectionTitle: string;       // عنوان قسم القيادة
  commandersSectionSubtitle: string;    // وصف قسم القيادة
  commanders: {
    name: string;                       // اسم القائد
    title: string;                      // المنصب
    rank: "مشير" | "فريق أول" | "فريق" | "لواء" | "عميد"
        | "عقيد" | "مقدم" | "رائد" | "نقيب" | "ملازم أول" | "ملازم";
    hidden?: boolean;                   // مخفي من الواجهة أم لا
  }[];

  armorSectionTitle: string;            // عنوان قسم سلاح المدرعات
  armorSectionSubtitle: string;         // وصف القسم
  armorItems: { title: string; desc: string }[];

  footerText: string;                   // نص الفوتر
  footerCopy: string;                   // حقوق النشر
}
```

### 2.2 `site_images.images` (JSONB)

```ts
{
  heroDark: string | null;        // صورة الهيرو في الوضع الداكن (Base64)
  heroLight: string | null;       // صورة الهيرو في الوضع الفاتح
  trainingCenter: string | null;  // صورة مركز التدريب
  sectionBg: string | null;       // خلفية قسم
  emblem: string | null;          // الشعار
  commander0: string | null;      // صورة القائد 1
  commander1: string | null;      // صورة القائد 2
  commander2: string | null;      // صورة القائد 3
  commander3: string | null;      // صورة القائد 4
  commander4: string | null;      // صورة القائد 5
  gallery: string[];              // معرض صور (Base64 array)
}
```

> ملاحظة: الصور تُخزَّن كـ **Base64 data URLs** داخل الـ JSON (وليس كملفات في storage).

---

## 3. Database Schema (Postgres)

```sql
-- جدول النصوص: صف واحد فقط (id = 1)
CREATE TABLE public.site_content (
  id      INTEGER PRIMARY KEY DEFAULT 1,
  content JSONB   NOT NULL DEFAULT '{}'::jsonb
);

-- جدول الصور: صف واحد فقط (id = 1)
CREATE TABLE public.site_images (
  id     INTEGER PRIMARY KEY DEFAULT 1,
  images JSONB   NOT NULL DEFAULT '{}'::jsonb
);
```

**ملاحظات الأمان**:

- الجدولان يحتويان على محتوى عام يظهر للزوار → القراءة (SELECT) مفتوحة للجميع.
- الكتابة (INSERT/UPDATE/DELETE) لازم تكون مقصورة على دور **admin** فقط (يُنفَّذ في طبقة الـ backend الجديدة عبر middleware).

---

## 4. APIs المطلوبة

كل العمليات تتم على صف واحد ثابت (`id = 1`) في كل جدول → عمليات بسيطة جداً.

### 4.1 محتوى الموقع (Site Content)

| Method | Endpoint            | الصلاحية | الوصف                          | Body / Response                      |
| ------ | ------------------- | -------- | ------------------------------ | ------------------------------------ |
| GET    | `/api/site/content` | عام      | جلب كل النصوص                  | Response: `SiteContent` JSON         |
| PUT    | `/api/site/content` | admin    | تحديث النصوص (upsert على id=1) | Body: `Partial<SiteContent>` (merge) |
| DELETE | `/api/site/content` | admin    | استعادة النصوص الافتراضية      | —                                    |

### 4.2 صور الموقع (Site Images)

| Method | Endpoint                   | الصلاحية | الوصف                            | Body / Response               |
| ------ | -------------------------- | -------- | -------------------------------- | ----------------------------- |
| GET    | `/api/site/images`         | عام      | جلب كل الصور                     | Response: `SiteImages` JSON   |
| PUT    | `/api/site/images`         | admin    | تحديث صورة واحدة أو أكثر (merge) | Body: `Partial<SiteImages>`   |
| PUT    | `/api/site/images/gallery` | admin    | استبدال معرض الصور بالكامل       | Body: `{ gallery: string[] }` |
| DELETE | `/api/site/images`         | admin    | استعادة الصور الافتراضية         | —                             |

### 4.3 سلوك الـ PUT (مهم)

عند الكتابة لازم يحصل **deep merge** مع المحتوى الحالي (مش استبدال كامل) — زي السلوك الموجود حالياً في الفرونت:

```ts
// مثال backend pseudo-code
const current = await db.siteContent.findUnique({ where: { id: 1 } });
const merged = { ...current.content, ...body };
await db.siteContent.upsert({
  where: { id: 1 },
  update: { content: merged },
  create: { id: 1, content: merged },
});
```

---

## 5. Prisma Schema

```prisma
/// محتوى الصفحة الرئيسية (نصوص فقط) — صف واحد ثابت id=1
model SiteContent {
  /// المعرّف — دائماً 1 (السجل الوحيد)
  id      Int  @id @default(1)

  /// JSON يحتوي على كل النصوص (Hero, Commanders, Armor, About, Footer)
  /// شكل البيانات موضّح في docs/site_content_editor_apis.md (قسم 2.1)
  content Json @default("{}")

  @@map("site_content")
}

/// صور الصفحة الرئيسية (Base64 data URLs) — صف واحد ثابت id=1
model SiteImages {
  /// المعرّف — دائماً 1 (السجل الوحيد)
  id     Int  @id @default(1)

  /// JSON يحتوي على كل الصور (hero, emblem, commanders, gallery)
  /// شكل البيانات موضّح في docs/site_content_editor_apis.md (قسم 2.2)
  images Json @default("{}")

  @@map("site_images")
}
```

### 5.1 TypeScript Types مساعدة (للـ backend)

```ts
// types/site.ts
export type EgyptianRank =
  | "مشير"
  | "فريق أول"
  | "فريق"
  | "لواء"
  | "عميد"
  | "عقيد"
  | "مقدم"
  | "رائد"
  | "نقيب"
  | "ملازم أول"
  | "ملازم";

export interface Commander {
  name: string;
  title: string;
  rank: EgyptianRank;
  hidden?: boolean;
}

export interface SiteContentShape {
  heroTitle: string;
  heroSubtitle: string;
  heroSubtitle2: string;
  aboutTitle: string;
  aboutText1: string;
  aboutText2: string;
  stats: { num: string; label: string }[];
  commanders: Commander[];
  armorSectionTitle: string;
  armorSectionSubtitle: string;
  armorItems: { title: string; desc: string }[];
  commandersSectionTitle: string;
  commandersSectionSubtitle: string;
  footerText: string;
  footerCopy: string;
}

export interface SiteImagesShape {
  heroDark: string | null;
  heroLight: string | null;
  trainingCenter: string | null;
  sectionBg: string | null;
  emblem: string | null;0
  commander0: string | null;
  commander1: string | null;
  commander2: string | null;
  commander3: string | null;
  commander4: string | null;
  gallery: string[];
}
```

---

## 6. ملاحظات للـ migration من Supabase

1. الفرونت حالياً يستخدم `supabase.from("site_content").upsert(...)` و `supabase.from("site_images").upsert(...)` مباشرة.
2. عند التحويل لباك إند Node.js/Django، استبدل المكالمات في:
   - `src/contexts/SiteContentContext.tsx` → `GET/PUT /api/site/content`
   - `src/contexts/SiteImagesContext.tsx` → `GET/PUT /api/site/images` و `/api/site/images/gallery`
3. حافظ على نفس شكل JSON بالضبط — مفيش حاجة تتغيّر في الـ UI.
4. تحقّق من حجم الـ payload: صور Base64 ممكن تكون كبيرة → فعّل `bodyParser` بـ limit مناسب (مثلاً 10MB).
5. على المدى الطويل يُفضَّل نقل الصور لـ object storage (S3/Supabase Storage) وحفظ روابط فقط بدل Base64.
