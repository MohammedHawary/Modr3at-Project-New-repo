/**
 * Prisma seed file - comprehensive seed data for Prisma v7
 * Seeds: users, soldiers, and all related tables
 */
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import "dotenv/config";
import {
  Prisma,
  PrismaClient,
  SubUnitType,
  PhaseStatus,
  MaritalStatus,
  Religion,
  EconomicStatus,
  Government,
} from "../src/generated/prisma/client.js";
import { DEFAULT_SITE_CONTENT } from "../src/modules/site-content/types/site-content.types.js";
import { DEFAULT_SITE_IMAGES } from "../src/modules/site-images/types/site-images.types.js";

const saltRounds = parseInt(process.env.PASSWORD_SALT_ROUNDS || "12", 10);

async function seedDatabase(connectionString: string, dbName: string) {
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  });

  console.log(`\n🌱 Starting comprehensive seed for ${dbName}...`);

  // --- Attendance Types ---
  const attendanceTypes = [
    { name: "قوة المركز", color: "#22c55e", affectsStrength: true, sortOrder: 1 },
    { name: "مرحل", color: "#f59e0b", affectsStrength: false, sortOrder: 2 },
    { name: "غائب", color: "#ef4444", affectsStrength: true, sortOrder: 3 },
    { name: "إجازة", color: "#3b82f6", affectsStrength: false, sortOrder: 4 },
    { name: "مأمورية", color: "#f59e0b", affectsStrength: false, sortOrder: 5 },
    { name: "منوم بمستشفى", color: "#8b5cf6", affectsStrength: true, sortOrder: 6 },
    { name: "ملحق", color: "#6b7280", affectsStrength: false, sortOrder: 7 },
  ];

  const attendanceTypeMap = new Map<string, number>();
  for (const item of attendanceTypes) {
    const existing = await prisma.attendanceType.findFirst({
      where: { name: item.name },
    });
    if (existing) {
      attendanceTypeMap.set(item.name, existing.id);
    } else {
      const result = await prisma.attendanceType.create({ data: item });
      attendanceTypeMap.set(item.name, result.id);
    }
  }
  console.log("✅ Attendance types seeded");

  // --- Sub Attendance Types ---
  const transferredTypeId = attendanceTypeMap.get("مرحل")!;
  const absentTypeId = attendanceTypeMap.get("غائب")!;
  const vacationTypeId = attendanceTypeMap.get("إجازة")!;
  const missionTypeId = attendanceTypeMap.get("مأمورية")!;
  const hospitalizedTypeId = attendanceTypeMap.get("منوم بمستشفى")!;
  const attachedTypeId = attendanceTypeMap.get("ملحق")!;

  const subAttendanceTypes = [
    {
      name: "موجود بالطابور",
      attendanceTypeId: attendanceTypeMap.get("قوة المركز")!,
      color: "#22c55e",
      sortOrder: 1,
    },
    { name: "ترحيل طبيعي", attendanceTypeId: transferredTypeId, color: "#f59e0b", sortOrder: 1 },
    { name: "مرضي", attendanceTypeId: absentTypeId, color: "#ef4444", sortOrder: 1 },
    { name: "بدون إذن", attendanceTypeId: absentTypeId, color: "#dc2626", sortOrder: 2 },
    { name: "غياب رسمي", attendanceTypeId: absentTypeId, color: "#b91c1c", sortOrder: 3 },
    { name: "إجازة دورية", attendanceTypeId: vacationTypeId, color: "#3b82f6", sortOrder: 1 },
    { name: "إجازة مرضية", attendanceTypeId: vacationTypeId, color: "#2563eb", sortOrder: 2 },
    { name: "إجازة سنوية", attendanceTypeId: vacationTypeId, color: "#1d4ed8", sortOrder: 3 },
    { name: "مأمورية خارجية", attendanceTypeId: missionTypeId, color: "#f59e0b", sortOrder: 1 },
    { name: "مأمورية داخلية", attendanceTypeId: missionTypeId, color: "#d97706", sortOrder: 2 },
    { name: "حالة بسيطة", attendanceTypeId: hospitalizedTypeId, color: "#8b5cf6", sortOrder: 1 },
    { name: "حالة حرجة", attendanceTypeId: hospitalizedTypeId, color: "#7c3aed", sortOrder: 2 },
    { name: "ملحق بوحدة أخرى", attendanceTypeId: attachedTypeId, color: "#6b7280", sortOrder: 1 },
    { name: "ملحق بكتيبة", attendanceTypeId: attachedTypeId, color: "#4b5563", sortOrder: 2 },
  ];

  for (const item of subAttendanceTypes) {
    const existing = await prisma.subAttendanceType.findFirst({
      where: { name: item.name, attendanceTypeId: item.attendanceTypeId },
    });
    if (!existing) {
      await prisma.subAttendanceType.create({ data: item });
    }
  }
  console.log("✅ Sub attendance types seeded");

  // --- Units ---
  const units = [
    { name: "الكتيبة الأولى", commander: "عقيد أحمد", description: "كتيبة المشاة الأولى" },
    { name: "الكتيبة الثانية", commander: "عقيد محمد", description: "كتيبة المشاة الثانية" },
  ];

  const unitMap = new Map<string, number>();
  for (const item of units) {
    const existing = await prisma.unit.findFirst({ where: { name: item.name } });
    if (existing) {
      unitMap.set(item.name, existing.id);
    } else {
      const result = await prisma.unit.create({ data: item });
      unitMap.set(item.name, result.id);
    }
  }
  console.log("✅ Units seeded");

  // --- Sub Units ---
  const subUnits = [
    { name: "السرية الأولى", unitId: unitMap.get("الكتيبة الأولى")!, type: SubUnitType.COMPANY },
    { name: "السرية الثانية", unitId: unitMap.get("الكتيبة الأولى")!, type: SubUnitType.COMPANY },
    { name: "السرية الثالثة", unitId: unitMap.get("الكتيبة الثانية")!, type: SubUnitType.COMPANY },
  ];

  const subUnitMap = new Map<string, number>();
  for (const item of subUnits) {
    const existing = await prisma.subUnit.findFirst({ where: { name: item.name } });
    if (existing) {
      subUnitMap.set(item.name, existing.id);
    } else {
      const result = await prisma.subUnit.create({ data: item });
      subUnitMap.set(item.name, result.id);
    }
  }
  console.log("✅ Sub units seeded");

  // --- Barracks ---
  const barracks = [
    {
      name: "العنبر الأول",
      subUnitId: subUnitMap.get("السرية الأولى")!,
      capacity: 50,
      brokenBeds: 2,
      brokenLockers: 1,
    },
    {
      name: "العنبر الثاني",
      subUnitId: subUnitMap.get("السرية الأولى")!,
      capacity: 50,
      brokenBeds: 0,
      brokenLockers: 0,
    },
    {
      name: "العنبر الثالث",
      subUnitId: subUnitMap.get("السرية الثانية")!,
      capacity: 40,
      brokenBeds: 1,
      brokenLockers: 2,
    },
    {
      name: "العنبر الرابع",
      subUnitId: subUnitMap.get("السرية الثالثة")!,
      capacity: 45,
      brokenBeds: 3,
      brokenLockers: 1,
    },
  ];

  const barracksMap = new Map<string, number>();
  for (const item of barracks) {
    const existing = await prisma.barracks.findFirst({ where: { name: item.name } });
    if (existing) {
      barracksMap.set(item.name, existing.id);
    } else {
      const result = await prisma.barracks.create({ data: item });
      barracksMap.set(item.name, result.id);
    }
  }
  console.log("✅ Barracks seeded");

  // --- Bathrooms ---
  const bathrooms = [
    {
      name: "حمام أولى",
      subUnitId: subUnitMap.get("السرية الأولى")!,
      sinksTotal: 10,
      sinksBroken: 1,
      toiletsTotal: 8,
      toiletsBroken: 0,
      urinalsTotal: 4,
      urinalsBroken: 0,
    },
    {
      name: "حمام ثانية",
      subUnitId: subUnitMap.get("السرية الأولى")!,
      sinksTotal: 10,
      sinksBroken: 0,
      toiletsTotal: 8,
      toiletsBroken: 1,
      urinalsTotal: 4,
      urinalsBroken: 0,
    },
    {
      name: "حمام ثالثة",
      subUnitId: subUnitMap.get("السرية الثانية")!,
      sinksTotal: 8,
      sinksBroken: 2,
      toiletsTotal: 6,
      toiletsBroken: 1,
      urinalsTotal: 3,
      urinalsBroken: 1,
    },
    {
      name: "حمام رابعة",
      subUnitId: subUnitMap.get("السرية الثانية")!,
      sinksTotal: 8,
      sinksBroken: 0,
      toiletsTotal: 6,
      toiletsBroken: 0,
      urinalsTotal: 3,
      urinalsBroken: 0,
    },
    {
      name: "حمام خامسة",
      subUnitId: subUnitMap.get("السرية الثالثة")!,
      sinksTotal: 9,
      sinksBroken: 1,
      toiletsTotal: 7,
      toiletsBroken: 0,
      urinalsTotal: 4,
      urinalsBroken: 1,
    },
    {
      name: "حمام سادسة",
      subUnitId: subUnitMap.get("السرية الثالثة")!,
      sinksTotal: 9,
      sinksBroken: 0,
      toiletsTotal: 7,
      toiletsBroken: 1,
      urinalsTotal: 4,
      urinalsBroken: 0,
    },
  ];

  for (const item of bathrooms) {
    const existing = await prisma.bathroom.findFirst({
      where: { name: item.name, subUnitId: item.subUnitId },
    });
    if (!existing) {
      await prisma.bathroom.create({ data: item });
    }
  }
  console.log("✅ Bathrooms seeded");

  // --- Custom Broken Items ---
  const customBrokenItems = [
    { name: "طاولات", subUnitId: subUnitMap.get("السرية الأولى")!, total: 10, broken: 1 },
    { name: "كراسي", subUnitId: subUnitMap.get("السرية الأولى")!, total: 20, broken: 3 },
    { name: "مراوح", subUnitId: subUnitMap.get("السرية الثانية")!, total: 8, broken: 2 },
    { name: "تكييفات", subUnitId: subUnitMap.get("السرية الثانية")!, total: 4, broken: 1 },
    { name: "شاشات", subUnitId: subUnitMap.get("السرية الثالثة")!, total: 6, broken: 0 },
    { name: "ثلاجات", subUnitId: subUnitMap.get("السرية الثالثة")!, total: 3, broken: 1 },
  ];

  for (const item of customBrokenItems) {
    const existing = await prisma.customBrokenItem.findFirst({
      where: { name: item.name, subUnitId: item.subUnitId },
    });
    if (!existing) {
      await prisma.customBrokenItem.create({ data: item });
    }
  }
  console.log("✅ Custom broken items seeded");

  // --- Phases ---
  const phases = [
    {
      name: "الدفعة 2026",
      year: "2026",
      status: PhaseStatus.ACTIVE,
      expectedCount: 200,
      selectionTestedCount: 150,
    },
    {
      name: "الدفعة 2025",
      year: "2025",
      status: PhaseStatus.ENDED,
      expectedCount: 180,
      selectionTestedCount: 180,
    },
  ];

  const phaseMap = new Map<string, number>();
  for (const item of phases) {
    const existing = await prisma.phase.findFirst({ where: { name: item.name } });
    if (existing) {
      phaseMap.set(item.name, existing.id);
    } else {
      const result = await prisma.phase.create({ data: item });
      phaseMap.set(item.name, result.id);
    }
  }
  console.log("✅ Phases seeded");

  // --- Specializations ---
  const specializations = [
    { name: "مشاة" },
    { name: "مدفعية" },
    { name: "دبابات" },
    { name: "إشارة" },
  ];

  for (const item of specializations) {
    const existing = await prisma.specialization.findFirst({ where: { name: item.name } });
    if (!existing) {
      await prisma.specialization.create({ data: item });
    }
  }
  console.log("✅ Specializations seeded");

  const specMap = new Map<string, number>();
  for (const item of specializations) {
    const existing = await prisma.specialization.findFirst({ where: { name: item.name } });
    if (existing) {
      specMap.set(item.name, existing.id);
    }
  }

  // --- Weapons ---
  const weapons = [
    { name: "بندقية آلية AK-47" },
    { name: "بندقية قناصة SVD" },
    { name: "رشاش PKC" },
    { name: "بندقية G3" },
  ];

  for (const item of weapons) {
    const existing = await prisma.weapon.findFirst({ where: { name: item.name } });
    if (!existing) {
      await prisma.weapon.create({ data: item });
    }
  }
  console.log("✅ Weapons seeded");

  const weaponMap = new Map<string, number>();
  for (const item of weapons) {
    const existing = await prisma.weapon.findFirst({ where: { name: item.name } });
    if (existing) {
      weaponMap.set(item.name, existing.id);
    }
  }

  // --- Punishment Types ---
  const punishmentTypes = [
    { name: "إنذار", sortOrder: 1 },
    { name: "حجز", sortOrder: 2 },
    { name: "خدمة إضافية", sortOrder: 3 },
    { name: "خفض رتبة", sortOrder: 4 },
    { name: "حبس", sortOrder: 5 },
    { name: "أخرى", sortOrder: 6 },
  ];

  for (const item of punishmentTypes) {
    const existing = await prisma.punishmentType.findFirst({ where: { name: item.name } });
    if (!existing) {
      await prisma.punishmentType.create({ data: item });
    }
  }
  console.log("✅ Punishment types seeded");

  const punishmentTypeMap = new Map<string, number>();
  const typeMapping: Record<string, string> = {
    WARNING: "إنذار",
    RESTRICTION: "حجز",
    EXTRA_DUTY: "خدمة إضافية",
    DEMOTION: "خفض رتبة",
    CONFINEMENT: "حبس",
    OTHER_PUNISHMENT: "أخرى",
  };
  for (const item of punishmentTypes) {
    const existing = await prisma.punishmentType.findFirst({ where: { name: item.name } });
    if (existing) {
      punishmentTypeMap.set(item.name, existing.id);
    }
  }

  // --- Shooting Types ---
  const shootingTypes = [
    {
      name: "بندقية آلية",
      maxScore: 5,
      scoreRanges: "1-5",
      isTrainingAuthority: true,
      sortOrder: 1,
    },
    {
      name: "بندقية قناصة",
      maxScore: 5,
      scoreRanges: "1-5",
      isTrainingAuthority: false,
      sortOrder: 2,
    },
    { name: "رشاش", maxScore: 5, scoreRanges: "1-5", isTrainingAuthority: false, sortOrder: 3 },
  ];

  const shootingTypeMap = new Map<string, number>();
  for (const item of shootingTypes) {
    const existing = await prisma.shootingType.findFirst({ where: { name: item.name } });
    if (existing) {
      shootingTypeMap.set(item.name, existing.id);
    } else {
      const result = await prisma.shootingType.create({ data: item });
      shootingTypeMap.set(item.name, result.id);
    }
  }
  console.log("✅ Shooting types seeded");

  // --- Supply Items ---
  const supplyItems = [
    { name: "بدلة تموين", sortOrder: 1 },
    { name: "حذاء عسكري", sortOrder: 2 },
    { name: "كوفية", sortOrder: 3 },
    { name: "جاكيت شتوي", sortOrder: 4 },
  ];

  const supplyItemMap = new Map<string, number>();
  for (const item of supplyItems) {
    const existing = await prisma.supplyItem.findFirst({ where: { name: item.name } });
    if (existing) {
      supplyItemMap.set(item.name, existing.id);
    } else {
      const result = await prisma.supplyItem.create({ data: item });
      supplyItemMap.set(item.name, result.id);
    }
  }
  console.log("✅ Supply items seeded");

  // --- Transfer Units ---
  const transferUnits = [
    { name: "الإدارة الهندسية" },
    { name: "إدارة الشرطة العسكرية" },
    { name: "إدارة الإمداد والتموين" },
  ];

  for (const item of transferUnits) {
    const existing = await prisma.transferUnit.findFirst({ where: { name: item.name } });
    if (!existing) {
      await prisma.transferUnit.create({ data: item });
    }
  }
  console.log("✅ Transfer units seeded");

  // --- Literacy Courses ---
  const literacyCourses = [
    { name: "تعليم القراءة والكتابة", description: "برنامج أساسي لتعليم القراءة والكتابة" },
    { name: "تطوير المستوى", description: "برنامج لتطوير مهارات القراءة والكتابة" },
    { name: "تعليم الحاسوب", description: "برنامج أساسي لتعلم الحاسوب" },
  ];

  const literacyCourseMap = new Map<string, number>();
  for (const item of literacyCourses) {
    const existing = await prisma.literacyCourse.findFirst({ where: { name: item.name } });
    if (existing) {
      literacyCourseMap.set(item.name, existing.id);
    } else {
      const result = await prisma.literacyCourse.create({ data: item });
      literacyCourseMap.set(item.name, result.id);
    }
  }
  console.log("✅ Literacy courses seeded");

  // --- Users ---
  const users = [
    {
      username: "admin",
      label: "مدير النظام",
      role: "ADMIN" as const,
      userType: "SYSTEM" as const,
      unitId: null,
    },
    {
      username: "commander",
      label: "قائد الكتيبة",
      role: "COMMANDER" as const,
      userType: "UNIT" as const,
      unitId: unitMap.get("الكتيبة الأولى")!,
    },
    {
      username: "officer",
      label: "ضابط",
      role: "OFFICER" as const,
      userType: "UNIT" as const,
      unitId: unitMap.get("الكتيبة الأولى")!,
    },
    {
      username: "viewer",
      label: "مراقب",
      role: "VIEWER" as const,
      userType: "UNIT" as const,
      unitId: null,
    },
    {
      username: "personnel",
      label: "شؤون أفراد",
      role: "PERSONNEL" as const,
      userType: "UNIT" as const,
      unitId: null,
    },
    {
      username: "medical",
      label: "طبيب",
      role: "MEDICAL" as const,
      userType: "UNIT" as const,
      unitId: null,
    },
    {
      username: "security",
      label: "أمن",
      role: "SECURITY" as const,
      userType: "UNIT" as const,
      unitId: null,
    },
    {
      username: "fitness",
      label: "لياقة",
      role: "FITNESS" as const,
      userType: "UNIT" as const,
      unitId: null,
    },
    {
      username: "supplies",
      label: "تموين",
      role: "SUPPLIES" as const,
      userType: "UNIT" as const,
      unitId: null,
    },
    {
      username: "shooting",
      label: "رماية",
      role: "SHOOTING" as const,
      userType: "UNIT" as const,
      unitId: null,
    },
    {
      username: "leader",
      label: "قائد فريق",
      role: "LEADER" as const,
      userType: "UNIT" as const,
      unitId: null,
    },
    {
      username: "leader2",
      label: "قائد فريق 2",
      role: "LEADER2" as const,
      userType: "UNIT" as const,
      unitId: null,
    },
    {
      username: "literacy",
      label: "محارب",
      role: "LITERACY" as const,
      userType: "UNIT" as const,
      unitId: null,
    },
    {
      username: "unit",
      label: "وحدة",
      role: "UNIT" as const,
      userType: "UNIT" as const,
      unitId: unitMap.get("الكتيبة الثانية")!,
    },
  ];

  for (const item of users) {
    const password = await bcrypt.hash(item.username, saltRounds);
    const existing = await prisma.user.findFirst({ where: { username: item.username } });
    if (!existing) {
      await prisma.user.create({
        data: {
          militaryId: `MIL-${item.username.toUpperCase()}`,
          username: item.username,
          label: item.label,
          password,
          role: item.role,
          userType: item.userType,
          unitId: item.unitId,
          jwtVersion: 0,
        },
      });
    }
  }
  console.log("✅ Users seeded (14 users)");

  // --- Soldiers ---
  const soldierNames = [
    "أحمد محمد",
    "خالد علي",
    "مصطفى أحمد",
    "علي حسن",
    "محمد جمال",
    "سامي إبراهيم",
    "وائل سمير",
    "طارق جمال",
    "رشيد محمد",
    "أيمن حسن",
    "ياسر علي",
    "نبيل محمود",
    "أسامة أبو",
    "وليد إبراهيم",
    "سامح محمد",
    "حسين أحمد",
    "إبراهيم رشيد",
    "عمر سمير",
    "قاسم خالد",
    "منصور أحمد",
    "فريد إبراهيم",
    "رياض علي",
    "سعد محمد",
    "فؤاد حسن",
    "مهند أحمد",
    "عمران خالد",
    "باسم علي",
    "رامي جمال",
    "هيثم محمد",
    "يزن إبراهيم",
  ];

  const _governorates: (Government | null)[] = [
    Government.CAIRO,
    Government.GIZA,
    Government.QALYUBIA,
    Government.SHARQIA,
    Government.DAKAHLIA,
    Government.BEHEIRA,
    Government.MINYA,
    Government.ASSIUT,
  ];
  const _religions = ["MUSLIM", "CHRISTIAN"] as const;
  const _maritalStatuses = ["SINGLE", "MARRIED"] as const;
  const _economicStatuses = ["LOW", "MEDIUM", "HIGH"] as const;
  const weaponsList = ["بندقية آلية AK-47", "بندقية قناصة SVD", "رشاش PKC", "بندقية G3"];
  const specs = ["مشاة", "مدفعية", "دبابات", "إشارة"];

  const createdSoldiers: number[] = [];

  for (let i = 0; i < soldierNames.length; i++) {
    const soldierName = soldierNames[i];
    const subUnitIndex = Math.floor(i / 10);
    const barracksIndex = i < 10 ? 0 : i < 20 ? 2 : 3;

    const subUnitKeys = ["السرية الأولى", "السرية الثانية", "السرية الثالثة"];
    const barracksKeys = ["العنبر الأول", "العنبر الثالث", "العنبر الرابع"];

    const existing = await prisma.soldier.findFirst({
      where: { name: soldierName },
    });

    if (!existing) {
      const soldier = await prisma.soldier.create({
        data: {
          militaryNumber: `MIL-2026-${String(i + 1).padStart(4, "0")}`,
          name: soldierName,
          registryNumber: `REG-${String(i + 1).padStart(4, "0")}`,
          phaseId: phaseMap.get("الدفعة 2026")!,
          unitId: i < 20 ? unitMap.get("الكتيبة الأولى")! : unitMap.get("الكتيبة الثانية")!,
          subUnitId: subUnitMap.get(subUnitKeys[subUnitIndex])!,
          barracksId: barracksMap.get(barracksKeys[barracksIndex])!,
          governorate: _governorates[i % _governorates.length],
          maritalStatus: i % 3 === 0 ? MaritalStatus.MARRIED : MaritalStatus.SINGLE,
          religion: i % 10 === 0 ? Religion.CHRISTIAN : Religion.MUSLIM,
          economicStatus: [EconomicStatus.LOW, EconomicStatus.MEDIUM, EconomicStatus.HIGH][i % 3],
          specializationId: specMap.get(specs[i % specs.length]) ?? null,
          weaponId: weaponMap.get(weaponsList[i % weaponsList.length]) ?? null,
          attendanceTypeId: attendanceTypeMap.get("قوة المركز") ?? null,
          subAttendanceTypeId:
            (await prisma.subAttendanceType.findFirst({ where: { name: "موجود بالطابور" } }))?.id ??
            null,
          arrivalDate: new Date("2026-01-01T00:00:00.000Z"),
        },
      });
      createdSoldiers.push(soldier.id);

      await prisma.securityRecord.create({
        data: {
          soldierId: soldier.id,
          status: "CLEAR",
          notes: "",
          updatedBy: "system",
        },
      });
    }
  }
  console.log(`✅ Soldiers seeded (${createdSoldiers.length} soldiers)`);

  // --- Fitness Tests ---
  for (const soldierId of createdSoldiers) {
    const existingTest = await prisma.fitnessTest.findFirst({ where: { soldierId } });
    if (!existingTest) {
      await prisma.fitnessTest.create({
        data: {
          soldierId,
          date: new Date("2026-03-15"),
          pullUps: 15 + Math.floor(Math.random() * 10),
          pullUpsPercent: 70 + Math.random() * 30,
          pushUps: 25 + Math.floor(Math.random() * 15),
          pushUpsPercent: 75 + Math.random() * 25,
          modifiedPushUps: 30,
          modifiedPushUpsPercent: 80,
          sitUps: 35 + Math.floor(Math.random() * 10),
          sitUpsPercent: 80 + Math.random() * 20,
          runTimeSeconds: 600 + Math.floor(Math.random() * 120),
          runPercent: 70 + Math.random() * 30,
          overallPercent: 75 + Math.random() * 20,
          notes: "اختبار لياقة بدنية دوري",
        },
      });
    }
  }
  console.log("✅ Fitness tests seeded");

  // --- Shooting Tests ---
  for (const soldierId of createdSoldiers) {
    const existingTests = await prisma.shootingTest.findMany({ where: { soldierId } });
    if (existingTests.length === 0) {
      for (const [typeName, typeId] of shootingTypeMap) {
        await prisma.shootingTest.create({
          data: {
            soldierId,
            shootingTypeId: typeId,
            date: new Date("2026-02-20"),
            score: 3 + Math.floor(Math.random() * 2),
            notes: typeName === "بندقية آلية" ? "أداء جيد" : null,
          },
        });
      }
    }
  }
  console.log("✅ Shooting tests seeded");

  // --- Medical Visits ---
  const clinics = ["internal_clinic", "external_clinic", "emergancy_clinic", "lgna_olia_clinic"] as const;
  const diagnoses = ["نزلة برد", "وجع أسنان", "إرهاق عضلي", "حساسية جلدية"];
  const treatments = ["أدوية مسكنة", "غسول فموي", "راحة", "مرهم"];
  const hospitals = ["مستشفى武winds", "مستشفىcentral", null];
  const procedures = ["فحص شامل", "علاج أسنان", "علاج طبيعي", null];
  const medicalStatuses = ["لائق", "لائق مؤقتاً", null];
  const referredTos = ["عيادة باطنية", "عيادة عيون", null];

  for (let i = 0; i < Math.min(20, createdSoldiers.length); i++) {
    const soldierId = createdSoldiers[i];
    const existingVisit = await prisma.medicalVisit.findFirst({ where: { soldierId } });
    if (!existingVisit) {
      await prisma.medicalVisit.create({
        data: {
          soldierId,
          date: new Date("2026-03-01"),
          clinic: clinics[i % clinics.length],
          diagnosis: diagnoses[i % diagnoses.length],
          treatment: treatments[i % treatments.length],
          hospital: hospitals[i % hospitals.length],
          procedure: procedures[i % procedures.length],
          medicalStatus: medicalStatuses[i % medicalStatuses.length],
          notes: null,
          referredTo: referredTos[i % referredTos.length],
        },
      });
    }
  }
  console.log("✅ Medical visits seeded");

  // --- Blood Donation Records ---
  const bloodDonationRecords = [
    { date: new Date("2026-02-01"), notes: "حملة تبرع دم ناجحة" },
    { date: new Date("2026-04-01"), notes: "حملة تبرع دم ثانية" },
  ];

  const donationMap: number[] = [];
  for (const item of bloodDonationRecords) {
    const existing = await prisma.bloodDonationRecord.findFirst({
      where: { date: item.date },
    });
    if (existing) {
      donationMap.push(existing.id);
    } else {
      const record = await prisma.bloodDonationRecord.create({ data: item });
      donationMap.push(record.id);
    }
  }

  const donatingSoldiers = createdSoldiers.slice(0, 15);
  for (const soldierId of donatingSoldiers) {
    const existingLink = await prisma.bloodDonationSoldier.findFirst({
      where: { soldierId },
    });
    if (!existingLink) {
      await prisma.bloodDonationSoldier.create({
        data: {
          donationId: donationMap[0],
          soldierId,
        },
      });
    }
  }
  console.log("✅ Blood donation records seeded");

  // --- Serum Records ---
  const serumRecords = [
    { date: new Date("2026-02-15"), serumType: "تيتانوس", notes: "جرعة تطعيمة" },
    { date: new Date("2026-03-15"), serumType: "حمى شائية", notes: "جرعة تطعيمة" },
  ];

  const serumMap: number[] = [];
  for (const item of serumRecords) {
    const existing = await prisma.serumRecord.findFirst({
      where: { date: item.date, serumType: item.serumType },
    });
    if (existing) {
      serumMap.push(existing.id);
    } else {
      const record = await prisma.serumRecord.create({ data: item });
      serumMap.push(record.id);
    }
  }

  const serumSoldiers = createdSoldiers.slice(5, 25);
  for (const soldierId of serumSoldiers) {
    const existingLink = await prisma.serumSoldier.findFirst({
      where: { soldierId },
    });
    if (!existingLink) {
      await prisma.serumSoldier.create({
        data: {
          serumId: serumMap[0],
          soldierId,
        },
      });
    }
  }
  console.log("✅ Serum records seeded");

  // --- Punishment Records ---
  const punishments = [
    {
      soldierId: createdSoldiers[0],
      date: new Date("2026-02-10"),
      type: "WARNING" as const,
      reason: "تأخير في الحضور",
      notes: null,
    },
    {
      soldierId: createdSoldiers[5],
      date: new Date("2026-02-15"),
      type: "RESTRICTION" as const,
      reason: "عدم الالتزام",
      notes: null,
    },
    {
      soldierId: createdSoldiers[10],
      date: new Date("2026-03-01"),
      type: "EXTRA_DUTY" as const,
      reason: "تقصير في الواجب",
      notes: null,
    },
    {
      soldierId: createdSoldiers[15],
      date: new Date("2026-03-05"),
      type: "WARNING" as const,
      reason: "سلوك غير لائق",
      notes: null,
    },
    {
      soldierId: createdSoldiers[20],
      date: new Date("2026-03-10"),
      type: "OTHER_PUNISHMENT" as const,
      reason: "مخالفة بسيطة",
      notes: null,
    },
  ];

  for (const item of punishments) {
    const existing = await prisma.punishmentRecord.findFirst({
      where: { soldierId: item.soldierId, date: item.date },
    });
    if (!existing) {
      const typeName = typeMapping[item.type];
      const punishmentTypeId = punishmentTypeMap.get(typeName);
      if (punishmentTypeId) {
        await prisma.punishmentRecord.create({
          data: {
            soldierId: item.soldierId,
            date: item.date,
            punishmentTypeId,
            reason: item.reason,
            notes: item.notes,
          },
        });
      }
    }
  }
  console.log("✅ Punishment records seeded");

  // --- Dismissal Records ---
  const dismissals = [
    {
      soldierId: createdSoldiers[0],
      scheduledDate: new Date("2026-12-31"),
      reason: "انتهاء فترة الخدمة",
      result: null,
      resultDate: null,
      notes: "مستحق إطلاق سراح",
    },
    {
      soldierId: createdSoldiers[5],
      scheduledDate: new Date("2026-11-30"),
      reason: "أسباب صحية",
      result: "تم التأجيل",
      resultDate: new Date("2026-05-01"),
      notes: "تأجيل لسبب طبي",
    },
    {
      soldierId: createdSoldiers[10],
      scheduledDate: new Date("2026-10-31"),
      reason: "انتهاء فترة التجنيد",
      result: "تم التسريح",
      resultDate: new Date("2026-10-31"),
      notes: "سُلم الشهادة",
    },
  ];

  for (const item of dismissals) {
    const existing = await prisma.dismissalRecord.findFirst({
      where: { soldierId: item.soldierId },
    });
    if (!existing) {
      await prisma.dismissalRecord.create({
        data: {
          soldierId: item.soldierId,
          scheduledDate: item.scheduledDate,
          reason: item.reason,
          result: item.result,
          resultDate: item.resultDate,
          notes: item.notes,
        },
      });
    }
  }
  console.log("✅ Dismissal records seeded");

  // --- Literacy Enrollments ---
  const enrollments = createdSoldiers.slice(0, 20);
  const enrollmentsMap: number[] = [];

  for (let i = 0; i < enrollments.length; i++) {
    const soldierId = enrollments[i];
    const existing = await prisma.literacyEnrollment.findFirst({
      where: { soldierId },
    });
    if (!existing) {
      const courseIds = Array.from(literacyCourseMap.values());
      const enrollment = await prisma.literacyEnrollment.create({
        data: {
          soldierId,
          courseId: courseIds[i % courseIds.length],
          readingLevel: ["ILLITERATE", "BEGINNER", "INTERMEDIATE"][i % 3] as
            | "ILLITERATE"
            | "BEGINNER"
            | "INTERMEDIATE",
          writingLevel: ["ILLITERATE", "BEGINNER", "INTERMEDIATE"][i % 3] as
            | "ILLITERATE"
            | "BEGINNER"
            | "INTERMEDIATE",
          readingWritingLevel: ["ILLITERATE", "BEGINNER", "INTERMEDIATE"][i % 3] as
            | "ILLITERATE"
            | "BEGINNER"
            | "INTERMEDIATE",
          status: "ENROLLED",
        },
      });
      enrollmentsMap.push(enrollment.id);
    }
  }
  console.log("✅ Literacy enrollments seeded");

  // --- Literacy Progress ---
  const progressSteps = [
    "READING_BASICS",
    "READING_INTERMEDIATE",
    "WRITING_BASICS",
    "WRITING_INTERMEDIATE",
  ] as const;

  for (let i = 0; i < Math.min(30, enrollmentsMap.length); i++) {
    const enrollmentId = enrollmentsMap[i];
    for (let j = 0; j < 2; j++) {
      const existing = await prisma.literacyProgress.findFirst({
        where: { enrollmentId },
      });
      if (!existing) {
        await prisma.literacyProgress.create({
          data: {
            enrollmentId,
            date: new Date("2026-03-01"),
            step: progressSteps[j % progressSteps.length],
            score: 60 + Math.floor(Math.random() * 40),
            maxScore: 100,
            notes: null,
          },
        });
      }
    }
  }
  console.log("✅ Literacy progress seeded");

  // --- Supply Distributions ---
  for (const soldierId of createdSoldiers) {
    for (const [_itemName, itemId] of supplyItemMap) {
      const existing = await prisma.supplyDistribution.findFirst({
        where: { soldierId, supplyItemId: itemId },
      });
      if (!existing) {
        await prisma.supplyDistribution.create({
          data: {
            soldierId,
            supplyItemId: itemId,
            distributed: Math.random() > 0.3,
            distributedAt: Math.random() > 0.3 ? new Date("2026-03-01") : null,
            notes: null,
          },
        });
      }
    }
  }
  console.log("✅ Supply distributions seeded");

  // --- Site Content ---
  const existingContent = await prisma.siteContent.findFirst();
  if (!existingContent) {
    await prisma.siteContent.create({
      data: {
        content: DEFAULT_SITE_CONTENT as unknown as Prisma.InputJsonValue,
      },
    });
  }
  console.log("✅ Site content seeded");

  // --- Site Images ---
  const existingImages = await prisma.siteImages.findFirst();
  if (!existingImages) {
    await prisma.siteImages.create({
      data: {
        images: DEFAULT_SITE_IMAGES as unknown as Prisma.InputJsonValue,
      },
    });
  }
  console.log("✅ Site images seeded");

  // --- Theme Colors ---
  const existingTheme = await prisma.themeColor.findFirst();
  if (!existingTheme) {
    await prisma.themeColor.create({
      data: {
        colors: {
          primary: "#1e3a5f",
          secondary: "#2d5a87",
          accent: "#f59e0b",
          background: "#f3f4f6",
          text: "#1f2937",
        },
      },
    });
  }
  console.log("✅ Theme colors seeded");

  console.log(`\n🎉 Seed completed successfully for ${dbName}!\n`);

  await prisma.$disconnect();
}

async function main() {
  const dbUrl = process.env.DATABASE_URL;
  const dbName = process.env.NODE_ENV?.toUpperCase();

  if (!dbUrl || !dbName) {
    throw new Error("Database Url & Database Name are required.");
  }

  await seedDatabase(dbUrl, dbName);

  console.log("\n✅ All databases seeded successfully!");
}

main().catch(console.error);
