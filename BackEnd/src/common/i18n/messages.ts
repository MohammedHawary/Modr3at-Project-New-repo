export const ERROR_MESSAGES = {
  // General errors (ERR_001 - ERR_099)
  ERR_001: { ar: "حدث خطأ داخلي", en: "Internal server error" },
  ERR_002: { ar: "بيانات غير صالحة", en: "Invalid data" },
  ERR_003: { ar: "معلومة مطلوبة", en: "Required field" },

  // Validation error mappings
  "subUnitId must be a UUID": { ar: "معرف الفصيلة غير صالح", en: "subUnitId must be a UUID" },
  "subUnitId should not be empty": {
    ar: "معرف الفصيلة مطلوب",
    en: "subUnitId should not be empty",
  },
  "name must be a string": { ar: "الاسم يجب أن يكون نصاً", en: "name must be a string" },
  "name should not be empty": { ar: "الاسم مطلوب", en: "name should not be empty" },
  "name is required": { ar: "الاسم مطلوب", en: "name is required" },
  "militaryNumber must be a string": { ar: "الرقم العسكري يجب أن يكون نصاً", en: "militaryNumber must be a string" },
  "militaryNumber is required": { ar: "الرقم العسكري مطلوب", en: "militaryNumber is required" },
  "registryNumber must be a string": { ar: "رقم السجل يجب أن يكون نصاً", en: "registryNumber must be a string" },
  "registryNumber is required": { ar: "رقم السجل مطلوب", en: "registryNumber is required" },
  "unitId must be an integer": { ar: "معرف الوحدة يجب أن يكون رقماً صحيحاً", en: "unitId must be an integer" },
  "subUnitId must be an integer": { ar: "معرف الفصيلة يجب أن يكون رقماً صحيحاً", en: "subUnitId must be an integer" },
  "barracksId must be an integer": { ar: "معرف الثكنة يجب أن يكون رقماً صحيحاً", en: "barracksId must be an integer" },
  "phaseId must be an integer": { ar: "معرف الدفعة يجب أن يكون رقماً صحيحاً", en: "phaseId must be an integer" },
  "weaponId must be an integer": { ar: "معرف السلاح يجب أن يكون رقماً صحيحاً", en: "weaponId must be an integer" },
  "specializationId must be an integer": { ar: "معرف التخصص يجب أن يكون رقماً صحيحاً", en: "specializationId must be an integer" },
  "subAttendanceTypeId must be an integer": { ar: "معرف نوع التغيب يجب أن يكون رقماً صحيحاً", en: "subAttendanceTypeId must be an integer" },
  "transferUnitId must be an integer": { ar: "معرف وحدة الانتقال يجب أن يكون رقماً صحيحاً", en: "transferUnitId must be an integer" },
  "religion must be a valid value": { ar: "الدين يجب أن يكون قيمة صالحة", en: "religion must be a valid value" },
  "governorate must be a valid value": { ar: "المحافظة يجب أن تكون قيمة صالحة", en: "governorate must be a valid value" },
  "maritalStatus must be a valid value": { ar: "الحالة الاجتماعية يجب أن تكون قيمة صالحة", en: "maritalStatus must be a valid value" },
  "economicStatus must be a valid value": { ar: "الحالة الاقتصادية يجب أن تكون قيمة صالحة", en: "economicStatus must be a valid value" },
  "attendance must be a string": { ar: "التغيب يجب أن يكون نصاً", en: "attendance must be a string" },
  "attendance must be a valid value": { ar: "قيمة التغيب غير صالحة", en: "attendance must be a valid value" },
  "transferDate must be a valid date string": { ar: "تاريخ النقل يجب أن يكون تاريخاً صالحاً", en: "transferDate must be a valid date string" },
  "arrivalDate must be a valid date string": { ar: "تاريخ الوصول يجب أن يكون تاريخاً صالحاً", en: "arrivalDate must be a valid date string" },
  "soldierIds must be an array of integers": { ar: "معرفات الجنود يجب أن تكون مصفوفة من الأرقام الصحيحة", en: "soldierIds must be an array of integers" },
  "soldierIds is required": { ar: "معرفات الجنود مطلوبة", en: "soldierIds is required" },
  "capacity must be an integer": {
    ar: "السعة يجب أن تكون رقماً صحيحاً",
    en: "capacity must be an integer",
  },
  "capacity must not be less than 0": {
    ar: "السعة لا يمكن أن تكون سالبة",
    en: "capacity must not be less than 0",
  },
  "brokenBeds must be an integer": {
    ar: "الأسرة المكسورة يجب أن تكون رقماً صحيحاً",
    en: "brokenBeds must be an integer",
  },
  "brokenBeds must not be less than 0": {
    ar: "الأسرة المكسورة لا يمكن أن تكون سالبة",
    en: "brokenBeds must not be less than 0",
  },
  "brokenLockers must be an integer": {
    ar: "الخزائن المكسورة يجب أن تكون رقماً صحيحاً",
    en: "brokenLockers must be an integer",
  },
  "brokenLockers must not be less than 0": {
    ar: "الخزائن المكسورة لا يمكن أن تكون سالبة",
    en: "brokenLockers must not be less than 0",
  },
  "each value in subUnitId must be a UUID": {
    ar: "معرفات الفصيلة غير صالحة",
    en: "each value in subUnitId must be a UUID",
  },

  // Authentication errors (ERR_AUTH_xxx)
  ERR_AUTH_000: { ar: "لم يتم تقديم الرمز المميز", en: "No token provided" },
  ERR_AUTH_001: { ar: "بيانات الاعتماد غير صحيحة", en: "Invalid credentials" },
  ERR_AUTH_002: {
    ar: "لا يمكنك تغيير كلمة مرور مستخدم آخر",
    en: "You can only change your own password",
  },
  ERR_AUTH_003: { ar: "كلمة المرور الحالية غير صحيحة", en: "Invalid current password" },
  ERR_AUTH_004: { ar: "صلاحياتك غير كافية", en: "Insufficient permissions" },
  ERR_AUTH_005: { ar: "يرجى تسجيل الدخول أولاً", en: "Please login first" },
  ERR_AUTH_006: { ar: "الرمز المميز غير صالح", en: "Invalid token" },
  ERR_AUTH_007: { ar: "تم إبطال الرمز المميز", en: "Token has been invalidated" },
  ERR_AUTH_008: { ar: "انتهت صلاحية الرمز المميز", en: "Token has expired" },

  // Forbidden errors
  ERR_FORBIDDEN_001: { ar: "غير مصرح بالوصول", en: "Forbidden resource" },
  ERR_FORBIDDEN_002: { ar: "الوصول للوحدة مطلوب", en: "Unit access required" },
  ERR_FORBIDDEN_003: { ar: "الوصول عبر الوحدات غير مسموح", en: "Cross-unit access is not allowed" },
  ERR_FORBIDDEN_004: {
    ar: "صلاحية القراءة فقط - العمليات غير مسموحة",
    en: "Read-only access - write operations not allowed",
  },

  // Not Found errors (ERR_NOT_FOUND_xxx)
  ERR_NOT_FOUND_001: { ar: "الجندي غير موجود", en: "Soldier not found" },
  ERR_NOT_FOUND_002: { ar: "الوحدة غير موجودة", en: "Unit not found" },
  ERR_NOT_FOUND_003: { ar: "الفصيلة غير موجودة", en: "Sub-unit not found" },
  ERR_NOT_FOUND_004: { ar: "الدفعة غير موجودة", en: "Phase not found" },
  ERR_NOT_FOUND_005: { ar: "المستخدم غير موجود", en: "User not found" },
  ERR_NOT_FOUND_006: { ar: "نوع التغيب غير موجود", en: "Attendance type not found" },
  ERR_NOT_FOUND_007: { ar: "الم barracks غير موجود", en: "Barracks not found" },
  ERR_NOT_FOUND_008: { ar: "الحمام غير موجود", en: "Bathroom not found" },
  ERR_NOT_FOUND_009: { ar: "العنصر المكسور غير موجود", en: "Custom broken item not found" },
  ERR_NOT_FOUND_010: { ar: "الزيارة الطبية غير موجودة", en: "Medical visit not found" },
  ERR_NOT_FOUND_011: { ar: "سجل إنهاء الخدمة غير موجود", en: "Dismissal record not found" },
  ERR_NOT_FOUND_012: { ar: "سجل المصل غير موجود", en: "Serum record not found" },
  ERR_NOT_FOUND_013: { ar: "سجل التبرع بالدم غير موجود", en: "Blood donation record not found" },
  ERR_NOT_FOUND_014: { ar: "سجل الأمن غير موجود", en: "Security record not found" },
  ERR_NOT_FOUND_015: { ar: "اختبار اللياقة غير موجود", en: "Fitness test not found" },
  ERR_NOT_FOUND_016: { ar: "نوع الرمي غير موجود", en: "Shooting type not found" },
  ERR_NOT_FOUND_017: { ar: "اختبار الرمي غير موجود", en: "Shooting test not found" },
  ERR_NOT_FOUND_018: { ar: "نوع العقوبة غير موجود", en: "Punishment type not found" },
  ERR_NOT_FOUND_019: { ar: "سجل العقوبة غير موجود", en: "Punishment record not found" },
  ERR_NOT_FOUND_020: { ar: "مقرر محو الأمية غير موجود", en: "Literacy course not found" },
  ERR_NOT_FOUND_021: { ar: "التسجيل في محو الأمية غير موجود", en: "Literacy enrollment not found" },
  ERR_NOT_FOUND_022: { ar: "تقدم محو الأمية غير موجود", en: "Literacy progress not found" },
  ERR_NOT_FOUND_023: { ar: "المعدات غير موجودة", en: "Supply item not found" },
  ERR_NOT_FOUND_024: { ar: "توزيع المعدات غير موجود", en: "Supply distribution not found" },
  ERR_NOT_FOUND_025: { ar: "السلاح غير موجود", en: "Weapon not found" },
  ERR_NOT_FOUND_026: { ar: "التخصص غير موجود", en: "Specialization not found" },
  ERR_NOT_FOUND_027: { ar: "وحدة الانتقال غير موجودة", en: "Transfer unit not found" },
  ERR_NOT_FOUND_028: { ar: "الإعداد الطبي غير موجود", en: "Medical setting not found" },
  ERR_NOT_FOUND_029: { ar: "التسجيل غير موجود", en: "Enrollment not found" },
  ERR_NOT_FOUND_030: { ar: "المقرر غير موجود", en: "Course not found" },
  ERR_NOT_FOUND_031: { ar: "الجندي غير موجود", en: "Soldier not found" },

  // Conflict errors (ERR_CONFLICT_xxx)
  ERR_CONFLICT_001: { ar: "رقم العسكري مستخدم بالفعل", en: "Military number already exists" },
  ERR_CONFLICT_002: { ar: "هذا الاسم مستخدم بالفعل", en: "Name already exists" },
  ERR_CONFLICT_003: {
    ar: "المستخدم موجود بالفعل",
    en: "User with this military ID already exists",
  },
  ERR_CONFLICT_004: {
    ar: "الجندي مسجل بالفعل في هذا المقرر",
    en: "Soldier is already enrolled in this course",
  },
  ERR_CONFLICT_005: {
    ar: "لا يسمح بأكثر من دفعتين نشطتين",
    en: "Only two active phases are allowed",
  },
  ERR_CONFLICT_006: {
    ar: "الدفعة بنفس الاسم والسنة موجودة بالفعل",
    en: "A phase with this name and year already exists",
  },
  ERR_CONFLICT_007: {
    ar: "فصيلة بنفس الاسم موجودة بالفعل في هذه الوحدة",
    en: "Sub-unit with this name already exists in this unit",
  },
  ERR_CONFLICT_008: {
    ar: "اسم نوع التغيب مستخدم بالفعل",
    en: "Attendance type name already exists",
  },
  ERR_CONFLICT_009: {
    ar: "اسم نوع العقوبة مستخدم بالفعل",
    en: "Punishment type name already exists",
  },
  ERR_CONFLICT_010: {
    ar: "وحدة بنفس الاسم موجودة بالفعل",
    en: "Unit with this name already exists",
  },
  ERR_CONFLICT_011: {
    ar: "لا يمكن حذف فصيلة تحتوي على سجلات مرتبطة",
    en: "Cannot delete a sub-unit that still has related records",
  },

  // Validation errors (ERR_VALIDATION_xxx)
  ERR_VALIDATION_001: { ar: "حقل soldierIds مطلوب", en: "soldierIds array is required" },
  ERR_VALIDATION_002: { ar: "حقل name مطلوب", en: "name is required" },
  ERR_VALIDATION_003: { ar: "حقل militaryId مطلوب", en: "militaryId is required" },
  ERR_VALIDATION_004: { ar: "حقل password مطلوب", en: "password is required" },
  ERR_VALIDATION_005: { ar: "حقل label مطلوب", en: "label is required" },
  ERR_VALIDATION_006: { ar: "حقل role مطلوب", en: "role is required" },
  ERR_VALIDATION_007: {
    ar: "حقل unitId مطلوب لمستخدمين الوحدات",
    en: "unitId is required for UNIT users",
  },
  ERR_VALIDATION_008: { ar: "حقل status مطلوب", en: "status is required" },
  ERR_VALIDATION_009: {
    ar: "يجب أن تحتوي soldierIds على الأقل على جندي واحد",
    en: "soldierIds must contain at least one soldier",
  },
  ERR_VALIDATION_010: {
    ar: "النتيجة يجب أن تحتوي على لائق وغير لائق",
    en: "dismissalResults must contain 'لائق' and 'غير لائق'",
  },
  ERR_VALIDATION_011: { ar: "حقل subUnitId مطلوب", en: "subUnitId is required" },
  ERR_VALIDATION_012: { ar: "حقل capacity مطلوب", en: "capacity is required" },
  ERR_VALIDATION_013: {
    ar: "حقل name و maxScore و scoreRanges مطلوبة",
    en: "name, maxScore, and scoreRanges are required",
  },
  ERR_VALIDATION_014: { ar: "حقل soldierId و date مطلوبة", en: "soldierId and date are required" },
  ERR_VALIDATION_015: {
    ar: "حقل soldierId و clinic و date و diagnosis و treatment مطلوبة",
    en: "soldierId, clinic, date, diagnosis, and treatment are required",
  },
  ERR_VALIDATION_016: {
    ar: "حقل soldierId و scheduledDate و reason مطلوبة",
    en: "soldierId, scheduledDate, and reason are required",
  },
  ERR_VALIDATION_017: {
    ar: "حقل date و soldierIds مطلوبة",
    en: "date and soldierIds are required",
  },
  ERR_VALIDATION_018: {
    ar: "حقل serumType و date و soldierIds مطلوبة",
    en: "serumType, date, and soldierIds are required",
  },
  ERR_VALIDATION_019: { ar: "حقل name و total مطلوبة", en: "name and total are required" },
  ERR_VALIDATION_020: {
    ar: "حقل subUnitId و name و toiletsTotal مطلوبة",
    en: "subUnitId, name, and toiletsTotal are required",
  },
  ERR_VALIDATION_021: {
    ar: "يجب أن يكون الحد الأدنى لكلمة المرور 6 أحرف",
    en: "Password must be at least 6 characters",
  },
  ERR_VALIDATION_022: {
    ar: "الدرجة تتجاوز الحد الأقصى لهذا النوع",
    en: "Score exceeds maximum for this shooting type",
  },
  ERR_VALIDATION_023: { ar: "حقل items مطلوب", en: "items array is required" },
  ERR_VALIDATION_024: { ar: "مفتاح الإعداد غير صالح", en: "Invalid key" },
  ERR_VALIDATION_025: {
    ar: "حقل militaryNumber و name و registryNumber مطلوبة",
    en: "name, militaryNumber, and registryNumber are required",
  },
  ERR_VALIDATION_026: {
    ar: "حقل subUnitId و name و total مطلوبة",
    en: "subUnitId, name, and total are required",
  },
  ERR_VALIDATION_027: {
    ar: "حقل subUnitId و name و capacity مطلوبة",
    en: "subUnitId, name, and capacity are required",
  },
  ERR_VALIDATION_028: {
    ar: "حقل soldierId و punishmentType و reason و date مطلوبة",
    en: "soldierId, punishmentType, reason, and date are required",
  },
  ERR_VALIDATION_029: {
    ar: "لم يتم توفير ملف",
    en: "No file provided",
  },
  ERR_VALIDATION_030: {
    ar: "ملف JSON غير صالح",
    en: "Invalid JSON file",
  },
  ERR_VALIDATION_031: {
    ar: "نوع الملف غير صالح",
    en: "Invalid file type",
  },
  ERR_VALIDATION_032: {
    ar: "محتوى الملف غير صالح",
    en: "Invalid file content",
  },
  ERR_VALIDATION_033: {
    ar: "نسخة احتياطية غير مدعومة. الإصدار المطلوب 1.0",
    en: "Unsupported backup version. Expected 1.0",
  },

  // Bad Request errors (ERR_BAD_REQUEST_xxx)
  ERR_BAD_REQUEST_001: {
    ar: "رقم العسكري و كلمة المرور مطلوبان",
    en: "Military ID and password are required",
  },
  ERR_BAD_REQUEST_002: {
    ar: "لا يمكن حذف الوحدة لأنها تحتوي على فصائل أو جنود أو مستخدمين",
    en: "Cannot delete a unit that still has sub-units, soldiers, or users",
  },
  ERR_BAD_REQUEST_003: { ar: "الوحدة الأصلية غير موجودة", en: "Parent unit not found" },

  // Database errors (ERR_DB_xxx) - Prisma handled in filter
  ERR_DB_001: { ar: "قيمة طويلة جداً للعمود", en: "Value too long for column" },
  ERR_DB_002: { ar: "السجل غير موجود", en: "Record does not exist" },
  ERR_DB_003: { ar: "انتهاك القيد الفريد", en: "Unique constraint violation" },
  ERR_DB_004: { ar: "فشل مفتاح أجنبي", en: "Foreign key constraint failed" },
  ERR_DB_005: { ar: "انتهاك القيد", en: "Constraint violation" },
  ERR_DB_006: { ar: "قيمة غير صالحة للحقل", en: "Invalid value for field" },
  ERR_DB_007: { ar: "حقل مطلوب مفقود", en: "Required field is missing" },
  ERR_DB_008: { ar: "نوع بيانات غير صالح", en: "Invalid data type" },
  ERR_DB_009: { ar: "السجل المرتبط غير موجود", en: "Related record not found" },
};

export const SUCCESS_MESSAGES = {
  // General success
  SUCC_001: { ar: "تم الحفظ بنجاح", en: "Saved successfully" },
  SUCC_002: { ar: "تم التحديث بنجاح", en: "Updated successfully" },
  SUCC_003: { ar: "تم الحذف بنجاح", en: "Deleted successfully" },
  SUCC_004: { ar: "تم تسجيل الخروج بنجاح", en: "Logged out successfully" },
  SUCC_005: { ar: "تم تغيير كلمة المرور بنجاح", en: "Password changed successfully" },

  // Specific success
  SUCC_010: { ar: "تم تحديث الجنود بنجاح", en: "Soldiers updated successfully" },
};

export const SUCCESS_MESSAGES_MAP: Record<string, string> = {
  "{ success: true }": "SUCC_001",
  "Saved successfully": "SUCC_001",
  "Updated successfully": "SUCC_002",
  "Deleted successfully": "SUCC_003",
  "Logged out successfully": "SUCC_004",
  "Password changed successfully": "SUCC_005",
  "Soldiers updated successfully": "SUCC_010",
};
