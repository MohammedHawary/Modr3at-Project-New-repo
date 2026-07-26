import { BadRequestException, NotFoundException } from "@nestjs/common";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { FitnessTestsService } from "@/modules/fitness-tests/fitness-tests.service.js";

describe("FitnessTestsService", () => {
  const fitnessTestsRepository = {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    findBySoldierId: jest.fn(),
    paginate: jest.fn(),
    findByIdWithSoldier: jest.fn(),
    findAllWithSoldierRelations: jest.fn(),
  };

  const phasesService = { ensurePhaseActive: jest.fn() };
  const prisma = { soldier: { findUnique: jest.fn() } };

  let service: FitnessTestsService;

  beforeEach(() => {
    jest.clearAllMocks();
    fitnessTestsRepository.paginate = jest.fn();
    prisma.soldier.findUnique.mockResolvedValue({ phaseId: null });
    service = new FitnessTestsService(
      fitnessTestsRepository as never,
      phasesService as never,
      prisma as never,
    );
  });

  const mockTest = {
    id: "test-1",
    soldierId: "soldier-1",
    date: new Date("2026-04-12"),
    pushUps: 30,
    pushUpsPercent: 60,
    sitUps: 40,
    sitUpsPercent: 50,
    pullUps: 10,
    pullUpsPercent: 50,
    modifiedPushUps: 20,
    modifiedPushUpsPercent: 40,
    runTimeSeconds: 800,
    runPercent: 70,
    overallPercent: 55,
    notes: "Good progress",
    createdAt: new Date("2026-04-12T10:00:00.000Z"),
  };

  const paginatedResult = { data: [mockTest], meta: {} };
  fitnessTestsRepository.paginate.mockResolvedValue(paginatedResult);

  describe("findAll", () => {
    it("returns all tests when no filter", async () => {
      fitnessTestsRepository.paginate.mockResolvedValue({
        data: [mockTest],
        meta: {},
      });
      const result = await service.findAll();
      expect(result.data).toHaveLength(1);
      expect(result.data[0].id).toBe("test-1");
    });

    it("filters tests by soldierId", async () => {
      fitnessTestsRepository.paginate.mockResolvedValue({
        data: [mockTest],
        meta: {},
      });
      const result = await service.findAll("soldier-1");
      expect(result.data).toHaveLength(1);
      expect(result.data[0].id).toBe("test-1");
    });
  });

  describe("findOne", () => {
    it("returns a single test by id", async () => {
      fitnessTestsRepository.findByIdWithSoldier.mockResolvedValue(mockTest);

      const result = await service.findOne("test-1");

      expect(result.id).toBe("test-1");
    });

    it("throws NotFoundException when test does not exist", async () => {
      fitnessTestsRepository.findByIdWithSoldier.mockResolvedValue(null);

      await expect(service.findOne("non-existent")).rejects.toThrow(NotFoundException);
    });
  });

  describe("create", () => {
    it("creates a new test successfully", async () => {
      prisma.soldier.findUnique.mockResolvedValue({
        id: "soldier-1",
        phaseId: null,
      });
      fitnessTestsRepository.create.mockResolvedValue(mockTest);

      const result = await service.create({
        soldierId: "soldier-1",
        date: "2026-04-12",
        pushUps: 30,
      });

      expect(result.pushUps).toBe(30);
    });

    it("throws BadRequestException when required fields are missing", async () => {
      await expect(service.create({ soldierId: "", date: "" } as any)).rejects.toThrow(
        BadRequestException,
      );
    });

    it("throws NotFoundException when soldier does not exist", async () => {
      prisma.soldier.findUnique.mockResolvedValue(null);

      await expect(
        service.create({
          soldierId: "non-existent",
          date: "2026-04-12",
        }),
      ).rejects.toThrow(NotFoundException);
    });

    it("applies default values for optional fields", async () => {
      prisma.soldier.findUnique.mockResolvedValue({
        id: "soldier-1",
        phaseId: null,
      });
      fitnessTestsRepository.create.mockResolvedValue(mockTest);

      await service.create({
        soldierId: "soldier-1",
        date: "2026-04-12",
      });

      const createCall = fitnessTestsRepository.create.mock.calls[0][0];
      expect(createCall.data.pushUps).toBe(0);
      expect(createCall.data.sitUps).toBe(0);
    });
  });

  describe("update", () => {
    it("updates an existing test", async () => {
      fitnessTestsRepository.findByIdWithSoldier.mockResolvedValue(mockTest);
      fitnessTestsRepository.update.mockResolvedValue({
        ...mockTest,
        pushUps: 40,
      });

      const result = await service.update("test-1", { pushUps: 40 });

      expect(result.pushUps).toBe(40);
    });

    it("throws NotFoundException when updating non-existent test", async () => {
      fitnessTestsRepository.findByIdWithSoldier.mockResolvedValue(null);

      await expect(service.update("non-existent", { pushUps: 40 })).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe("remove", () => {
    it("deletes a test successfully", async () => {
      fitnessTestsRepository.findByIdWithSoldier.mockResolvedValue(mockTest);
      fitnessTestsRepository.delete.mockResolvedValue(mockTest);

      const result = await service.remove("test-1");

      expect(fitnessTestsRepository.delete).toHaveBeenCalledWith({
        where: { id: "test-1" },
      });
      expect(result.success).toBe(true);
    });

    it("throws NotFoundException when deleting non-existent test", async () => {
      fitnessTestsRepository.findByIdWithSoldier.mockResolvedValue(null);

      await expect(service.remove("non-existent")).rejects.toThrow(NotFoundException);
    });
  });
});
