# Medical Page — Frontend Functional Specification

This document describes the current behaviour of the `/medical` page (file: `src/pages/Medical.tsx`) so a different backend can be plugged in without changing the user experience. It is UI/UX-focused. Data operations are described only as logical needs.

All Arabic strings are quoted verbatim as they appear in the UI.

---

## Global page structure

- RTL layout (`dir="rtl"`).
- Two-column layout: a fixed right-side sidebar (Arabic RTL puts the sidebar on the right in the visual RTL flow; in the DOM it uses `w-64` `border-l`, sticky, full height) and a main content area on the left.
- Sticky top header inside the main area with:
  - Section title (icon + Arabic label of the active tab).
  - A Year + Batch (Phase) selector on the far side of the header. Two `<select>` boxes labelled `"السنة:"` and `"الدفعة:"`. Batch options show `phase.name` with `" (منتهية)"` appended when `phase.status === "ended"`.
  - Header sub-title differs per active tab: `"كل الحالات"`, `"الإحصائيات"`, `"الإعدادات"`, `"المصل"`, `"التبرع بالدم"`, `"عيادة داخلية"`, `"عيادة خارجية"`, `"عيادة طوارئ"`, `"عيادة لجنة عليا (رفت)"`.
- Sidebar header: icon Stethoscope, title `"الطبية"`, subtitle `"إدارة العيادات والكشوفات"`.
- Sidebar nav items (in order): `"الكل"`, `"داخلية"`, `"خارجية"`, `"طوارئ"`, `"لجنة عليا"`, `"المصل"`, `"التبرع بالدم"`, `"الإحصائيات"`, `"الإعدادات"`.
- Every sidebar item except `"الإحصائيات"` and `"الإعدادات"` shows a right-side count badge:
  - `"الكل"` badge = `visits.length + dismissals.length`.
  - `"لجنة عليا"` badge = `dismissals.length`.
  - `"المصل"` badge = `serumRecords.length`.
  - `"التبرع بالدم"` badge = `bloodDonations.length`.
  - Other clinics badge = number of visits whose `clinic` equals that tab.
- Sidebar footer: `"الصفحة الرئيسية"` navigates to `/`; `"تسجيل الخروج"` calls logout then navigates to `/`.
- Switching a sidebar tab resets pagination (`page = 1`) and clears `searchQuery`.
- Global phase filter: all data operations use `phaseSoldiers = soldiers.filter(s => !selectedPhaseId || s.phaseId === selectedPhaseId)`. Any soldier not in the current phase is invisible/unresolvable and appears as `"غير معروف"` in name lookups.

Shared derived data:
- `visits` (all clinical visits across all clinics).
- `dismissals` (لجنة عليا committee scheduled records).
- `serumRecords` (vaccination/serum sessions).
- `bloodDonations` (blood donation sessions).
- `settings` from `useMedicalSettings`: `specialties`, `hospitals`, `visitResults`, `dismissalReasons`, `dismissalResults`, `serumTypes`. `dismissalResults` always contains the two fixed values `"لائق"` and `"غير لائق"` (removable-blocked).
- Autocomplete `<datalist>`s built client-side from all visits: `procedureOptions` (distinct `procedure` values) and `medicalStatusOptions` (distinct `medicalStatus` values). Used as suggestions inside every input with `list="procedure-options"` / `list="medical-status-options"`.

---

## Tab: الكل (Unified view)

- Purpose
- Single unified list of every medical record (visits + committee dismissals) for the active phase.
- Lets user scan the medical state of any soldier regardless of which clinic touched them.

- Main layout
- Toolbar row with: free-text search input, unit filter select, clinic filter select, result filter select, and a `"مسح الفلاتر"` button that appears when any filter is set.
- Counter line: `"إجمالي: <N> سجل"`.
- Data table with 9 columns.
- Table footer: page-size selector `10 / 25 / 50 / 100 صف`, `"صفحة X من Y"` label, prev/next arrows, and 5-page window numeric buttons.

- Exact controls
- Search input: placeholder `"بحث بالاسم أو الرقم العسكري أو التشخيص..."`.
- Select `"كل الوحدات"`: first option `"كل الوحدات"`, then one option per unit.
- Select `"كل العيادات"`: first option `"كل العيادات"`, then `"داخلية"`, `"خارجية"`, `"طوارئ"`, and `"لجنة عليا (رفت)"` (label uses parenthesised note).
- Select result: options `"الكل"`, `"بدون نتيجة (معلق)"`, `"بنتيجة"`.
- Ghost button `"مسح الفلاتر"` (destructive text color) resets all filters and search and `page = 1`.
- Table headers (right-aligned RTL): `"الجندي"`, `"الرقم العسكري"`, `"الوحدة"`, `"العيادة"`, `"التشخيص"`, `"العلاج / النتيجة"`, `"الإجراء المتخذ"`, `"التاريخ"`, `"عرض"` (16px wide).
- Clinic chip inside table: color-coded (`داخلية` blue, `خارجية` emerald, `طوارئ` red, `لجنة عليا` amber).
- Result column shows either the textual result, or a `"معلق"` amber chip if pending, or `—` otherwise.
- Row eye icon opens the Soldier History dialog for that soldier.
- Empty-state cell text: `"لا توجد سجلات طبية"`.

- User actions
- Changing any filter resets `page = 1` and reruns filtering in the client.
- Row-level eye button sets `historySoldierId`, opening the shared Soldier History dialog. No inline edit/delete here.

- Data behavior
- Union of `visits` (typed `visit`) and `dismissals` (typed `dismissal`).
- Filters (applied in order): unit → clinic → result → free-text search.
- Result filter semantics: `pending` = (visit in `خارجية`/`لجنة عليا` clinic with no `treatment`) OR (dismissal with no or `pending` result). `done` = opposite.
- Sort: descending by `max(date, createdAt)`.
- Dedupe: after sorting, only the latest record per `soldierId` remains. This is deliberate — the tab is a per-soldier latest-state view.
- Pagination: `page` + `pageSize` (default 10) applied client-side.
- The `"إجمالي: N سجل"` counter reflects the deduped, filtered list (i.e. distinct soldiers), which can be misleading vs raw record count.

- Import/export behavior
- None from this tab.

- Dialogs and modals
- Soldier History dialog (shared, see "Shared" section below).

- Edge cases
- If no phase is selected, `phaseSoldiers` collapses to all soldiers (no phase filter), so names still resolve.
- Soldiers deleted or from other phases show as `"غير معروف"` for name and empty for military number/unit.
- Since rows dedupe per soldier, a soldier with a `لجنة عليا` dismissal and a `داخلية` visit will only show once (the latest by date).

- Backend-facing operation summary
- list visits, list dismissals, list units, list soldiers for current phase, list phases.

---

## Tab: داخلية (Internal clinic — the gateway clinic)

- Purpose
- Log daily internal clinic visits. This clinic is the mandatory gateway: transfers to `خارجية`, `طوارئ`, or `لجنة عليا` are created from here.
- Also referenced as the "auto-create referral placeholder" source.

- Main layout
- Toolbar (single row): search input, `"تسجيل كشف"` primary button (opens Quick Add dialog), `"تصدير Excel"`, `"تحميل نموذج"`, `"رفع Excel"`.
- Table with 9 columns.
- Table footer pagination identical to الكل but with `10 / 25 / 50` page sizes.

- Exact controls
- Search input placeholder: `"بحث في الكشوفات..."`.
- Button `"تسجيل كشف"` (Plus + Stethoscope icons) opens the Quick Add dialog.
- Button `"تصدير Excel"` exports current filtered `clinicVisits` (see below).
- Button `"تحميل نموذج"` downloads the visits import template (see Import/export).
- Button `"رفع Excel"` triggers a hidden `<input type="file" accept=".xlsx,.xls">`.
- Table headers: `"الجندي"`, `"الرقم"`, `"الوحدة"`, `"التاريخ"`, `"العيادة"`, `"النتيجة"`, `"الإجراء المتخذ"`, `"ملاحظات"`, blank (delete button column, 12px wide).
- Soldier cell is a button with History icon that opens Soldier History dialog; a small badge `"+N"` shows when the soldier has more than one internal visit.
- Row action: delete only (ghost trash button). Confirmation description: `"هل أنت متأكد من حذف هذه الزيارة؟"`.
- Empty state: `"لا توجد كشوفات"`.

- Quick Add dialog (Internal)
- Title: `"تسجيل كشف جديد"` + helper `"(اختر الجندي → التشخيص → Enter)"`.
- Soldier search input `"ابحث عن جندي بالاسم أو الرقم العسكري..."`, min 2 chars, results limited to 8.
- After a soldier is picked, a "chip" replaces the search showing name + military number + a red X to clear.
- "Mini history" line appears if soldier has past visits, showing up to 3 chips of `"<clinic> • <diagnosis excerpt> (<date>)"`. `"+N عرض الكل"` opens full history dialog.
- Grid fields:
  - Select `"العيادة *"` (specialty) options from `settings.specialties`.
  - Select `"النتيجة *"` from `settings.visitResults`.
  - Select `"المستشفى (اختياري)"` from `settings.hospitals`.
  - Select `"تحويل إلى عيادة (اختياري)"` options: none, `"↪ تحويل إلى عيادة خارجية"`, `"↪ تحويل إلى طوارئ"`, `"↪ تحويل إلى لجنة عليا"`.
  - If a referral is chosen: a date input for `"referral date"` replaces `"الإجراء المتخذ..."` input, and a blue info banner appears: `"الإجراء: تحويل إلى <clinic> يوم dd/mm/yyyy"`.
  - Input `"الموقف الطبي..."` (autocomplete via datalist).
- Footer: `"حفظ الكشف"` primary (disabled unless soldierId + diagnosis set), `"إلغاء"` outline. Enter on Notes triggers save if valid.
- On save:
  - Adds a new visit with `clinic = "داخلية"`, `date = today`.
  - Derives `referredTo`: from the explicit select, or by scanning `procedure`/`medicalStatus` text for the trigger `"تحويل"` combined with `"خارجية"`/`"طوارئ"`/`"لجنة"`. If matched, sets `referredTo` accordingly.
  - Sets `procedure = "تحويل إلى <clinic> يوم <YYYY/MM/DD>"` when a referral is used.
  - If a referral is created AND a referral date is provided, auto-creates a placeholder record:
    - For `"لجنة عليا"`: creates a dismissal with `scheduledDate = referralDate`, `reason = diagnosis || "تحويل من العيادة الداخلية"`.
    - Otherwise: creates a new visit with `clinic = referralClinic`, `date = referralDate`, empty diagnosis/treatment/notes.
  - Toast: `"✓ تم تسجيل الكشف وتحويل إلى <clinic>"` or `"✓ تم تسجيل الكشف"`.
  - Resets all quick fields, closes the dialog, refocuses `quick-soldier-search`.
- Validation error toast: title `"خطأ"`, description `"اختر الجندي واكتب التشخيص"`.

- Data behavior
- `clinicVisits` = visits with `clinic === "داخلية"`, filtered by `searchQuery` against name, military number, or diagnosis; sorted by `max(date, createdAt)` desc; deduped keeping only the latest per soldier.
- `clinicVisitCounts` counts total internal visits per soldier (for the `+N` badge).
- Because of dedupe, only the latest entry per soldier is shown in the table.

- Import/export behavior
- Template file name: `"نموذج_كشوفات_طبية.xlsx"`, sheet `"كشوفات"`. Headers row + 1 example row:
  - `"الرقم العسكري"`, `"العيادة"`, `"التاريخ"`, `"التشخيص"`, `"النتيجة"`, `"ملاحظات"`.
  - Example: `123456, داخلية, <today>, باطنة, راحة يوم, ""`.
- Import reads the first sheet, one visit per row.
- For each row: military number must resolve to a soldier in `phaseSoldiers`; `clinic` must be one of the four valid clinics; `date` and `diagnosis` are mandatory; missing/invalid → row is skipped and counted as error.
- Toast: `"تم استيراد <added> كشف"` with description `"<errors> صف بهم أخطاء"` (destructive variant if any errors).
- File read failure toast: `"خطأ في قراءة الملف"`.
- Export button (this tab) exports the currently displayed `clinicVisits` (i.e. deduped) into `"كشوفات_داخلية_<date>.xlsx"`, sheet `"كشوفات"`, columns:
  - `"م"`, `"الجندي"`, `"الرقم العسكري"`, `"الوحدة"`, `"العيادة"`, `"التاريخ"`, `"التشخيص"`, `"النتيجة"`, `"ملاحظات"`.
- Export empty-state toast: `"لا يوجد بيانات للتصدير"`.

- Edge cases
- Auto-referral placeholder creates real visit/dismissal rows; they can appear in other tabs immediately.
- Because داخلية view is deduped per soldier, multiple visits are hidden behind a `+N` counter — user must open history to see them.

- Backend-facing operations
- list visits (all — filtered in client), create visit, delete visit, list settings dropdown values, load phase soldiers, bulk-import from Excel, plus optionally create linked placeholder visit or dismissal in the target clinic.

---

## Tab: خارجية (External clinic — two-step workflow)

- Purpose
- Two-step "send-out then return-with-result" workflow for referrals to external hospitals.
- Enforces the rule that a soldier must have an active internal-clinic referral to خارجية before an external visit can be scheduled.

- Main layout
- Toolbar row: search input, `"جدولة كشف"` primary button (opens ext-schedule dialog), `"تصدير Excel"`, and a segmented filter (`"مُجدول"`, `"تم الكشف"`, `"الكل"`) with per-state counts.
- Table with 10 columns.
- Pagination footer identical to داخلية.

- Exact controls
- Search input placeholder: `"بحث..."`.
- Segmented filter buttons show counts computed against raw visits with `clinic === "خارجية"`: `pending = !treatment`, `returned = !!treatment`, `all` = all.
- Table headers: `"الجندي"`, `"الرقم"`, `"الوحدة"`, `"العيادة"`, `"المستشفى"`, `"التاريخ"`, `"الحالة"`, `"النتيجة"`, `"الإجراء المتخذ"`, `"إجراءات"` (24px wide).
- Row state chip: `"مُجدول"` amber if no treatment, `"تم الكشف"` emerald if treatment present.
- Row action buttons per row: if `!treatment`, a `"نتيجة"` outline button opens Return Result dialog; then eye (open View/Edit visit) and trash.
- Empty state: `"لا توجد سجلات"`.

- Schedule dialog
- Title: `"جدولة كشف خارجي"` + helper `"(اختر الجندي → العيادة → المستشفى)"`.
- Soldier search input `"ابحث باسم أو رقم عسكري..."`, min 2 chars, limited to 8.
- Fields:
  - Select `"العيادة *"` from `settings.specialties`.
  - Select `"المستشفى *"` from `settings.hospitals`.
  - Date input (defaults to today).
  - Notes input `"ملاحظات (اختياري)..."`.
- Save button `"جدولة الكشف"` (disabled unless soldier + hospital + specialty are chosen).
- Validation:
  - Missing required fields → toast `"خطأ"` / `"اختر الجندي والعيادة والمستشفى"`.
  - No internal-clinic referral to خارجية for the chosen soldier → toast `"غير مسموح"` / `"يجب تحويل الجندي من العيادة الداخلية أولاً قبل تسجيله في العيادة الخارجية"`.
- On save: creates visit `clinic = "خارجية"`, `date = extDate`, `diagnosis = extSpecialty`, `treatment = ""` (this is what makes it "pending"), `hospital = extHospital`. Toast: `"✓ تم جدولة الكشف الخارجي"`.

- Return Result dialog
- Title: `"تسجيل نتيجة الكشف"` + helper `"(النتيجة → الإجراء → الموقف الطبي)"`.
- Header row shows soldier name/mil-num/specialty/hospital/date read-only.
- Fields:
  - Select `"العيادة"` (specialty).
  - Select `"المستشفى"`.
  - Select `"النتيجة *"` from `settings.visitResults` (required).
  - Input `"الإجراء المتخذ..."` (procedure autocomplete).
  - Input `"الموقف الطبي..."` (medical status autocomplete).
  - Input `"ملاحظات (اختياري)..."`.
- Save button `"تسجيل النتيجة"` (disabled unless result set).
- Behaviour: patches the visit with new fields; `diagnosis` is rewritten as `"<specialty> | <hospital>"` (this pipe-encoding is used everywhere in the خارجية table to render specialty and hospital as separate columns).
- Cancel button `"إلغاء"`.

- Data behavior
- `extVisits` = visits with `clinic === "خارجية"` filtered by `extFilter` (pending / returned / all) then by `searchQuery`; sorted by `max(date, createdAt)` desc; deduped by soldier.
- Row background is amber-tinted when pending.
- `extVisitCounts` provides `+N` badge on soldier column.

- Import/export
- No dedicated import for خارجية in this tab. `"تصدير Excel"` runs the same `exportVisits` helper on `extVisits`, producing `"كشوفات_خارجية_<date>.xlsx"`.

- Edge cases
- Because of client dedupe, the segmented count in the filter buttons uses raw visits (accurate), but the table body may show fewer rows than the count if a soldier has multiple external records — user must open history to see all.
- If the soldier belongs to a different phase, name resolves to `"غير معروف"`.

- Backend-facing operations
- list visits, create visit, update visit (return result), delete visit, list settings, load phase soldiers, load referral state per soldier (currently derived by scanning all visits for `clinic === "داخلية"` with matching `referredTo` or textual `"تحويل"` mentions in `procedure`/`medicalStatus`).

---

## Tab: طوارئ (Emergency clinic)

- Purpose
- Log emergency visits. Same referral gate as خارجية.

- Main layout
- Toolbar: search input, `"تسجيل كشف"` button, `"تصدير Excel"`.
- Standard table (9 columns) using the same shape as داخلية but with an actions column that has both view/edit (eye) and delete.
- Same pagination footer.

- Exact controls
- Search placeholder: `"بحث بالاسم أو الرقم العسكري أو التشخيص..."`.
- Table headers: `"الجندي"`, `"الرقم العسكري"`, `"الوحدة"`, `"التاريخ"`, `"العيادة"`, `"النتيجة"`, `"الإجراء المتخذ"`, `"ملاحظات"`, `"إجراءات"`.
- Row eye button opens the shared View/Edit Visit dialog.
- Empty state: `"لا توجد كشوفات"`.

- Add Visit dialog (shared with لجنة عليا "no", but used by طوارئ and generic create)
- Title: `"تسجيل كشف جديد - <clinic>"` + helper `"(اختر الجندي → العيادة → النتيجة)"`.
- Icon and title color switches to red for طوارئ.
- Soldier search with same UX as داخلية.
- Fields:
  - Date input (default today).
  - Select `"العيادة *"` from `settings.specialties`.
  - Select `"النتيجة *"` from `settings.visitResults`.
  - Select `"المستشفى (اختياري)"` from `settings.hospitals`.
  - Input `"الإجراء المتخذ..."`.
  - Input `"الموقف الطبي..."`.
  - Input `"ملاحظات (اختياري)..."`.
- Save button `"تسجيل الكشف"` (disabled unless soldier + diagnosis).
- Validation:
  - Missing fields → toast `"خطأ"` / `"اختر الجندي واكتب التشخيص"`.
  - Non-internal target clinic with no referral → toast `"غير مسموح"` / `"يجب تحويل الجندي من العيادة الداخلية إلى <clinic> أولاً"`.

- Data behavior
- Same as داخلية but with `clinic === "طوارئ"`. Deduped per soldier.

- Import/export
- Export only (via toolbar): file `"كشوفات_طوارئ_<date>.xlsx"`.
- No import from this tab (imports are done from داخلية's toolbar, which supports any clinic through the `العيادة` column of the template).

- Edge cases
- Same dedupe caveat as other clinic tabs.

- Backend-facing operations
- list visits (filter by clinic in client), create visit, update visit, delete visit, list settings.

---

## Tab: لجنة عليا (Committee / dismissal, "رفت")

- Purpose
- Track soldiers scheduled to appear before the higher committee for potential dismissal (rejection from service), and record the committee's result.

- Main layout
- Toolbar: search input, `"تحديد موعد لجنة"` button, `"تصدير Excel"`, `"نموذج"`, `"رفع Excel"`.
- Segmented filter chips: `"مُجدول"`, `"تم البت"`, `"الكل"` with counts.
- Table with 7 columns.
- Standard pagination footer.

- Exact controls
- Search placeholder: `"بحث بالاسم أو الرقم العسكري أو السبب..."`.
- Filter chip counts: `pending = !result || result === "pending"`, `done = result && result !== "pending"`, `all = total`.
- Table headers: `"الجندي"`, `"الرقم العسكري"`, `"الوحدة"`, `"موعد اللجنة"`, `"السبب"`, `"النتيجة"`, `"إجراءات"`.
- Result column chips:
  - Pending + `scheduledDate <= today` → amber chip `"بانتظار النتيجة"`.
  - Pending + `scheduledDate > today` → muted chip with Clock icon `"لم يحن الموعد"`.
  - Result `"غير لائق"` → destructive chip `"غير لائق (رفت)"`.
  - Result `"لائق"` → emerald chip `"لائق"`.
  - Other result → neutral chip with the raw text.
- Row background is amber-tinted when past-due and still pending.
- Row action `"نتيجة"` button (visible only when pending) opens Result dialog.
- Delete trash button. Confirmation: `"هل أنت متأكد من حذف سجل الاستبعاد؟"`.
- Empty state: `"لا توجد حالات"`.

- Add Dismissal dialog
- Title: `"تحديد موعد لجنة رفت"` + helper `"(اختر الجندي → الموعد → السبب)"`.
- Soldier search (min 2 chars).
- Fields:
  - Date input `"موعد اللجنة"` (required).
  - Select `"سبب الرفت *"` from `settings.dismissalReasons`.
  - Input `"ملاحظات (اختياري)..."`.
- Save button `"تحديد الموعد"` (disabled unless soldier + date + reason).
- Validation:
  - Missing fields → toast `"خطأ"` / `"أكمل البيانات المطلوبة"`.
  - Referral gate: soldier must have internal-clinic referral to `"لجنة عليا"` → else toast `"غير مسموح"` / `"يجب تحويل الجندي من العيادة الداخلية إلى لجنة عليا أولاً"`.

- Result dialog
- Title: `"تسجيل نتيجة اللجنة"`.
- Read-only block: soldier name, military number, `"موعد اللجنة"`, `"السبب"`.
- Field `"النتيجة *"`: select from `settings.dismissalResults`. Options are decorated: `"غير لائق (رفت)"`, `"لائق (لم يُرفت)"`, others show raw label.
- Field `"ملاحظات"`: textarea.
- Save button `"تسجيل النتيجة"`. Toast: `"تم تسجيل: غير لائق (رفت)"` when result is `غير لائق`, otherwise `"تم تسجيل: <result>"`.
- On save, updates dismissal `result`, `resultDate = now ISO`, `notes`.

- Data behavior
- `filteredDismissals` = dismissals filtered by `dismissalFilter` and search, sorted by `max(scheduledDate, createdAt)` desc, deduped per soldier.
- Pagination and pageSize identical to other clinic tabs.

- Import/export
- Template file: `"نموذج_لجان_الرفت.xlsx"`, sheet `"لجان الرفت"`.
  - Headers: `"الرقم العسكري"`, `"موعد اللجنة"`, `"السبب"`, `"ملاحظات"`.
  - Example row: `123456, <today>, "حالة نفسية", ""`.
- Import: military number must resolve to a phase soldier, and both `"موعد اللجنة"` and `"السبب"` are required; otherwise row is skipped and counted as error.
- Import toast: `"تم استيراد <added> موعد لجنة"` with optional `"<errors> صف بهم أخطاء"`.
- Import bypasses the referral gate (business intent).
- Export: `"لجان_الرفت_<date>.xlsx"`, sheet `"لجان الرفت"`, columns: `"م"`, `"الجندي"`, `"الرقم العسكري"`, `"الوحدة"`, `"موعد اللجنة"`, `"السبب"`, `"النتيجة"` (falls back to `"معلق"` when pending), `"ملاحظات"`.

- Edge cases
- Dedupe per soldier hides earlier dismissals; use history to see all.
- Fixed dismissal result values `"لائق"`/`"غير لائق"` cannot be removed from settings.

- Backend-facing operations
- list dismissals, create dismissal, update dismissal (result + resultDate + notes), delete dismissal, bulk-import from Excel, referral state check, list settings.

---

## Tab: المصل (Serum / vaccination sessions)

- Purpose
- Record mass vaccination events. Workflow is "select all soldiers, then deselect the ones who did NOT take the serum".

- Main layout
- A single "new session" card with purple accent border, plus a history list of previous serum records below.
- The card contains header, form row, and a body that toggles between "not started" (a single big action button) and "in progress" (filters + soldier grid + save/cancel).

- Exact controls
- Card header text: `"تسجيل مصل جديد"` (purple). Icons Syringe.
- Header actions: `"تحميل نموذج"`, `"رفع نموذج"` (opens a hidden file input for xlsx).
- Form fields:
  - Select `"نوع المصل *"` from `settings.serumTypes`.
  - Date input (defaults today).
  - Input `"ملاحظات (اختياري)..."`.
- "Not started" state button: `"تحديد الكل (<N> جندي) - ثم شيّل اللي مخدش"` (purple). Disabled unless a serum type is chosen.
- "In progress" state controls:
  - `"تحديد الكل"` and `"إلغاء الكل"` ghost buttons.
  - Stats line: `<N green> "أخذوا المصل"` `<M red> "لم يأخذوا"`.
  - Unit filter select (`"كل الوحدات"` default).
  - Search input `"بحث بالاسم أو الرقم..."`.
  - Grid of soldier chips: selected = emerald w/ check icon, deselected = red-tinted, `line-through`, w/ X icon. Click toggles state. Shows soldier name and military number.
  - Save button `"حفظ (<N> جندي)"` disabled when 0 selected. Cancel button.
- History list header: `"سجلات الأمصال السابقة"`.
- Empty history: `"لا توجد سجلات أمصال"`.
- Each history row shows purple Syringe icon, serum type, date, chip `"<N> جندي"`, notes if any, and `"<M> لم يأخذوا"` in destructive text when phase has more soldiers than the record.
- Row actions: eye (open detail dialog), trash (with confirm `"هل أنت متأكد من حذف سجل الأمصال؟"`).

- Save behavior
- Validation: serum type + at least one selected → else toast `"خطأ"` / `"اختر نوع المصل وحدد الجنود"`.
- Toast on save: `"✓ تم تسجيل المصل (<N> جندي)"`.
- After save, form resets.

- Detail dialog (eye)
- Title: `"تفاصيل المصل"` (purple Syringe).
- Summary block: type, date, notes.
- Two sub-lists (each with a header and scrollable body):
  - `"لم يأخذوا المصل (<count>)"` (red) — soldiers in phase not in `soldierIds`.
  - `"أخذوا المصل (<count>)"` (green) — soldiers in phase in `soldierIds`.
- Each entry shows name, military number, unit name.

- Import/export
- Template file: `"نموذج_المصل.xlsx"`, sheet `"المصل"`, single column `"الرقم العسكري"`, one row per current phase soldier (prefilled). Download toast: `"تم تحميل النموذج"` / `"يحتوي على <N> جندي - احذف اللي مخدش المصل"`.
- Import reads first sheet. Reads `"الرقم العسكري"` (falls back to first column) per row. Every match adds to a new selected-set; every non-matching non-empty value is counted in `notFound`.
- Import replaces the current in-progress selection and switches to the "in progress" state.
- Toast: `"تم استيراد <matched> جندي"` with optional description `"<notFound> رقم عسكري غير موجود"`.

- Data behavior
- Serum records include: `id`, `serumType`, `date`, `soldierIds[]`, `notes`, `createdAt`.
- History sorted desc by `date` client-side.
- "Missed" count computed live vs the current phase's soldiers — moving to another phase changes the displayed counts of past records.

- Edge cases
- If the phase changes after a session is recorded, the "لم يأخذوا" count updates against the new phase's roster (may become misleading).
- Import unmatched military numbers are silently ignored except for the summary count.

- Backend-facing operations
- list serum records, create serum record, delete serum record, list settings (serum types), list phase soldiers, bulk selection via file — but the file only affects local selection, not the DB directly.

---

## Tab: التبرع بالدم (Blood donation sessions)

- Purpose
- Same "select all then remove non-donors" workflow as المصل, without a "type" concept.

- Main layout
- Identical shape to المصل but red-accented and without the serum-type select.

- Exact controls
- Header text: `"تسجيل تبرع بالدم جديد"` (red).
- Header actions: `"تحميل نموذج"`, `"رفع نموذج"`.
- Fields: date (default today), notes input `"ملاحظات (اختياري)..."`.
- "Not started" button: `"تحديد الكل (<N> جندي) - ثم شيّل اللي متبرعش"` (red).
- "In progress" state stats: `<N green> "تبرعوا"`, `<M red> "لم يتبرعوا"`.
- Save button `"حفظ (<N> جندي)"`. Validation error: `"حدد الجنود المتبرعين"`.
- History header: `"سجلات التبرع بالدم السابقة"`. Empty state: `"لا توجد سجلات تبرع بالدم"`.
- Row label: `"تبرع بالدم"`, red Droplets icon.
- Delete confirm description: `"هل أنت متأكد من حذف سجل التبرع؟"`.
- Detail dialog title: `"تفاصيل التبرع بالدم"` with sub-lists `"لم يتبرعوا (<count>)"` and `"تبرعوا (<count>)"`.

- Import/export
- Template: `"نموذج_التبرع_بالدم.xlsx"`, sheet `"التبرع"`, header `"الرقم العسكري"`, prefilled with all phase soldiers. Toast: `"تم تحميل النموذج"` / `"يحتوي على <N> جندي - احذف اللي متبرعش"`.
- Import logic and messages identical to Serum's.

- Data behavior
- Blood donation records: `id`, `date`, `soldierIds[]`, `notes`, `createdAt`.
- No update operation; only create + delete.

- Edge cases
- Same "phase drift" caveat as Serum.

- Backend-facing operations
- list blood donations, create blood donation, delete blood donation, list phase soldiers.

---

## Tab: الإحصائيات (Statistics)

- Purpose
- Quick at-a-glance dashboard of medical activity.

- Main layout
- Row 1: four counter cards.
- Row 2: three per-clinic count cards + one committee card with sub-breakdown.

- Exact controls
- All read-only. No filters, no search.

- Counter cards (row 1)
- `"كشوفات اليوم"` = visits with `date === today`.
- `"إجمالي الكشوفات"` = `visits.length`.
- `"لجان رفت معلقة"` (amber) = dismissals with `!result || result === "pending"`.
- `"لجان رفت اليوم"` (destructive) = dismissals with `scheduledDate === today` and still pending.

- Clinic cards (row 2)
- One card per clinic in `["داخلية", "خارجية", "طوارئ"]` with visit count and label `"كشف"` under.
- Committee card `"اللجنة العليا"` shows 3 (or 4) lines: `"معلقة"` (amber), `"غير لائق (رفت)"` (destructive), `"لائق"` (emerald), and optionally `"أخرى"` when there are non-standard results.

- Data behavior
- Counts computed against the entire `visits` / `dismissals` arrays, i.e. across all phases (unlike other tabs which use `phaseSoldiers` for filtering).
- No pagination, no import/export.

- Backend-facing operations
- list visits, list dismissals; frontend counts everything client-side.

---

## Tab: الإعدادات (Settings)

- Purpose
- Manage the dropdown option lists used across all forms (specialties, hospitals, visit results, dismissal reasons, dismissal results, serum types).

- Main layout
- Wrapped in `SettingsPanel` (shared component).
- Heading: `"إعدادات القوائم المنسدلة"` with hint `"أضف أو احذف العناصر من القوائم المنسدلة المستخدمة في النماذج."`.
- Grid of 6 cards, one per settings key.

- Exact controls
- Each card:
  - Header with icon, label, and a right-aligned count `"(<N>)"`.
  - Row with an input `"أضف <label> جديد..."` + `+` button.
  - Enter or `+` click adds a new item.
  - Items rendered as pills; on hover a red X appears; clicking triggers confirm `"هل أنت متأكد من حذف "<item>"؟"`.
  - Fixed items (only `"لائق"` and `"غير لائق"` in `dismissalResults`) show a `(ثابت)` label and hide the delete X.
- Card labels (in order):
  - `"العيادات التخصصية"` → `specialties`.
  - `"المستشفيات"` → `hospitals`.
  - `"نتائج الكشف"` → `visitResults`.
  - `"أسباب الرفت"` → `dismissalReasons`.
  - `"نتائج اللجنة العليا"` → `dismissalResults`.
  - `"أنواع الأمصال"` → `serumTypes`.

- User actions
- Add ignores empty or already-existing items.
- Remove is blocked for the two fixed dismissal result values.

- Data behavior
- List is persisted as-is by the frontend to the backend (via one row per key). Reordering happens through a separate `reorderItems` call (not exposed in this UI directly here).

- Backend-facing operations
- list settings, upsert settings by key.

---

## Shared Medical Page Behavior

- Navigation
- The sidebar is always visible. Clicking any nav item switches the active tab; it also resets `page = 1` and clears the shared `searchQuery`.
- The header phase selector is shared across tabs and drives `phaseSoldiers`, which drives every soldier resolution (name, military number, unit) and every "phase-scoped" list (serum, blood, per-form soldier searches).

- Header
- Sticky, translucent, backdrop-blurred. Title icon + text updates per tab.

- Loading
- No lazy loading. All medical data (`visits`, `dismissals`, `serumRecords`, `bloodDonations`, `settings`) is fetched once from the backend at page load through the `MedicalProvider` and `MedicalSettingsProvider`, then filtered/sorted/paged entirely on the client.
- Each mutation (add/update/delete) is followed by a full reload of the affected collection (`loadVisits`, `loadDismissals`, `loadSerums`, `loadBlood`).

- Referral gate (shared across خارجية / طوارئ / لجنة عليا)
- A soldier can only be added to those three clinics if they have an existing `داخلية` visit that either has `referredTo === target` or a textual mention of `"تحويل"` + the target clinic keyword in `procedure` or `medicalStatus`.
- Auto-detection of the referral is triggered on save from داخلية Quick Add and inside View/Edit dialog.
- Excel imports do NOT enforce the referral gate.

- View/Edit Visit dialog (shared)
- Trigger: eye icon on طوارئ, خارجية, or from the Soldier History dialog for any clinic.
- Title: `"تفاصيل الكشف / تعديل"` + clinic sub-label.
- Header chip shows name, military number, unit, and colored clinic label.
- If `referredTo` is set, a blue banner `"↪ تحويل إلى <clinic>"` appears.
- Same fields as Add Visit dialog, plus for `clinic === "داخلية"` a select `"تحويل إلى عيادة (اختياري)"` with the same three options as Quick Add; changing it also updates `procedure` prefix to `"تحويل إلى <clinic>"`.
- Save button `"حفظ التعديلات"`. Toast: `"تم حفظ التعديلات"`. Update also re-derives `referredTo` from text when clinic is داخلية.

- Soldier History dialog (shared)
- Trigger: eye icon in the الكل tab, and soldier-name buttons in any clinic table.
- Title: `"السجل الطبي - <name>"` with subtitle `"<military number> • <unit name>"`.
- Two collapsible sections:
  - `"الكشوفات (<count>)"` — grid of cards, each showing clinic chip, date, and structured fields:
    - `"التشخيص: "`, `"المستشفى: "` (only if set), `"العلاج: "`, `"الإجراء: "`, `"الموقف: "`, `"📝 <notes>"` (only if set).
    - Per-card actions: pencil (opens View/Edit Visit dialog, closes history), trash (with confirm `"هل أنت متأكد من حذف هذه الزيارة؟"`).
  - `"لجان الرفت (<count>)"` — cards showing `"موعد: <date>"`, result chip (matching main table variants), `"السبب: "`, notes.
    - Per-card actions: pencil (opens the result dialog seeded with existing values, closes history), trash (confirm `"هل أنت متأكد من حذف موعد اللجنة؟"`).
- Empty state: `"لا يوجد سجل طبي لهذا الجندي"`.

- Shared datalists
- `<datalist id="procedure-options">` and `<datalist id="medical-status-options">` are rendered once at page level; every `procedure` and `medicalStatus` input across dialogs links to them via `list="..."`.

- Confirmation dialogs
- Every destructive action uses the shared `useConfirm` provider, which renders a right-to-left AlertDialog with title default `"تأكيد الحذف"`, primary action label `"حذف"`, cancel label `"إلغاء"`.

- Toast conventions
- Success toasts use default variant with a check-mark unicode or simple Arabic phrase.
- Errors use `variant: "destructive"` and set title `"خطأ"` (or `"غير مسموح"` for referral gate violations) with a descriptive body.

- Client-side dedupe pattern (important UX quirk)
- All clinic tables and the الكل tab dedupe rows so that only the most recent record per soldier appears. Counters in the sidebar and the الكل tab reflect this deduped list — they can appear smaller than the raw record count. Detailed per-visit history is only visible through the Soldier History dialog or per-clinic `+N` badges.

- Cross-tab side effects
- Creating a داخلية visit with a referral date creates a placeholder record in the target clinic that immediately appears in that clinic's tab.
- Deleting a visit or dismissal is not cascaded; the placeholder created for a referral is not linked to the original visit.

- Phase-scoped operations
- `phaseSoldiers` is the source of truth for every soldier search dropdown, every "select all" action (Serum/Blood), every template file download, and every counter that says "N جندي".
- The Statistics tab is the only non-phase-scoped view — it counts across all data.

- Logical backend operations required by the whole page
- list soldiers (scoped by phase), list units, list phases.
- list/create/update/delete medical_visits.
- list/create/update/delete dismissal_records.
- list/create/delete serum_records.
- list/create/delete blood_donation_records.
- list/upsert medical_settings by key.
- Bulk import endpoints are optional; the current UI just calls the create endpoint per parsed row.
