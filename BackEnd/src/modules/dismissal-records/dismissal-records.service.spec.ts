import { BadRequestException, NotFoundException } from "@nestjs/common";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { DismissalRecordsService } from "@/modules/dismissal-records/dismissal-records.service.js";

describe("DismissalRecordsService", () => {
  const dismissalRecordsRepository = {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    paginate: jest.fn(),
    findByIdWithSoldier: jest.fn(),
  };

  const phasesService = { ensurePhaseActive: jest.fn() };
  const prisma = { soldier: { findUnique: jest.fn() } };

  let service: DismissalRecordsService;

  beforeEach(() => {
    jest.clearAllMocks();
    dismissalRecordsRepository.paginate = jest.fn();
    prisma.soldier.findUnique.mockResolvedValue({ phaseId: null });
    service = new DismissalRecordsService(
      dismissalRecordsRepository as never,
      phasesService as never,
      prisma as never,
    );
  });

  const mockRecord = {
    id: "record-1",
    soldierId: "soldier-1",
    scheduledDate: new Date("2026-04-15"),
    reason: "Medical examination",
    result: null,
    resultDate: null,
    notes: null,
    createdAt: new Date("2026-04-12T10:00:00.000Z"),
    soldier: { id: "soldier-1", name: "John Doe" },
  };

  const paginatedResult = {
    data: [
      {
        id: "record-1",
        soldierId: "soldier-1",
        scheduledDate: new Date(),
        reason: "Medical",
        createdAt: new Date(),
        soldier: { id: "soldier-1", name: "John Doe" },
      },
    ],
    meta: {},
  };
  dismissalRecordsRepository.paginate.mockResolvedValue(paginatedResult);

  describe("findAll", () => {
    it("returns all records when no filter", async () => {
      dismissalRecordsRepository.paginate.mockResolvedValue(paginatedResult);
      const result = await service.findAll();
      expect(result.data).toHaveLength(1);
      expect(result.data[0].id).toBe("record-1");
    });

    it("filters records by soldierId", async () => {
      dismissalRecordsRepository.paginate.mockResolvedValue(paginatedResult);
      const result = await service.findAll("soldier-1");
      expect(result.data).toHaveLength(1);
      expect(result.data[0].id).toBe("record-1");
    });
  });

  describe("findOne", () => {
    it("returns a single record by id", async () => {
      dismissalRecordsRepository.findByIdWithSoldier.mockResolvedValue(mockRecord);

      const result = await service.findOne("record-1");

      expect(result.id).toBe("record-1");
    });

    it("throws NotFoundException when record does not exist", async () => {
      dismissalRecordsRepository.findByIdWithSoldier.mockResolvedValue(null);

      await expect(service.findOne("non-existent")).rejects.toThrow(NotFoundException);
    });
  });

  describe("create", () => {
    it("creates a new record successfully", async () => {
      prisma.soldier.findUnique.mockResolvedValue({
        id: "soldier-1",
        phaseId: null,
      });
      dismissalRecordsRepository.create.mockResolvedValue(mockRecord);

      const result = await service.create({
        soldierId: "soldier-1",
        scheduledDate: "2026-04-15",
        reason: "Medical examination",
      });

      expect(result.reason).toBe("Medical examination");
    });

    it("throws BadRequestException when required fields are missing", async () => {
      await expect(
        service.create({ soldierId: "", scheduledDate: "", reason: "" } as any),
      ).rejects.toThrow(BadRequestException);
    });

    it("throws NotFoundException when soldier does not exist", async () => {
      prisma.soldier.findUnique.mockResolvedValue(null);

      await expect(
        service.create({
          soldierId: "non-existent",
          scheduledDate: "2026-04-15",
          reason: "Medical examination",
        }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe("update", () => {
    it("updates an existing record", async () => {
      dismissalRecordsRepository.findByIdWithSoldier.mockResolvedValue(mockRecord);
      dismissalRecordsRepository.update.mockResolvedValue({
        ...mockRecord,
        result: "لائق",
      });

      const result = await service.update("record-1", { result: "لائق" });

      expect(result.result).toBe("لائق");
    });

    it("throws NotFoundException when updating non-existent record", async () => {
      dismissalRecordsRepository.findByIdWithSoldier.mockResolvedValue(null);

      await expect(service.update("non-existent", { result: "لائق" })).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe("remove", () => {
    it("deletes a record successfully", async () => {
      dismissalRecordsRepository.findByIdWithSoldier.mockResolvedValue(mockRecord);
      dismissalRecordsRepository.delete.mockResolvedValue(mockRecord);

      const result = await service.remove("record-1");

      expect(dismissalRecordsRepository.delete).toHaveBeenCalledWith({
        where: { id: "record-1" },
      });
      expect(result.success).toBe(true);
    });

    it("throws NotFoundException when deleting non-existent record", async () => {
      dismissalRecordsRepository.findByIdWithSoldier.mockResolvedValue(null);

      await expect(service.remove("non-existent")).rejects.toThrow(NotFoundException);
    });
  });
});
