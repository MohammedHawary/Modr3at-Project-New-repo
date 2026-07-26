# واجهة صور الموقع (Site Images API)

توثيق APIs إدارة صور الصفحة الرئيسية (Base64 data URLs) — تُستخدم من صفحة الأدمن (`/admin` → تعديل العناوين).

---

## 1. نظرة عامة

جدول `site_images` يخزّن كل صور الموقع كـ JSON في صف واحد ثابت (`id = 1`). الصور تُخزَّن كـ **Base64 data URLs** داخل الـ JSON (وليس كملفات).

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

```ts
{
  heroDark: null,
  heroLight: null,
  trainingCenter: null,
  sectionBg: null,
  emblem: null,
  commander0: null,
  commander1: null,
  commander2: null,
  commander3: null,
  commander4: null,
  gallery: [],
}
```

---

## 3. Database Schema

```sql
CREATE TABLE public.site_images (
  id     INTEGER PRIMARY KEY DEFAULT 1,
  images JSONB   NOT NULL DEFAULT '{}'::jsonb
);
```

---

## 4. APIs

| Method | Endpoint                      | الصلاحية | الوصف                      | Body / Response                     |
| ------ | ----------------------------- | -------- | -------------------------- | ----------------------------------- |
| GET    | `/api/v1/site/images`         | عام      | جلب كل الصور               | Response: `SiteImages` JSON         |
| PUT    | `/api/v1/site/images`         | ADMIN    | تحديث صورة واحدة أو أكثر   | Body: `Partial<SiteImages>` (merge) |
| PUT    | `/api/v1/site/images/gallery` | ADMIN    | استبدال معرض الصور بالكامل | Body: `{ gallery: string[] }`       |
| DELETE | `/api/v1/site/images`         | ADMIN    | استعادة القيم الافتراضية   | —                                   |

### 4.1 GET `/api/v1/site/images`

جلب كل الصور. عام (لا يحتاج توكن).

**Response `200 OK`**:

```json
{
  "id": 1,
  "images": {
    "heroDark": "data:image/png;base64,...",
    "heroLight": null,
    "emblem": "data:image/png;base64,...",
    "gallery": ["data:image/png;base64,..."]
  }
}
```

### 4.2 PUT `/api/v1/site/images`

تحديث صورة واحدة أو أكثر (دمج مع القيم الحالية). يحتاج ADMIN.

**Request Body** (أي حقل اختياري):

```json
{
  "heroDark": "data:image/png;base64,...",
  "emblem": "data:image/png;base64,..."
}
```

**Response `200 OK`**: كائن `SiteImages` محدّث.

### 4.3 PUT `/api/v1/site/images/gallery`

استبدال معرض الصور بالكامل. يحتاج ADMIN.

**Request Body**:

```json
{
  "gallery": ["data:image/png;base64,..."]
}
```

### 4.4 DELETE `/api/v1/site/images`

استعادة كل الصور إلى القيم الافتراضية (كلها `null` عدا `gallery: []`). يحتاج ADMIN.

**Response `200 OK`**: كائن `SiteImages` بالقيم الافتراضية.

---

## 5. Prisma Schema

```prisma
/// صور الصفحة الرئيسية (Base64 data URLs) — صف واحد ثابت id=1
model SiteImages {
  id     Int  @id @default(1)
  images Json @default("{}")

  @@map("site_images")
}
```

---

## 6. TypeScript Types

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

### 6.1 DTOs للـ API

**UpdateSiteImageDto** (PUT `/site/images`):

- جميع الحقول اختيارية ما عدا `gallery` يأتي كـ `string[]`

**UpdateSiteImageGalleryDto** (PUT `/site/images/gallery`):

- `gallery: string[]` — إجباري

---

## 7. Cache

- GET: يُخزَّن مؤقتاً لمدة 24 ساعة (TTL: `86400000` ms).
- PUT/DELETE: يتم مسح الكاش لضمان جلب البيانات المحدّثة.

---

## 8. أمان

- GET: عام — لا يحتاج توكن.
- PUT/DELETE: يحتاج `JWT` + دور `ADMIN`.
- Body parser منخفض بـ 100MB لاستيعاب Base64 الكبير.

---

## 9. ملفات التنفيذ

| الملف        | المسار                                                    |
| ------------ | --------------------------------------------------------- |
| Controller   | `src/modules/site-images/site-images.controller.ts`       |
| Service      | `src/modules/site-images/site-images.service.ts`          |
| Repository   | `src/modules/site-images/site-images.repository.ts`       |
| DTOs         | `src/modules/site-images/dtos/site-images.dto.ts`         |
| Response DTO | `src/modules/site-images/dtos/site-image-response.dto.ts` |
| Types        | `src/modules/site-images/types/site-images.types.ts`      |
