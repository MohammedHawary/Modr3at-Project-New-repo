import { ConflictException, NotFoundException, BadRequestException } from "@nestjs/common";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { PhaseStatus, Government } from "../../generated/prisma/enums.js";
import { PhasesService } from "./phases.service.js";
import type { PhasesRepository } from "./phases.repository.js";
import type { PhaseBackupDto } from "./types/phase-export.types.js";
import type { PhaseRecord, PhaseWithRelations } from "./types/phases.types.js";

type FindPhaseMock = (args: Record<string, unknown>) => Promise<PhaseRecord | null>;
type FindManyPhasesMock = (args?: Record<string, unknown>) => Promise<PhaseRecord[]>;
type MutatePhaseMock = (args: Record<string, unknown>) => Promise<PhaseRecord>;
type CountPhasesMock = (args?: Record<string, unknown>) => Promise<number>;
type PaginatePhasesMock = (
  args: Record<string, unknown> | undefined,
  params: { page: number; limit: number },
) => Promise<{ data: PhaseRecord[]; meta: Record<string, unknown> }>;
type FindPhaseWithRelationsMock = (id: number) => Promise<PhaseWithRelations | null>;
type ImportPhaseTransactionMock = (
  backupDto: PhaseBackupDto,
) => Promise<{ id: number; name: string; year: string }>;

type MockPhasesRepository = {
  findUnique: jest.MockedFunction<FindPhaseMock>;
  findMany: jest.MockedFunction<FindManyPhasesMock>;
  create: jest.MockedFunction<MutatePhaseMock>;
  update: jest.MockedFunction<MutatePhaseMock>;
  delete: jest.MockedFunction<MutatePhaseMock>;
  findFirst: jest.MockedFunction<FindPhaseMock>;
  count: jest.MockedFunction<CountPhasesMock>;
  paginate: jest.MockedFunction<PaginatePhasesMock>;
  findPhaseWithAllRelations: jest.MockedFunction<FindPhaseWithRelationsMock>;
  importPhaseTransaction: jest.MockedFunction<ImportPhaseTransactionMock>;
};

describe("PhasesService", () => {
  const phasesRepository: MockPhasesRepository = {
    findUnique: jest.fn<FindPhaseMock>(),
    findMany: jest.fn<FindManyPhasesMock>(),
    create: jest.fn<MutatePhaseMock>(),
    update: jest.fn<MutatePhaseMock>(),
    delete: jest.fn<MutatePhaseMock>(),
    findFirst: jest.fn<FindPhaseMock>(),
    count: jest.fn<CountPhasesMock>(),
    paginate: jest.fn<PaginatePhasesMock>(),
    findPhaseWithAllRelations: jest.fn<FindPhaseWithRelationsMock>(),
    importPhaseTransaction: jest.fn<ImportPhaseTransactionMock>(),
  };

  let service: PhasesService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new PhasesService(phasesRepository as unknown as PhasesRepository);
  });

  const mockPhase = {
    id: 1,
    name: "Phase 1",
    year: "2026",
    status: PhaseStatus.ACTIVE,
    expectedCount: 100,
    endedAt: null as Date | null,
    createdAt: new Date("2026-04-12T10:00:00.000Z"),
  };

  describe("findAll", () => {
    beforeEach(() => {
      phasesRepository.paginate.mockResolvedValue({ data: [mockPhase], meta: {} });
    });

    it("returns all phases ordered by status then createdAt", async () => {
      const result = await service.findAll();
      expect(result.data).toHaveLength(1);
      expect(result.data[0].id).toBe(1);
    });
  });

  describe("findAll empty", () => {
    beforeEach(() => {
      phasesRepository.paginate.mockResolvedValue({ data: [], meta: {} });
    });

    it("returns empty array when no phases exist", async () => {
      const result = await service.findAll();
      expect(result.data).toEqual([]);
    });
  });

  describe("findOne", () => {
    it("returns a single phase by id", async () => {
      phasesRepository.findUnique.mockResolvedValue(mockPhase);

      const result = await service.findOne(1);

      expect(phasesRepository.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
      });
      expect(result.id).toBe(1);
    });

    it("throws NotFoundException when phase does not exist", async () => {
      phasesRepository.findUnique.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe("create", () => {
    it("creates a new phase successfully", async () => {
      phasesRepository.findFirst.mockResolvedValue(null);
      phasesRepository.count.mockResolvedValue(0);
      phasesRepository.create.mockResolvedValue(mockPhase);

      const result = await service.create({
        name: "Phase 1",
        year: "2026",
        expectedCount: 100,
      });

      expect(phasesRepository.findFirst).toHaveBeenCalledWith({
        where: { name: "Phase 1", year: "2026" },
      });
      expect(phasesRepository.count).toHaveBeenCalledWith({
        where: { status: PhaseStatus.ACTIVE },
      });
      expect(result.name).toBe("Phase 1");
    });

    it("throws ConflictException when name+year combination already exists", async () => {
      phasesRepository.findFirst.mockResolvedValue(mockPhase);

      await expect(
        service.create({ name: "Phase 1", year: "2026", expectedCount: 100 }),
      ).rejects.toThrow(ConflictException);
    });

    it("throws ConflictException when 2 active phases already exist", async () => {
      phasesRepository.findFirst.mockResolvedValue(null);
      phasesRepository.count.mockResolvedValue(2);

      await expect(
        service.create({ name: "New Phase", year: "2027", expectedCount: 50 }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe("update", () => {
    it("updates an existing phase successfully", async () => {
      phasesRepository.findUnique.mockResolvedValue(mockPhase);
      phasesRepository.count.mockResolvedValue(1);
      phasesRepository.update.mockResolvedValue({
        ...mockPhase,
        expectedCount: 150,
      });

      const result = await service.update(1, {
        expectedCount: 150,
      });

      expect(result.expectedCount).toBe(150);
    });

    it("throws NotFoundException when updating non-existent phase", async () => {
      phasesRepository.findUnique.mockResolvedValue(null);

      await expect(service.update(999, { expectedCount: 150 })).rejects.toThrow(NotFoundException);
    });
  });

  describe("exportPhase", () => {
    it("throws NotFoundException when phase does not exist", async () => {
      phasesRepository.findPhaseWithAllRelations.mockResolvedValue(null);

      await expect(service.exportPhase(999)).rejects.toThrow(NotFoundException);
    });

    it("exports phase with soldiers and related data", async () => {
      const phaseWithSoldiers = {
        id: 1,
        name: "Phase 1",
        year: "2026",
        status: PhaseStatus.ACTIVE,
        expectedCount: 100,
        endedAt: null,
        createdAt: new Date("2026-04-12T10:00:00.000Z"),
        soldiers: [
          {
            id: 1,
            militaryNumber: "12345",
            name: "Soldier 1",
            registryNumber: "REG001",
            unitId: 1,
            subUnitId: 1,
            barracksId: 1,
            phaseId: 1,
            weapon: "AK47",
            specialization: "Infantry",
            religion: "MUSLIM" as const,
            governorate: Government.CAIRO,
            maritalStatus: "SINGLE" as const,
            economicStatus: "MEDIUM" as const,
            attendanceTypeId: 1,
            secondaryAttendance: "",
            transferUnit: null,
            transferDate: null,
            arrivalDate: new Date("2026-01-01"),
            unit: { id: 1, name: "Unit 1" },
            subUnit: { id: 1, name: "SubUnit 1" },
            barracks: { id: 1, name: "Barracks 1" },
            fitnessTests: [],
            shootingTests: [],
            medicalVisits: [],
            punishmentRecords: [],
            dismissalRecords: [],
            securityRecord: null,
            literacyEnrollments: [],
            supplyDistributions: [],
            bloodDonations: [],
            serumAdministrations: [],
          },
        ],
      };

      phasesRepository.findPhaseWithAllRelations.mockResolvedValue(phaseWithSoldiers);

      const result = await service.exportPhase(1);

      expect(phasesRepository.findPhaseWithAllRelations).toHaveBeenCalledWith(1);
      expect(result.version).toBe("1.0");
      expect(result.phase.name).toBe("Phase 1");
      expect(result.soldiers).toHaveLength(1);
      expect(result.soldiers[0].militaryNumber).toBe("12345");
    });
  });

  describe("importPhase", () => {
    const validBackup = {
      version: "1.0",
      exportedAt: "2026-04-12T10:00:00.000Z",
      phase: {
        name: "Imported Phase",
        year: "2026",
        status: "ACTIVE",
        expectedCount: 50,
        endedAt: null,
        createdAt: "2026-04-12T10:00:00.000Z",
      },
      soldiers: [],
    };

    it("throws BadRequestException for unsupported version", async () => {
      await expect(
        service.importPhase({ ...validBackup, version: "2.0" } as never),
      ).rejects.toThrow(BadRequestException);
    });

    it("calls repository importPhaseTransaction with valid backup", async () => {
      phasesRepository.importPhaseTransaction.mockResolvedValue({
        id: 2,
        name: "Imported Phase",
        year: "2026",
      });
      phasesRepository.findUnique.mockResolvedValue({
        id: 2,
        name: "Imported Phase",
        year: "2026",
        status: PhaseStatus.ACTIVE,
        expectedCount: 50,
        endedAt: null,
        createdAt: new Date("2026-04-12T10:00:00.000Z"),
      });

      await service.importPhase(validBackup as never);

      expect(phasesRepository.importPhaseTransaction).toHaveBeenCalledWith(
        expect.objectContaining({
          version: "1.0",
          phase: expect.objectContaining({ name: "Imported Phase" }),
        }),
      );
    });
  });

  describe("import from file", () => {
    it("imports phase from parsed JSON backup", async () => {
      phasesRepository.importPhaseTransaction.mockResolvedValue({
        id: 3,
        name: "File Import Phase",
        year: "2026",
      });
      phasesRepository.findUnique.mockResolvedValue({
        id: 3,
        name: "File Import Phase",
        year: "2026",
        status: PhaseStatus.ACTIVE,
        expectedCount: 30,
        endedAt: null,
        createdAt: new Date("2026-04-12T10:00:00.000Z"),
      });

      const backupJson = JSON.stringify({
        version: "1.0",
        exportedAt: "2026-04-12T10:00:00.000Z",
        phase: {
          name: "File Import Phase",
          year: "2026",
          status: "ACTIVE",
          expectedCount: 30,
          endedAt: null,
          createdAt: "2026-04-12T10:00:00.000Z",
        },
        soldiers: [],
      });

      await service.importPhase(JSON.parse(backupJson) as never);

      expect(phasesRepository.importPhaseTransaction).toHaveBeenCalled();
    });

    it("throws BadRequestException for invalid JSON", async () => {
      await expect(service.importPhase("not json" as never)).rejects.toThrow(BadRequestException);
    });
  });
});
