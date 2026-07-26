# أدوار المستخدمين في النظام (User Roles)

النظام يحتوي على **13 دور** مختلف، كل دور له صلاحيات وصفحة خاصة بيه. الأدوار متخزنة في جدولين:

- `system_users` → الأدوار العامة على مستوى المركز كله
- `unit_users` → مستخدمين مرتبطين بوحدة معينة (`unit_id`)

التوجيه التلقائي بيتم في `src/pages/Index.tsx` عبر `roleRoutes`، والحماية في `src/App.tsx` عبر `Protected*` components.

---

## 1. `admin` — مدير النظام

- **المسار:** `/admin`
- **الجدول:** `system_users`
- **الوصف:** المسؤول الأعلى. يتحكم في كل حاجة.
- **الصلاحيات:**
  - إدارة الوحدات والكتائب والعنابر (`UnitsManager`)
  - إدارة المستخدمين (إضافة/تعديل/حذف system_users و unit_users)
  - تعديل محتوى الموقع (`SiteContentEditor`) والصور (`ImagesEditor`)
  - تعديل ألوان الثيم العام (`ThemeColorsEditor`)
  - إدارة المراحل/الدفعات (`Phases`)
  - الوصول لكل الإحصائيات

## 2. `personnel` — فوج الأفراد الرئيسي

- **المسار:** `/personnel`
- **الجدول:** `system_users`
- **الوصف:** المسؤول عن كل الجنود في المركز كله (مش وحدة معينة).
- **الصلاحيات:**
  - إضافة/تعديل/حذف الجنود
  - استيراد Excel (smart-update via Mil ID)
  - تحويل الجنود بين الوحدات (`Transfer Management`)
  - تحديد التمامات الرئيسية والفرعية
  - تخصيص الأسلحة والتخصصات

## 3. `unit` — فوج أفراد الوحدة

- **المسار:** `/unit`
- **الجدول:** `unit_users` (مرتبط بـ `unit_id`)
- **الوصف:** نفس صلاحيات `personnel` بس **محصور على وحدة واحدة فقط**.
- **الصلاحيات:**
  - إدارة جنود وحدته فقط
  - إدارة عنابر وحمامات الوحدة
  - رماية وتموين الوحدة (معزولين per unit)
  - استيراد Excel للوحدة

## 4. `medical` — الإدارة الطبية

- **المسار:** `/medical`
- **الجدول:** `system_users`
- **الوصف:** مسؤول العيادة والرعاية الطبية.
- **الصلاحيات:**
  - تسجيل زيارات العيادة (`medical_visits`)
  - العيادة الداخلية = بوابة إجبارية للتحويل
  - تسجيل الإعفاءات (`dismissal_records`)
  - تسجيل الأمصال والتطعيمات (`serum_records`)
  - تسجيل التبرع بالدم (`blood_donation_records`)
  - استيراد Excel للجلسات الجماعية
  - إعدادات العيادات (`medical_settings`)

## 5. `security` — الأمن والمتابعة

- **المسار:** `/security`
- **الجدول:** `system_users`
- **الوصف:** متابعة الحالة الأمنية للجنود.
- **الصلاحيات:**
  - تحديث `security_records` (متابع/غير متابع/تحت المتابعة)
  - الجنود الجدد بياخدوا تلقائياً "غير متابع" (trigger)
  - إضافة ملاحظات أمنية

## 6. `fitness` — اللياقة البدنية

- **المسار:** `/fitness`
- **الجدول:** `system_users`
- **الوصف:** اختبارات اللياقة (3 كم، ضغط، عقلة، بطن).
- **الصلاحيات:**
  - تسجيل `fitness_tests`
  - حساب النسب تلقائي (3km = 50% weight)
  - تصنيف A/B/C
  - مقارنات Sparkline

## 7. `shooting` — الرماية

- **المسار:** `/shooting`
- **الجدول:** `system_users`
- **الوصف:** اختبارات الرماية على مستوى المركز كله.
- **الصلاحيات:**
  - تسجيل `shooting_tests`
  - إدارة `shooting_types` (أنواع الاختبارات + score_ranges)
  - متوسط تقييم الوحدات

## 8. `supplies` — التموين

- **المسار:** `/supplies`
- **الجدول:** `system_users`
- **الوصف:** توزيع الأصناف على الجنود.
- **الصلاحيات:**
  - إدارة `supply_items`
  - تسجيل `supply_distributions`
  - توزيعات جماعية

## 9. `viewer` — مستخدم عاده (استعلام فقط)

- **المسار:** `/viewer`
- **الجدول:** `system_users`
- **الوصف:** **Read-only**. بس بيدور على جنود بالاسم/الرقم العسكري/رقم السجل.
- **الصلاحيات:**
  - بحث + عرض بيانات أساسية (الوحدة/الجناح/العنبر/المحافظة)
  - **لا يستطيع** التعديل أو الإضافة أو الحذف

## 10. `leader` — المنصة التحليلية للقائد

- **المسار:** `/leader`
- **الجدول:** `system_users`
- **الوصف:** Dashboard تحليلية للجنود النشطين فقط.
- **الصلاحيات:**
  - عرض إحصائيات (Pagination 10/page)
  - بناء Custom Stats (`CustomSectionBuilder`)
  - تخصيص الكروت والجداول والملف الشخصي
  - متوسطات يومية وحسابات القوة الفعلية

## 11. `leader2` — شاشة TV للقائد

- **المسار:** `/leader2`
- **الجدول:** `system_users`
- **الوصف:** Dashboard مُحسَّنة للعرض على شاشات TV.
- **الصلاحيات:**
  - عرض فقط (read-only)
  - خط كبير، خلفية داكنة، Auto-rotate

## 12. `literacy` — محو الأمية

- **المسار:** `/literacy`
- **الجدول:** `system_users`
- **الوصف:** متابعة برامج محو الأمية.
- **الصلاحيات:**
  - إدارة `literacy_courses`
  - تسجيل الجنود (`literacy_enrollments`)
  - تسجيل التقدم عبر 7 خطوات (`literacy_progress`)
  - LineChart للتقدم

## 13. `social` — الشؤون الاجتماعية

- **المسار:** `/social`
- **الجدول:** `system_users`
- **الوصف:** متابعة الحالات الاجتماعية للجنود.
- **الصلاحيات:**
  - إدارة `social_status_types`
  - تسجيل `soldier_social_records`
  - SocialOverview للحالات الحرجة

---

## ملخص جدول الصلاحيات

| الدور     | الجدول       | المسار     | النطاق     | كتابة    |
| --------- | ------------ | ---------- | ---------- | -------- |
| admin     | system_users | /admin     | كل النظام  | ✅       |
| personnel | system_users | /personnel | كل الوحدات | ✅       |
| unit      | unit_users   | /unit      | وحدة واحدة | ✅       |
| medical   | system_users | /medical   | طبي        | ✅       |
| security  | system_users | /security  | أمني       | ✅       |
| fitness   | system_users | /fitness   | لياقة      | ✅       |
| shooting  | system_users | /shooting  | رماية      | ✅       |
| supplies  | system_users | /supplies  | تموين      | ✅       |
| viewer    | system_users | /viewer    | بحث        | ❌       |
| leader    | system_users | /leader    | تحليلات    | ✅ تخصيص |
| leader2   | system_users | /leader2   | TV         | ❌       |
| literacy  | system_users | /literacy  | محو أمية   | ✅       |
| social    | system_users | /social    | اجتماعي    | ✅       |

---

## ملاحظات مهمة

1. **Auto-logout:** بعد ساعة من عدم النشاط (في `AuthContext`).
2. **Smart Login Redirect:** زر تسجيل الدخول بيتحول تلقائياً لـ "Dashboard" لو المستخدم متسجل.
3. **Theme Preferences:** كل مستخدم له ثيم شخصي محفوظ في `user_theme_preferences`.
4. **Password Hashing:** كل كلمات السر hashed bcrypt server-side عبر `crypt()`.
5. **Login:** عبر RPC function `verify_login` (بتشيك الجدولين system_users و unit_users).
