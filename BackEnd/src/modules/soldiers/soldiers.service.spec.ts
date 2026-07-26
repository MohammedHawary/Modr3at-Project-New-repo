import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from "@nestjs/common";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { SoldiersService } from "@/modules/soldiers/soldiers.service.js";
import {
  MaritalStatus,
  Religion,
  EconomicStatus,
  Government,
} from "../../generated/prisma/client.js";

describe("SoldiersService", () => {
  const unitUser = {
    id: 99,
    role: "UNIT",
    userType: "UNIT" as const,
    unitId: 1,
  };

  const mockSoldier = {
    id: 1,
    name: "John Doe",
    militaryNumber: "MIL-001",
    registryNumber: "REG-001",
    unitId: 1,
    subUnitId: 1,
    barracksId: 1,
    phaseId: 1,
    weapon: "AK-47",
    specialization: "Infantry",
    religion: Religion.MUSLIM,
    governorate: Government.CAIRO,
    maritalStatus: MaritalStatus.SINGLE,
    economicStatus: EconomicStatus.MEDIUM,
    attendanceTypeId: 1,
    attendanceType: { id: 1, name: "موجود", color: "#000", affectsStrength: false, sortOrder: 1 },
    subAttendanceTypeId: 1,
    subAttendanceType: { id: 1, name: "ترحيل طبيعي", color: "#111", sortOrder: 1, attendanceTypeId: 1 },
    secondaryAttendance: "",
    transferUnit: null,
    transferDate: null,
    arrivalDate: null,
    createdAt: new Date("2026-04-12T10:00:00.000Z"),
    updatedAt: new Date("2026-04-12T10:00:00.000Z"),
    unit: { id: 1, name: "First Unit" },
    subUnit: { id: 1, name: "Sub Unit 1" },
    barracks: { id: 1, name: "Barracks 1" },
    phase: { id: 1, name: "Phase 1" },
  };

  const paginatedResult = { data: [mockSoldier], meta: {} };

  const soldiersRepository = {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    findByMilitaryNumberInPhase: jest.fn(),
    findFirstByMilitaryNumberExcludingId: jest.fn(),
    findByMilitaryNumbersInPhases: jest.fn(),
    updateMany: jest.fn(),
    paginate: jest.fn(),
    findFirst: jest.fn(),
  };

  const securityRecordsRepository = {
    create: jest.fn(),
  };

  const tx = {
    soldier: { create: jest.fn() },
    securityRecord: { create: jest.fn() },
  };

  const prisma = {
    soldier: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      groupBy: jest.fn(),
    },
    barracks: { findFirst: jest.fn() },
    unit: { findUnique: jest.fn() },
    weapon: { findUnique: jest.fn() },
    specialization: { findUnique: jest.fn() },
    attendanceType: { findUnique: jest.fn(), findFirst: jest.fn() },
    subAttendanceType: { findFirst: jest.fn(), findUnique: jest.fn() },
    $transaction: jest.fn((fn: (tx: typeof tx) => unknown) => fn(tx)),
  };

  const eventEmitter = { emit: jest.fn() };

  const phasesService = { ensurePhaseActive: jest.fn() };

  let service: SoldiersService;

  beforeEach(() => {
    jest.clearAllMocks();
    soldiersRepository.paginate = jest.fn();
    service = new SoldiersService(
      soldiersRepository as never,
      securityRecordsRepository as never,
      prisma as never,
      eventEmitter as never,
      phasesService as never,
    );
    soldiersRepository.paginate.mockResolvedValue(paginatedResult);
    prisma.barracks.findFirst.mockResolvedValue({
      id: 1,
      name: "Barracks 1",
      capacity: 5,
      brokenBeds: 0,
      brokenLockers: 0,
    });
    prisma.soldier.count.mockResolvedValue(0);
    prisma.subAttendanceType.findUnique.mockResolvedValue({
      id: 1,
      name: "ترحيل طبيعي",
      attendanceTypeId: 1,
    });
    prisma.soldier.findMany.mockResolvedValue([]);
    prisma.unit.findUnique.mockResolvedValue({ id: 1, name: "First Unit" });
    prisma.weapon.findUnique.mockResolvedValue({ id: 1, name: "AK-47" });
    prisma.specialization.findUnique.mockResolvedValue(null);
    prisma.attendanceType.findUnique.mockResolvedValue(null);
    prisma.attendanceType.findFirst.mockResolvedValue({ id: 1, name: "حاضر" });
    prisma.subAttendanceType.findFirst.mockResolvedValue({ id: 1, attendanceTypeId: 1 });
  });

  describe("findAll", () => {
    it("returns all soldiers with their relations", async () => {
      soldiersRepository.paginate.mockResolvedValue({
        data: [mockSoldier],
        meta: {},
      });
      const result = await service.findAll();
      expect(result.data).toHaveLength(1);
      expect(result.data[0].id).toBe(1);
    });

    it("returns empty array when no soldiers exist", async () => {
      soldiersRepository.paginate.mockResolvedValue({ data: [], meta: {} });
      const result = await service.findAll();
      expect(result.data).toEqual([]);
    });

    it("scopes UNIT users to their own unit", async () => {
      await service.findAll(undefined, unitUser);

      expect(soldiersRepository.paginate).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { unitId: 1 },
        }),
        { page: 1, limit: 25 },
      );
    });

    it("rejects cross-unit filtering for UNIT users", async () => {
      await expect(service.findAll({ unitId: 2 }, unitUser)).rejects.toThrow(ForbiddenException);
    });
  });

  describe("findOne", () => {
    it("returns a single soldier by id", async () => {
      soldiersRepository.findFirst.mockResolvedValue(mockSoldier);

      const result = await service.findOne(1);

      expect(soldiersRepository.findFirst).toHaveBeenCalledWith({
        where: { id: 1 },
        include: {
          unit: true,
          subUnit: true,
          barracks: true,
          phase: true,
          weapon: true,
          specialization: true,
          attendanceType: true,
          subAttendanceType: true,
        },
      });
      expect(result.id).toBe(1);
    });

    it("throws NotFoundException when soldier does not exist", async () => {
      soldiersRepository.findFirst.mockResolvedValue(null);

      await expect(service.findOne(99999)).rejects.toThrow(NotFoundException);
    });

    it("scopes soldier lookup to UNIT user's unit", async () => {
      soldiersRepository.findFirst.mockResolvedValue(mockSoldier);

      await service.findOne(1, unitUser);

      expect(soldiersRepository.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 1, unitId: 1 },
        }),
      );
    });
  });

  describe("create", () => {
    it("creates a new soldier successfully", async () => {
      soldiersRepository.findByMilitaryNumberInPhase.mockResolvedValue(null);
      prisma.soldier.findFirst.mockResolvedValue(null);
      tx.soldier.create.mockResolvedValue(mockSoldier);

      const result = await service.create({
        name: "John Doe",
        militaryNumber: "MIL-001",
        registryNumber: "REG-001",
        unitId: 1,
      });

      expect(soldiersRepository.findByMilitaryNumberInPhase).toHaveBeenCalledWith("MIL-001", 1);
      expect(tx.soldier.create).toHaveBeenCalled();
      expect(result.success).toBe(true);
      expect(result.id).toBe(1);
    });

    it("throws ConflictException when military number already exists", async () => {
      soldiersRepository.findByMilitaryNumberInPhase.mockResolvedValue(mockSoldier);

      await expect(
        service.create({
          name: "John Doe",
          militaryNumber: "MIL-001",
          registryNumber: "REG-001",
        }),
      ).rejects.toThrow(ConflictException);
    });

    it("applies default values when optional fields are not provided", async () => {
      soldiersRepository.findByMilitaryNumberInPhase.mockResolvedValue(null);
      prisma.soldier.findFirst.mockResolvedValue(null);
      tx.soldier.create.mockResolvedValue(mockSoldier);

      await service.create({
        name: "John Doe",
        militaryNumber: "MIL-002",
        registryNumber: "REG-002",
      });

      const createCall = tx.soldier.create.mock.calls[0][0];
      expect(createCall.data.weaponId).toBe(1);
      expect(createCall.data.specializationId).toBeNull();
      expect(createCall.data.religion).toBe(Religion.MUSLIM);
      expect(createCall.data.maritalStatus).toBe(MaritalStatus.SINGLE);
    });
  });

  describe("update", () => {
    it("updates an existing soldier", async () => {
      soldiersRepository.findFirst.mockResolvedValue(mockSoldier);
      soldiersRepository.findFirstByMilitaryNumberExcludingId.mockResolvedValue(null);
      soldiersRepository.update.mockResolvedValue({
        ...mockSoldier,
        name: "Updated Name",
      });

      const result = await service.update(1, { name: "Updated Name" });

      expect(result.name).toBe("Updated Name");
    });

    it("throws NotFoundException when updating non-existent soldier", async () => {
      soldiersRepository.findFirst.mockResolvedValue(null);

      await expect(service.update(99999, { name: "New Name" })).rejects.toThrow(NotFoundException);
    });

    it("throws ConflictException when military number conflicts with another soldier", async () => {
      soldiersRepository.findFirst.mockResolvedValue(mockSoldier);
      soldiersRepository.findFirstByMilitaryNumberExcludingId.mockResolvedValue({
        id: 2,
        militaryNumber: "MIL-002",
      });

      await expect(service.update(1, { militaryNumber: "MIL-002" })).rejects.toThrow(
        ConflictException,
      );
    });

    it("clears subUnitId and barracksId when transferUnitId is set", async () => {
      soldiersRepository.findFirst.mockResolvedValue(mockSoldier);
      soldiersRepository.update.mockResolvedValue({
        ...mockSoldier,
        transferUnitId: 1,
        subUnitId: null,
        barracksId: null,
      });

      const result = await service.update(1, {
        transferUnitId: 1,
      });

      expect(soldiersRepository.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 1 },
          data: expect.objectContaining({ transferUnitId: 1 }),
        }),
      );
      expect(result.subUnitId).toBeNull();
      expect(result.barracksId).toBeNull();
    });

    it("prevents UNIT users from moving soldiers to another unit", async () => {
      soldiersRepository.findFirst.mockResolvedValue(mockSoldier);

      await expect(service.update(1, { unitId: 2 }, unitUser)).rejects.toThrow(ForbiddenException);
    });

    it("accepts legacy secondaryAttendance and resolves it to subAttendanceTypeId", async () => {
      soldiersRepository.findFirst.mockResolvedValue(mockSoldier);
      prisma.subAttendanceType.findMany = jest.fn().mockResolvedValue([{ id: 7 }]);
      prisma.subAttendanceType.findUnique.mockResolvedValue({
        id: 7,
        name: "ترحيل طبيعي",
        attendanceTypeId: 1,
      });
      soldiersRepository.update.mockResolvedValue({
        ...mockSoldier,
        subAttendanceType: { id: 7, name: "ترحيل طبيعي", color: "#111", sortOrder: 1 },
      });

      await service.update(1, { secondaryAttendance: "ترحيل طبيعي" });

      expect(prisma.subAttendanceType.findMany).toHaveBeenCalledWith({
        where: { name: "ترحيل طبيعي", attendanceTypeId: 1 },
        select: { id: true },
        take: 2,
      });
      expect(soldiersRepository.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ subAttendanceTypeId: 7 }),
        }),
      );
    });

    it("blocks assigning a soldier to a full barracks", async () => {
      soldiersRepository.findFirst.mockResolvedValue(mockSoldier);
      prisma.soldier.count.mockResolvedValue(5);

      await expect(service.update(1, { barracksId: 1 })).rejects.toThrow(BadRequestException);
    });
  });

  describe("remove", () => {
    it("deletes a soldier successfully", async () => {
      soldiersRepository.findFirst.mockResolvedValue(mockSoldier);
      soldiersRepository.delete.mockResolvedValue(mockSoldier);

      const result = await service.remove(1);

      expect(soldiersRepository.delete).toHaveBeenCalledWith({
        where: { id: 1 },
      });
      expect(result.id).toBe(1);
    });

    it("throws NotFoundException when deleting non-existent soldier", async () => {
      soldiersRepository.findFirst.mockResolvedValue(null);

      await expect(service.remove(99999)).rejects.toThrow(NotFoundException);
    });
  });

  describe("bulkUpdate", () => {
    it("updates multiple soldiers by registry number", async () => {
      prisma.soldier.findMany
        .mockResolvedValueOnce([{ id: 1, phaseId: null, attendanceTypeId: null, militaryNumber: "MIL-001" }])
        .mockResolvedValueOnce([{ id: 2, phaseId: null, attendanceTypeId: null, militaryNumber: "MIL-002" }]);
      soldiersRepository.update.mockResolvedValue({} as never);

      const result = await service.bulkUpdate({
        updates: [
          { registryNumber: "RN001", unitId: 2 },
          { registryNumber: "RN002", barracksId: 5, economicStatus: "HIGH" },
        ],
      });

      expect(result.success).toBe(true);
      expect(result.updated).toBe(2);
    });

    it("skips entries with no updatable fields", async () => {
      const result = await service.bulkUpdate({
        updates: [{ registryNumber: "RN001" }],
      });

      expect(result.success).toBe(true);
      expect(result.updated).toBe(0);
    });

    it("skips unknown registry numbers silently", async () => {
      prisma.soldier.findMany.mockResolvedValue([]);

      const result = await service.bulkUpdate({
        updates: [{ registryNumber: "UNKNOWN", unitId: 2 }],
      });

      expect(result.success).toBe(true);
      expect(result.updated).toBe(0);
    });

    it("clears fields when null is passed", async () => {
      prisma.soldier.findMany.mockResolvedValue([{ id: 1, phaseId: null, attendanceTypeId: null, militaryNumber: "MIL-001" }]);
      soldiersRepository.update.mockResolvedValue({} as never);

      await service.bulkUpdate({
        updates: [{ registryNumber: "RN001", unitId: null }],
      });

      const updateCall = soldiersRepository.update.mock.calls[0][0];
      expect(updateCall.data.unitId).toBeNull();
    });

    it("rejects cross-unit bulk updates for UNIT users", async () => {
      await expect(
        service.bulkUpdate(
          {
            updates: [{ registryNumber: "RN001", unitId: 2 }],
          },
          unitUser,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it("looks up bulk updates only inside UNIT user's unit", async () => {
      prisma.soldier.findMany.mockResolvedValue([{ id: 1, phaseId: null, attendanceTypeId: null, militaryNumber: "MIL-001" }]);
      soldiersRepository.update.mockResolvedValue({} as never);

      await service.bulkUpdate(
        {
          updates: [{ registryNumber: "RN001", barracksId: 5 }],
        },
        unitUser,
      );

      expect(prisma.soldier.findMany).toHaveBeenCalledWith({
        where: {
          registryNumber: "RN001",
          unitId: 1,
        },
        select: { id: true, phaseId: true, attendanceTypeId: true, militaryNumber: true },
        take: 2,
      });
    });
  });
});
