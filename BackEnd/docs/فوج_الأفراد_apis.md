# 📘 فوج الأفراد — API Documentation

**صفحة:** `/personnel` — `src/pages/Personnel.tsx`
**الباك:** Supabase (PostgreSQL + RPC). الـ Base URL هو `https://<SUPABASE_URL>/rest/v1` للـ REST و `/rest/v1/rpc/<func>` للدوال.
**Headers ثابتة لكل الطلبات:**

```
apikey: <SUPABASE_PUBLISHABLE_KEY>
Authorization: Bearer <SUPABASE_PUBLISHABLE_KEY>
Content-Type: application/json
Prefer: return=representation        // عند insert/update لو محتاج النتيجة
```

> ملاحظة: في الكود بنستخدم Supabase JS SDK، فالـ HTTP Layer مخفي. كل الأمثلة بالأسفل بتعرض النداء بـ JS + شكل الـ HTTP الناتج عشان الـ Backend Team تقدر تنفذها على Node.js/Django زي ما هي.

---

## 🗂️ فهرس

1. [Soldiers — الجنود](#1-soldiers)
2. [Bulk Update Soldiers](#2-bulk-update-soldiers)
3. [Add Soldier (Validated RPC)](#3-add-soldier-validated)
4. [Phases — المراحل/الدفعات](#4-phases)
5. [Create Phase (Validated RPC)](#5-create-phase)
6. [Delete Phase Cascade (RPC)](#6-delete-phase-cascade)
7. [Units & Sub-Units](#7-units--sub-units)
8. [Attendance Types](#8-attendance-types)
9. [Weapons / Specializations / Transfer Units](#9-lookups)

---

## 1) Soldiers

الجدول: `soldiers`. مفيش RLS مقيد (سياسة `soldiers_all` عامة).

### 1.1 GET قائمة كل الجنود

**JS:**

```ts
const { data } = await supabase.from("soldiers").select("*");
```

**HTTP:**

```
GET /rest/v1/soldiers?select=*
```

**Response (200):**

```json
[
  {
    "id": "uuid",
    "name": "أحمد محمد",
    "military_number": "12345",
    "registry_number": "98",
    "unit_id": "uuid|null",
    "sub_unit_id": "uuid|null",
    "barracks_id": "uuid|null",
    "phase_id": "uuid|null",
    "weapon": "آلي",
    "specialization": "سائق",
    "religion": "مسلم",
    "governorate": "القاهرة",
    "marital_status": "أعزب",
    "economic_status": "متوسط|null",
    "attendance": "حاضر",
    "secondary_attendance": "",
    "transfer_unit": "string|null",
    "transfer_date": "2026-01-10|null",
    "arrival_date": "2026-01-10|null",
    "created_at": "ISO"
  }
]
```

**Test:**

```bash
curl "$SUPABASE_URL/rest/v1/soldiers?select=*" \
  -H "apikey: $KEY" -H "Authorization: Bearer $KEY"
# توقع: status 200 + array
```

---

### 1.2 UPDATE جندي واحد

يتم بعد الـ edit dialog. لو حصل تحويل (`transfer_unit` متملي) الكلاينت بيمسح `sub_unit_id`/`barracks_id` تلقائياً (auto-eviction).

```ts
await supabase.from("soldiers").update({ name, attendance, ... }).eq("id", id);
```

**HTTP:**

```
PATCH /rest/v1/soldiers?id=eq.<UUID>
Body: { "name": "...", "attendance": "حاضر", "transfer_unit": null, ... }
```

**Validation backend لازمة:**

- `military_number` مفيهوش uniqueness check وقت الـ update هنا — لو تم تغييره تأكد من unique.
- لو `transfer_unit != null` اعمل `sub_unit_id = NULL, barracks_id = NULL`.

**Test:**

```bash
curl -X PATCH "$SUPABASE_URL/rest/v1/soldiers?id=eq.<UUID>" \
  -H "apikey: $KEY" -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" \
  -H "Prefer: return=representation" \
  -d '{"attendance":"غائب"}'
# توقع: 200 + الـ row المحدث
```

---

### 1.3 DELETE جندي

```ts
await supabase.from("soldiers").delete().eq("id", id);
```

```
DELETE /rest/v1/soldiers?id=eq.<UUID>
```

**ملاحظة backend:** لازم cascade delete من `medical_visits`, `fitness_tests`, `shooting_tests`, `dismissal_records`, `punishment_records`, `security_records`, `supply_distributions`, `soldier_social_records`, `literacy_enrollments` (+`literacy_progress`)، وتنظيف `soldier_ids` من `serum_records` و`blood_donation_records`. (موجودة في `delete_phase_cascade`.)

**Test:**

```bash
curl -X DELETE "$SUPABASE_URL/rest/v1/soldiers?id=eq.<UUID>" \
  -H "apikey: $KEY" -H "Authorization: Bearer $KEY"
# توقع: 204
```

---

## 2) Bulk Update Soldiers

RPC: `bulk_update_soldiers` — تحديث جماعي للحضور/الوحدة/الإسكان/الحالة الاقتصادية.

```ts
await callRpc("bulk_update_soldiers", {
  p_soldier_ids: ["uuid1", "uuid2"],
  p_attendance: "حاضر" | null,
  p_secondary_attendance: "string" | null,
  p_unit_id: "<uuid or '' or null>",
  p_sub_unit_id: "...",
  p_barracks_id: "...",
  p_economic_status: "مرتفع|متوسط|منخفض|''|null",
});
```

**HTTP:**

```
POST /rest/v1/rpc/bulk_update_soldiers
Body: { "p_soldier_ids": ["..."], "p_attendance": "حاضر", ... }
```

**Response:**

```json
{ "success": true, "updated": 12 }
```

**Errors:**

```json
{ "success": false, "error": "لم يتم تحديد جنود" }
```

**Validation/Logic backend:**

- الحقول اللي قيمتها `null` هتتعدى (مفيش تعديل).
- الحقول اللي قيمتها `""` هتعمل `NULL` (للـ UUIDs والاقتصادي).

**Test:**

```bash
curl -X POST "$SUPABASE_URL/rest/v1/rpc/bulk_update_soldiers" \
  -H "apikey: $KEY" -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" \
  -d '{"p_soldier_ids":["<UUID>"], "p_attendance":"حاضر"}'
# توقع: { "success": true, "updated": 1 }
```

---

## 3) Add Soldier (Validated)

RPC: `validate_add_soldier` — لازم يتنادي بدل `INSERT` مباشر عشان validation.

```ts
const result = await callRpc("validate_add_soldier", {
  p_name,
  p_military_number,
  p_registry_number,
  p_unit_id,
  p_weapon,
  p_religion,
  p_governorate,
  p_marital_status,
  p_phase_id,
  p_sub_unit_id,
  p_barracks_id,
  p_economic_status,
  p_attendance,
  p_specialization,
});
```

**HTTP:**

```
POST /rest/v1/rpc/validate_add_soldier
```

**Response success:**

```json
{ "success": true, "id": "uuid" }
```

**Response failure:**

```json
{ "success": false, "error": "الرقم العسكري مسجل مسبقاً" }
```

**Validations في الـ backend:**

- `name`, `military_number`, `registry_number` مطلوبين (trim + غير فارغين).
- `military_number` unique على مستوى جدول `soldiers`.
- الـ UUIDs `unit_id/phase_id/sub_unit_id/barracks_id` بتتعمل cast تلقائي لو string non-empty، غير كده NULL.
- Defaults: `religion='مسلم'`, `marital_status='أعزب'`, `attendance=''`.
- **Trigger:** بعد الإضافة الـ trigger `auto_create_security_record` بيدخل سجل `security_records` بحالة "غير متابع" تلقائياً.

**Test:**

```bash
curl -X POST "$SUPABASE_URL/rest/v1/rpc/validate_add_soldier" \
  -H "apikey: $KEY" -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" \
  -d '{"p_name":"تجربة","p_military_number":"TEST-001","p_registry_number":"1"}'
# توقع: { "success": true, "id": "..." }
# كرر نفس النداء → { "success": false, "error": "الرقم العسكري مسجل مسبقاً" }
```

---

## 4) Phases

الجدول: `phases`. الفلتر العام للصفحة بيعتمد على `selectedPhaseId`.

### 4.1 GET كل الدفعات

```ts
await supabase.from("phases").select("*");
```

```
GET /rest/v1/phases?select=*
```

**Row:** `{ id, name, year, status: "active"|"ended", expected_count, ended_at, created_at }`

### 4.2 تحديث expected_count

```ts
await supabase.from("phases").update({ expected_count: 250 }).eq("id", id);
```

```
PATCH /rest/v1/phases?id=eq.<UUID>
Body: { "expected_count": 250 }
```

### 4.3 إنهاء/إعادة فتح دفعة

```ts
// end
await supabase
  .from("phases")
  .update({ status: "ended", ended_at: new Date().toISOString() })
  .eq("id", id);
// reopen
await supabase.from("phases").update({ status: "active", ended_at: null }).eq("id", id);
```

**Backend rule:** الحد الأقصى دفعتين `active` (مفروض في `create_phase_if_allowed`)، فالـ reopen ممكن يكسر القاعدة دي — يفضّل التحقق قبل الـ update.

**Test reopen:**

```bash
curl -X PATCH "$SUPABASE_URL/rest/v1/phases?id=eq.<UUID>" \
  -H "apikey: $KEY" -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" \
  -d '{"status":"active","ended_at":null}'
```

---

## 5) Create Phase (Validated)

RPC: `create_phase_if_allowed`.

```ts
await callRpc("create_phase_if_allowed", {
  p_name: "الأولى",
  p_year: "2026",
  p_expected_count: 200,
});
```

**Response:**

```json
{ "success": true, "id": "uuid" }
```

**Errors:**

- `لا يمكن فتح أكثر من مرحلتين في نفس الوقت` (حد أقصى 2 active)
- `هذه الدفعة موجودة بالفعل في نفس السنة` (unique على name+year)

**Test:**

```bash
curl -X POST "$SUPABASE_URL/rest/v1/rpc/create_phase_if_allowed" \
  -H "apikey: $KEY" -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" \
  -d '{"p_name":"تجربة","p_year":"2099","p_expected_count":10}'
```

---

## 6) Delete Phase Cascade

RPC: `delete_phase_cascade` — مدمر، بيمسح الدفعة + كل جنودها + كل سجلاتهم في كل الجداول.

```ts
await callRpc("delete_phase_cascade", { p_phase_id: id });
```

**Response:**

```json
{ "success": true, "deleted_soldiers": 124 }
```

**Errors:** `معرف المرحلة مطلوب` / `المرحلة غير موجودة`.

**Test:** استخدم phase تجريبي فاضي قبل ما تجرب على ريل داتا.

---

## 7) Units & Sub-Units

الجداول: `units`, `sub_units`. تستخدم في dropdowns (عرض اسم الوحدة، فلتر، نقل).

### GET الوحدات

```ts
await supabase.from("units").select("*");
await supabase.from("sub_units").select("*");
```

```
GET /rest/v1/units?select=*
GET /rest/v1/sub_units?select=*
```

> الإضافة/التعديل/الحذف بيتم من صفحة الإدارة، مش Personnel.

---

## 8) Attendance Types

جدول: `attendance_types` — أنواع الحضور القابلة للتخصيص (تاني attendance، الألوان، affects_strength).

### 8.1 GET

```ts
await supabase.from("attendance_types").select("*").order("sort_order");
```

```
GET /rest/v1/attendance_types?select=*&order=sort_order.asc
```

**Row:** `{ id, name, affects_strength, color, sort_order, created_at }`

### 8.2 INSERT

```ts
await supabase.from("attendance_types").insert({
  name: "تكليف خارجي",
  affects_strength: false,
  color: "#6b7280",
  sort_order: 5,
});
```

```
POST /rest/v1/attendance_types
Body: { "name":"...", "affects_strength":false, "color":"#hex", "sort_order":0 }
```

### 8.3 PATCH / DELETE

```
PATCH /rest/v1/attendance_types?id=eq.<UUID>
DELETE /rest/v1/attendance_types?id=eq.<UUID>
```

**Logic clientside:** لو نوع الحضور `affects_strength=true` بيتحسب في القوة الفعلية (Leader stats).

**Test:**

```bash
curl -X POST "$SUPABASE_URL/rest/v1/attendance_types" \
  -H "apikey: $KEY" -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" \
  -H "Prefer: return=representation" \
  -d '{"name":"اختبار","affects_strength":false,"color":"#999","sort_order":99}'
```

---

## 9) Lookups

جداول مفاتيح القيم: `weapons`, `specializations`, `transfer_units`. كلها بنفس الشكل: `{ id, name, created_at }`.

### Pattern موحد

```ts
// GET
await supabase.from("weapons").select("name");
// ADD
await supabase.from("weapons").insert({ name: "آلي" });
// REMOVE (by name)
await supabase.from("weapons").delete().eq("name", "آلي");
```

```
GET    /rest/v1/weapons?select=name
POST   /rest/v1/weapons              { "name": "آلي" }
DELETE /rest/v1/weapons?name=eq.آلي
```

نفس الكلام لـ `specializations` و `transfer_units`.

**ملاحظة backend:** مفيش UNIQUE constraint على `name` حالياً — يفضّل تضيفه عشان متبقاش تكرارات.

**Test:**

```bash
curl -X POST "$SUPABASE_URL/rest/v1/weapons" \
  -H "apikey: $KEY" -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" \
  -d '{"name":"تجربة-سلاح"}'

curl -X DELETE "$SUPABASE_URL/rest/v1/weapons?name=eq.تجربة-سلاح" \
  -H "apikey: $KEY" -H "Authorization: Bearer $KEY"
```

---

## 🔁 ملخص الـ RPC اللي لازم تتنفذ على الباك الجديد (Node.js/Django)

| RPC                       | الدور         | Validation                                     |
| ------------------------- | ------------- | ---------------------------------------------- |
| `validate_add_soldier`    | إضافة جندي    | name/mil_num/reg_num required + mil_num unique |
| `bulk_update_soldiers`    | تحديث جماعي   | null = skip, '' = NULL                         |
| `create_phase_if_allowed` | إضافة دفعة    | max 2 active, unique(name,year)                |
| `delete_phase_cascade`    | حذف دفعة كامل | cascade لكل الجداول                            |

## 🔔 Triggers

| Trigger                       | Event                    | الفعل                                        |
| ----------------------------- | ------------------------ | -------------------------------------------- |
| `auto_create_security_record` | AFTER INSERT ON soldiers | يضيف صف `security_records` بحالة "غير متابع" |

---

## ✅ Smoke Test سريع للصفحة كلها

```bash
# 1. اعرض الجنود
curl "$SUPABASE_URL/rest/v1/soldiers?select=id,name,military_number&limit=3" -H "apikey: $KEY" -H "Authorization: Bearer $KEY"
# 2. اعرض الدفعات
curl "$SUPABASE_URL/rest/v1/phases?select=*" -H "apikey: $KEY" -H "Authorization: Bearer $KEY"
# 3. أنواع الحضور
curl "$SUPABASE_URL/rest/v1/attendance_types?select=*" -H "apikey: $KEY" -H "Authorization: Bearer $KEY"
# 4. الـ Lookups
curl "$SUPABASE_URL/rest/v1/weapons?select=name" -H "apikey: $KEY" -H "Authorization: Bearer $KEY"
```
