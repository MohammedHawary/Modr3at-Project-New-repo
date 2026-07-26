import { BadRequestException, NotFoundException } from "@nestjs/common";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { SerumRecordsService } from "@/modules/serum-records/serum-records.service.js";

describe("SerumRecordsService", () => {
  const serumRecordsRepository = {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    findWithSoldiers: jest.fn(),
    createWithSoldiers: jest.fn(),
    updateWithSoldiers: jest.fn(),
    paginate: jest.fn(),
  };

  const phasesService = { ensurePhaseActive: jest.fn() };
  const prisma = { soldier: { findMany: jest.fn() } };

  let service: SerumRecordsService;

  beforeEach(() => {
    jest.clearAllMocks();
    serumRecordsRepository.paginate = jest.fn();
    prisma.soldier.findMany.mockResolvedValue([{ phaseId: null }]);
    service = new SerumRecordsService(
      serumRecordsRepository as never,
      phasesService as never,
      prisma as never,
    );
  });

  const mockRecord = {
    id: 1,
    serumType: "تيتانوس",
    date: new Date("2026-04-12"),
    notes: "Follow up next month",
    createdAt: new Date("2026-04-12T10:00:00.000Z"),
    soldiers: [{ soldierId: 1 }, { soldierId: 2 }],
  };

  const paginatedResult = {
    data: [
      {
        id: 1,
        date: new Date(),
        serumType: "Type A",
        notes: "",
        createdAt: new Date(),
        soldiers: [{ soldierId: 1 }],
      },
    ],
    meta: {},
  };
  serumRecordsRepository.paginate.mockResolvedValue(paginatedResult);

  describe("findAll", () => {
    it("returns all serum records", async () => {
      serumRecordsRepository.paginate.mockResolvedValue(paginatedResult);
      const result = await service.findAll();
      expect(result.data).toHaveLength(1);
      expect(result.data[0].id).toBe(1);
    });

    it("returns empty array when no records exist", async () => {
      serumRecordsRepository.paginate.mockResolvedValue({ data: [], meta: {} });
      const result = await service.findAll();
      expect(result.data).toEqual([]);
    });
  });

  describe("findOne", () => {
    it("returns a single record by id", async () => {
      serumRecordsRepository.findWithSoldiers.mockResolvedValue(mockRecord);

      const result = await service.findOne(1);

      expect(result.id).toBe(1);
    });

    it("throws NotFoundException when record does not exist", async () => {
      serumRecordsRepository.findWithSoldiers.mockResolvedValue(null);

      await expect(service.findOne(99999)).rejects.toThrow(NotFoundException);
    });
  });

  describe("create", () => {
    it("creates a new record successfully", async () => {
      serumRecordsRepository.createWithSoldiers.mockResolvedValue(mockRecord);

      const result = await service.create({
        serumType: "تيتانوس",
        date: "2026-04-12",
        soldierIds: [1, 2],
      });

      expect(result.serumType).toBe("تيتانوس");
    });

    it("throws BadRequestException when required fields are missing", async () => {
      await expect(
        service.create({ serumType: "", date: "", soldierIds: [] } as any),
      ).rejects.toThrow(BadRequestException);
    });

    it("throws BadRequestException when soldierIds is empty", async () => {
      await expect(
        service.create({
          serumType: "تيتانوس",
          date: "2026-04-12",
          soldierIds: [],
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe("update", () => {
    it("updates an existing record", async () => {
      serumRecordsRepository.findWithSoldiers.mockResolvedValue(mockRecord);
      serumRecordsRepository.updateWithSoldiers.mockResolvedValue({
        ...mockRecord,
        serumType: "Updated Type",
      });

      const result = await service.update(1, {
        serumType: "Updated Type",
      });

      expect(result.serumType).toBe("Updated Type");
    });

    it("throws NotFoundException when updating non-existent record", async () => {
      serumRecordsRepository.findWithSoldiers.mockResolvedValue(null);

      await expect(service.update(99999, { serumType: "New Type" })).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe("remove", () => {
    it("deletes a record successfully", async () => {
      serumRecordsRepository.findWithSoldiers.mockResolvedValue(mockRecord);
      serumRecordsRepository.delete.mockResolvedValue(mockRecord);

      const result = await service.remove(1);

      expect(serumRecordsRepository.delete).toHaveBeenCalledWith({
        where: { id: 1 },
      });
      expect(result.success).toBe(true);
    });

    it("throws NotFoundException when deleting non-existent record", async () => {
      serumRecordsRepository.findWithSoldiers.mockResolvedValue(null);

      await expect(service.remove(99999)).rejects.toThrow(NotFoundException);
    });
  });
});
