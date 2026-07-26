import { BadRequestException, NotFoundException } from "@nestjs/common";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { ShootingTestsService } from "@/modules/shooting-tests/shooting-tests.service.js";

describe("ShootingTestsService", () => {
  const shootingTestsRepository = {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    paginate: jest.fn(),
    create: jest.fn(),
    delete: jest.fn(),
    findBySoldierId: jest.fn(),
    findByShootingTypeId: jest.fn(),
    update: jest.fn(),
    findByIdWithRelations: jest.fn(),
    findShootingTypeById: jest.fn(),
    findSoldiersWithShootingTests: jest.fn(),
  };

  const phasesService = { ensurePhaseActive: jest.fn() };
  const prisma = {
    soldier: { findUnique: jest.fn(), findMany: jest.fn() },
    shootingType: { findMany: jest.fn() },
    shootingTest: { findFirst: jest.fn(), create: jest.fn(), update: jest.fn() },
  };

  let service: ShootingTestsService;

  beforeEach(() => {
    jest.clearAllMocks();
    prisma.soldier.findUnique.mockResolvedValue({ phaseId: null });
    phasesService.ensurePhaseActive.mockResolvedValue(undefined);
    service = new ShootingTestsService(
      shootingTestsRepository as never,
      phasesService as never,
      prisma as never,
    );
  });

  const mockTest = {
    id: "test-1",
    soldierId: "soldier-1",
    shootingTypeId: "type-1",
    score: 3,
    date: new Date("2026-04-12"),
    notes: "Good shooting",
    createdAt: new Date("2026-04-12T10:00:00.000Z"),
  };

  describe("findAll", () => {
    it("returns all tests when no filters", async () => {
      shootingTestsRepository.paginate.mockResolvedValue({
        data: [mockTest],
        meta: {
          total: 1,
          page: 1,
          limit: 25,
          totalPages: 1,
          hasPreviousPage: false,
          hasNextPage: false,
        },
      });

      const result = await service.findAll();

      expect(result.data).toHaveLength(1);
    });

    it("applies combined filters in paginated query", async () => {
      shootingTestsRepository.paginate.mockResolvedValue({
        data: [mockTest],
        meta: {
          total: 1,
          page: 1,
          limit: 25,
          totalPages: 1,
          hasPreviousPage: false,
          hasNextPage: false,
        },
      });

      const result = await service.findAll({
        soldierId: "soldier-1" as never,
        shootingTypeId: "type-1" as never,
      });

      expect(result.data).toHaveLength(1);
      expect(shootingTestsRepository.paginate).toHaveBeenCalledTimes(1);
    });
  });

  describe("findOne", () => {
    it("returns a test by id", async () => {
      shootingTestsRepository.findByIdWithRelations.mockResolvedValue(mockTest);

      const result = await service.findOne("test-1");

      expect(result.id).toBe("test-1");
    });

    it("throws NotFoundException when not found", async () => {
      shootingTestsRepository.findByIdWithRelations.mockResolvedValue(null);

      await expect(service.findOne("non-existent")).rejects.toThrow(NotFoundException);
    });
  });

  describe("create", () => {
    it("creates a test successfully", async () => {
      prisma.soldier.findUnique.mockResolvedValue({ id: "soldier-1", phaseId: null });
      shootingTestsRepository.findShootingTypeById.mockResolvedValue({ id: "type-1", maxScore: 4 });
      shootingTestsRepository.create.mockResolvedValue(mockTest);

      const result = await service.create({
        soldierId: "soldier-1",
        shootingTypeId: "type-1",
        score: 3,
        date: "2026-04-12",
      });

      expect(result.score).toBe(3);
    });

    it("throws BadRequestException when required fields missing", async () => {
      await expect(
        service.create({ soldierId: "", shootingTypeId: "", score: 0, date: "" } as any),
      ).rejects.toThrow(BadRequestException);
    });

    it("throws NotFoundException when soldier not found", async () => {
      prisma.soldier.findUnique.mockResolvedValue(null);

      await expect(
        service.create({
          soldierId: "bad",
          shootingTypeId: "type-1",
          score: 3,
          date: "2026-04-12",
        }),
      ).rejects.toThrow(NotFoundException);
    });

    it("throws BadRequestException when score exceeds max", async () => {
      prisma.soldier.findUnique.mockResolvedValue({ id: "soldier-1", phaseId: null });
      shootingTestsRepository.findShootingTypeById.mockResolvedValue({ id: "type-1", maxScore: 4 });

      await expect(
        service.create({
          soldierId: "soldier-1",
          shootingTypeId: "type-1",
          score: 5,
          date: "2026-04-12",
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe("remove", () => {
    it("deletes a test successfully", async () => {
      shootingTestsRepository.findByIdWithRelations.mockResolvedValue(mockTest);
      shootingTestsRepository.delete.mockResolvedValue(mockTest);

      const result = await service.remove("test-1");

      expect(result.success).toBe(true);
    });

    it("throws NotFoundException when not found", async () => {
      shootingTestsRepository.findByIdWithRelations.mockResolvedValue(null);

      await expect(service.remove("non-existent")).rejects.toThrow(NotFoundException);
    });
  });

  describe("bulkUpdate", () => {
    beforeEach(() => {
      prisma.shootingType.findMany.mockResolvedValue([
        { id: 1, name: "رماية هواء", maxScore: 4 },
      ]);
      prisma.soldier.findMany.mockResolvedValue([
        { id: 10, registryNumber: "5001", militaryNumber: "1001", unitId: 1 },
        { id: 11, registryNumber: "5002", militaryNumber: "1002", unitId: 1 },
      ]);
    });

    it("creates, updates, and ignores exact duplicate rows", async () => {
      prisma.shootingTest.findFirst
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({ id: 20, score: 1, notes: "" })
        .mockResolvedValueOnce({ id: 21, score: 3, notes: "same" });
      prisma.shootingTest.create.mockResolvedValue({ id: 30 });
      prisma.shootingTest.update.mockResolvedValue({ id: 20 });

      const result = await service.bulkUpdate({
        phaseId: 5,
        rows: [
          { registryNumber: "5001", militaryNumber: "1001", score: "3", shootingTypeName: "رماية هواء", date: "2026-07-21", notes: "" },
          { registryNumber: "5002", militaryNumber: "1002", score: "2", shootingTypeName: "رماية هواء", date: "2026-07-21", notes: "" },
          { registryNumber: "5002", militaryNumber: "1002", score: "3", shootingTypeName: "رماية هواء", date: "2026-07-22", notes: "same" },
        ],
      });

      expect(result.created).toBe(1);
      expect(result.updated).toBe(1);
      expect(result.ignored).toBe(1);
      expect(result.failed).toBe(0);
      expect(prisma.shootingTest.create).toHaveBeenCalledTimes(1);
      expect(prisma.shootingTest.update).toHaveBeenCalledWith({
        where: { id: 20 },
        data: { score: 2, notes: "" },
      });
    });

    it("returns row-level errors for invalid imported values", async () => {
      const result = await service.bulkUpdate({
        phaseId: 5,
        rows: [
          { registryNumber: "5001", score: "text", shootingTypeName: "رماية هواء", date: "2026-07-21" },
          { registryNumber: "5001", score: "-1", shootingTypeName: "رماية هواء", date: "2026-07-21" },
          { registryNumber: "5001", score: "5", shootingTypeName: "رماية هواء", date: "2026-07-21" },
          { registryNumber: "5001", score: "3", shootingTypeName: "نوع غير موجود", date: "2026-07-21" },
          { registryNumber: "5001", score: "3", shootingTypeName: "رماية هواء", date: "21/07/2026" },
        ],
      });

      expect(result.failed).toBe(5);
      expect(prisma.shootingTest.create).not.toHaveBeenCalled();
      expect(prisma.shootingTest.update).not.toHaveBeenCalled();
    });
  });
});
