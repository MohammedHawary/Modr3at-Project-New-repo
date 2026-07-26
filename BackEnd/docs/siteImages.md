# واجهة صور الموقع (Site Images API)

توثيق APIs إدارة صور الصفحة الرئيسية — تُستخدم من صفحة الأدمن (`/admin` → تعديل العناوين). الصور تُخدم كملفات ثابتة عبر `/assets/images/` ويُحفظ الرابط النسبي في قاعدة البيانات.

---

## 1. نظرة عامة

جدول `site_images` يخزّن كل صور الموقع كـ JSON في صف واحد ثابت (`id = 1`). الصور تُخدم كملفات ثابتة عبر `ServeStaticModule` ويُحفظ الرابط النسبي (`/assets/images/...`) في قاعدة البيانات بدلاً من Base64.

---

## 2. شكل البيانات (`images` JSONB)

```ts
{
  heroDark: string | null;        // صورة الهيرو (داكن)
  heroLight: string | null;       // صورة الهيرو (فاتح)
  trainingCenter: string | null;  // صورة مركز التدريب
  sectionBg: string | null;       // خلفية القسم
  emblem: string | null;          // الشعار
  commander0: string | null;      // صورة القائد 1
  commander1: string | null;      // صورة القائد 2
  commander2: string | null;      // صورة القائد 3
  commander3: string | null;      // صورة القائد 4
  commander4: string | null;      // صورة القائد 5
  gallery: string[];              // معرض الصور
}
```

### القيم الافتراضية (عند الـ Reset)

تُخدم الصور كملفات ثابتة من `/assets/images/` عبر `ServeStaticModule`.

```ts
{
  heroDark: "/assets/images/hero-military.jpg",
  heroLight: "/assets/images/hero-bg-light.jpg",
  trainingCenter: "/assets/images/training-center.jpg",
  sectionBg: "/assets/images/section-bg-texture.jpg",
  emblem: "/assets/images/military-emblem.png",
  commander0: "/assets/images/commander-0.jpg",
  commander1: "/assets/images/commander-1.jpg",
  commander2: null,
  commander3: null,
  commander4: null,
  gallery: [
    "/assets/images/gallery/gallery-1.jpg",
    "/assets/images/gallery/gallery-2.jpg",
    "/assets/images/gallery/gallery-3.jpg",
    "/assets/images/gallery/gallery-4.jpg",
    "/assets/images/gallery/gallery-5.jpg",
    "/assets/images/gallery/gallery-6.jpg",
    "/assets/images/gallery/gallery-7.jpg",
    "/assets/images/gallery/gallery-8.jpg",
    "/assets/images/gallery/gallery-9.jpg",
    "/assets/images/gallery/gallery-10.jpg",
    "/assets/images/gallery/gallery-11.jpg",
    "/assets/images/gallery/gallery-12.jpg",
  ],
}
```

---

## 3. Serving Static Assets

تُخدم الملفات الثابتة عبر `ServeStaticModule` المسجّل في `UploadModule` بمسارَين:

```typescript
// الصور الافتراضية للموقع
ServeStaticModule.forRoot({
  rootPath: join(process.cwd(), "public", "assets", "images"),
  serveRoot: "/assets/images",
  serveStaticOptions: { index: false },
}),

// الصور المرفوعة عبر /upload
ServeStaticModule.forRoot({
  rootPath: join(process.cwd(), "public", "uploads"),
  serveRoot: "/uploads",
  serveStaticOptions: { index: false },
}),
```

الملفات متاحة على:
- `http://localhost:3001/assets/images/hero-military.jpg` (افتراضية)
- `http://localhost:3001/uploads/1712345678901-abc.jpg` (مرفوعة)

---

## 4. Database Schema

```sql
CREATE TABLE public.site_images (
  id     INTEGER PRIMARY KEY DEFAULT 1,
  images JSONB   NOT NULL DEFAULT '{}'::jsonb
);
```

---

## 5. APIs

| Method | Endpoint                   | الصلاحية | الوصف                       | Body / Response                   |
| ------ | -------------------------- | -------- | --------------------------- | --------------------------------- |
| GET    | `/api/v1/site/images`      | عام      | جلب كل الصور                | Response: `SiteImages` JSON       |
| PUT    | `/api/v1/site/images`      | ADMIN    | تحديث صورة واحدة أو أكثر    | Body: `Partial<SiteImages>` (merge) |
| PUT    | `/api/v1/site/images/gallery` | ADMIN | استبدال معرض الصور بالكامل  | Body: `{ gallery: string[] }`     |
| DELETE | `/api/v1/site/images`      | ADMIN    | استعادة القيم الافتراضية    | —                                  |

### 5.1 GET `/api/v1/site/images`

جلب كل الصور. عام (لا يحتاج توكن).

**Response `200 OK`**:
```json
{
  "id": 1,
  "images": {
    "heroDark": "/assets/images/hero-military.jpg",
    "heroLight": "/assets/images/hero-bg-light.jpg",
    "emblem": "/assets/images/military-emblem.png",
    "gallery": ["/assets/images/gallery/gallery-1.jpg"]
  }
}
```

### 5.2 PUT `/api/v1/site/images`

تحديث صورة واحدة أو أكثر (دمج مع القيم الحالية). يحتاج ADMIN.

> **مهم**: يجب رفع الصورة أولاً عبر `POST /api/v1/upload/image` ثم استخدام المسار المُعاد في `path`.

**Request Body** (أي حقل اختياري):
```json
{
  "heroDark": "/uploads/1712345678901-hero.jpg",
  "emblem": "/uploads/1712345678901-emblem.png"
}
```

**Response `200 OK`**: كائن `SiteImages` محدّث.

### 5.3 PUT `/api/v1/site/images/gallery`

استبدال معرض الصور بالكامل. يحتاج ADMIN.

> **مهم**: يجب رفع كل صورة أولاً عبر `POST /api/v1/upload/image` ثم استخدام المسارات المُعادة في `path`.

**Request Body**:
```json
{
  "gallery": ["/uploads/1712345678901-abc.jpg"]
}
```

### 5.4 DELETE `/api/v1/site/images`

استعادة كل الصور إلى القيم الافتراضية (روابط ملفات `/assets/images/`). يحتاج ADMIN.

**Response `200 OK`**: كائن `SiteImages` بالقيم الافتراضية.

---

### سير العمل النموذجي (جميع الصور)

كل الصور (hero, emblem, commanders, gallery) تتبع نفس الخطوات:

1. **رفع الصورة** → `POST /api/v1/upload/image` (multipart/form-data) → يستقبل `{ path: "/uploads/1712345678901-abc.jpg" }`
2. **استخدام المسار** في الـ PUT المناسب:
   - **لصورة مفردة** → `PUT /api/v1/site/images` مع `{ heroDark: "/uploads/1712345678901-hero.jpg" }`
   - **للمعرض** → `PUT /api/v1/site/images/gallery` مع `{ gallery: ["/uploads/1712345678901-abc.jpg", ...oldGallery] }`
     - العميل يقرأ `gallery` الحالي من `GET /api/v1/site/images` ويدمج المسار الجديد مع القديم، ثم يرسل الـ array كاملة

---

## 6. Prisma Schema

```prisma
/// صور الصفحة الرئيسية (روابط ملفات ثابتة) — صف واحد ثابت id=1
model SiteImages {
  id     Int  @id @default(1)
  images Json @default("{}")

  @@map("site_images")
}
```

---

## 7. TypeScript Types

```ts
export interface SiteImagesShape {
  heroDark: string | null;
  heroLight: string | null;
  trainingCenter: string | null;
  sectionBg: string | null;
  emblem: string | null;
  commander0: string | null;
  commander1: string | null;
  commander2: string | null;
  commander3: string | null;
  commander4: string | null;
  gallery: string[];
}
```

### 7.1 DTOs للـ API

**UpdateSiteImageDto** (PUT `/site/images`):
- جميع الحقول اختيارية ما عدا `gallery` يأتي كـ `string[]`

**UpdateSiteImageGalleryDto** (PUT `/site/images/gallery`):
- `gallery: string[]` — إجباري

---

## 8. Cache

- GET: يُخزَّن مؤقتاً لمدة 24 ساعة (TTL: `86400000` ms).
- PUT/DELETE: يتم مسح الكاش لضمان جلب البيانات المحدّثة.

---

## 9. أمان

- GET: عام — لا يحتاج توكن.
- PUT/DELETE: يحتاج `JWT` + دور `ADMIN`.
- Body parser منخفض بـ 100MB لاستيعاب Base64 الكبير.

---

## 10. ملفات التنفيذ

| الملف | المسار |
| ----- | ------ |
| Controller | `src/modules/site-images/site-images.controller.ts` |
| Service | `src/modules/site-images/site-images.service.ts` |
| Repository | `src/modules/site-images/site-images.repository.ts` |
| DTOs | `src/modules/site-images/dtos/site-images.dto.ts` |
| Response DTO | `src/modules/site-images/dtos/site-image-response.dto.ts` |
| Types | `src/modules/site-images/types/site-images.types.ts` |
