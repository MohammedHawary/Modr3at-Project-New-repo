# Site Images API — Frontend Guide

## Base URL

```
http://<server>:3002/api/v1
```

Static files served at `http://<server>:3002/assets/images/` and `http://<server>:3002/uploads/`.

---

## GET `/site/images` — Fetch all images

Public, no auth needed.

**Response:**
```json
{
  "id": 1,
  "images": {
    "heroDark": "/assets/images/hero-military.jpg",
    "heroLight": "/assets/images/hero-bg-light.jpg",
    "trainingCenter": "/assets/images/training-center.jpg",
    "sectionBg": "/assets/images/section-bg-texture.jpg",
    "emblem": "/assets/images/military-emblem.png",
    "commander0": "/assets/images/commander-0.jpg",
    "commander1": "/assets/images/commander-1.jpg",
    "commander2": null,
    "commander3": null,
    "commander4": null,
    "gallery": [
      "/assets/images/gallery/gallery-1.jpg",
      "/assets/images/gallery/gallery-2.jpg",
      "... up to gallery-12.jpg"
    ]
  }
}
```

### Displaying in React

```tsx
const { data } = await axios.get("/api/v1/site/images");
const imgs = data.images;

<img src={imgs.heroDark} alt="Hero" />
<img src={imgs.emblem} alt="Emblem" />
<img src={imgs.commander0} alt="Commander 1" />
{imgs.gallery.map((url, i) => <img key={i} src={url} />)}
```

If the field is `null`, no default image exists — handle gracefully (hide or show placeholder).

### Fallback Behavior

Any image field that is `null` in the database is automatically replaced with the default server path (e.g., `/assets/images/hero-military.jpg`). This happens on the backend so the frontend always receives a valid URL or `null` for fields with no default.

**Fields with no default** return `null`:
- `commander2`, `commander3`, `commander4`

---

## PUT `/site/images` — Update images (Admin)

**Auth:** Requires Bearer token + ADMIN role.

**Body** (all fields optional):
```json
{
  "heroDark": "/uploads/custom-hero.jpg",
  "emblem": "/uploads/custom-emblem.png"
}
```

### Upload Flow (all image fields)

```
1. POST /upload/image (multipart/form-data) → { path: "/uploads/abc123.jpg" }
2. PUT /site/images { heroDark: "/uploads/abc123.jpg" }
```

```tsx
// Step 1: Upload
const form = new FormData();
form.append("file", fileInput.files[0]);
const { data } = await axios.post("/api/v1/upload/image", form, {
  headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" },
});
// data.path === "/uploads/abc123.jpg"

// Step 2: Update site image
await axios.put("/api/v1/site/images",
  { heroDark: data.path },
  { headers: { Authorization: `Bearer ${token}` } }
);
```

---

## PUT `/site/images/gallery` — Replace gallery (Admin)

**Body:**
```json
{
  "gallery": ["/uploads/img1.jpg", "/uploads/img2.jpg"]
}
```

### Workflow

```
1. Get current images:        GET /site/images
2. Upload new gallery image:  POST /upload/image → { path: "/uploads/new.jpg" }
3. Merge with existing:       [...currentGallery, "/uploads/new.jpg"]
4. Replace gallery:           PUT /site/images/gallery { gallery: merged }
```

```tsx
const { data } = await axios.get("/api/v1/site/images");
const existing = data.images.gallery;
const merged = [...existing, "/uploads/new.jpg"];
await axios.put("/api/v1/site/images/gallery",
  { gallery: merged },
  { headers: { Authorization: `Bearer ${token}` } }
);
```

---

## DELETE `/site/images` — Reset to defaults (Admin)

Restores all fields to the server default paths (`/assets/images/...`). Nothing needs to change on the frontend — next GET returns the defaults.

---

## Image URLs in `<img>` tags

All paths are relative URLs (`/assets/images/...`, `/uploads/...`). Use them directly:

```tsx
// Same origin
<img src="/assets/images/hero-military.jpg" />

// Cross-origin
<img src={`${API_BASE}/assets/images/hero-military.jpg`} />

// From API response (recommended)
<img src={imgs.heroDark} />
```

The browser resolves relative paths against the current origin. If frontend is on a different port/domain than the API, prepend the API base URL.

---

## TypeScript Types

```ts
interface SiteImages {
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

interface ApiResponse {
  id: number;
  images: SiteImages;
}
```
