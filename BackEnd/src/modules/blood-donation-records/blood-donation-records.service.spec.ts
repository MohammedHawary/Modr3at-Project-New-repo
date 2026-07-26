import { BadRequestException, NotFoundException } from "@nestjs/common";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { BloodDonationRecordsService } from "@/modules/blood-donation-records/blood-donation-records.service.js";

describe("BloodDonationRecordsService", () => {
  const bloodDonationRecordsRepository = {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    delete: jest.fn(),
    findWithSoldiers: jest.fn(),
    createWithSoldiers: jest.fn(),
    paginate: jest.fn(),
  };

  const phasesService = { ensurePhaseActive: jest.fn() };
  const prisma = { soldier: { findMany: jest.fn() } };

  let service: BloodDonationRecordsService;

  beforeEach(() => {
    jest.clearAllMocks();
    bloodDonationRecordsRepository.paginate = jest.fn();
    prisma.soldier.findMany.mockResolvedValue([{ phaseId: null }]);
    service = new BloodDonationRecordsService(
      bloodDonationRecordsRepository as never,
      phasesService as never,
      prisma as never,
    );
  });

  const mockRecord = {
    id: 1,
    date: new Date("2026-04-12"),
    notes: "Successful donation",
    createdAt: new Date("2026-04-12T10:00:00.000Z"),
    soldiers: [{ soldierId: 1 }, { soldierId: 2 }],
  };

  const paginatedResult = { data: [mockRecord], meta: {} };
  bloodDonationRecordsRepository.paginate.mockResolvedValue(paginatedResult);

  describe("findAll", () => {
    it("returns all blood donation records", async () => {
      bloodDonationRecordsRepository.paginate.mockResolvedValue({
        data: [mockRecord],
        meta: {},
      });
      const result = await service.findAll();
      expect(result.data).toHaveLength(1);
      expect(result.data[0].id).toBe(1);
      expect(result.data[0].soldierIds).toEqual([1, 2]);
    });

    it("returns empty array when no records exist", async () => {
      bloodDonationRecordsRepository.paginate.mockResolvedValue({
        data: [],
        meta: {},
      });
      const result = await service.findAll();
      expect(result.data).toEqual([]);
    });
  });

  describe("findOne", () => {
    it("returns a single record by id", async () => {
      bloodDonationRecordsRepository.findWithSoldiers.mockResolvedValue(mockRecord);

      const result = await service.findOne(1);

      expect(result.id).toBe(1);
    });

    it("throws NotFoundException when record does not exist", async () => {
      bloodDonationRecordsRepository.findWithSoldiers.mockResolvedValue(null);

      await expect(service.findOne(99999)).rejects.toThrow(NotFoundException);
    });
  });

  describe("create", () => {
    it("creates a new record successfully", async () => {
      bloodDonationRecordsRepository.createWithSoldiers.mockResolvedValue(mockRecord);

      const result = await service.create({
        date: "2026-04-12",
        soldierIds: [1, 2],
      });

      expect(result.date).toEqual(expect.any(Date));
    });

    it("throws BadRequestException when required fields are missing", async () => {
      await expect(service.create({ date: "", soldierIds: [] } as any)).rejects.toThrow(
        BadRequestException,
      );
    });

    it("throws BadRequestException when soldierIds is empty", async () => {
      await expect(
        service.create({
          date: "2026-04-12",
          soldierIds: [],
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe("remove", () => {
    it("deletes a record successfully", async () => {
      bloodDonationRecordsRepository.findWithSoldiers.mockResolvedValue(mockRecord);
      bloodDonationRecordsRepository.delete.mockResolvedValue(mockRecord);

      const result = await service.remove(1);

      expect(bloodDonationRecordsRepository.delete).toHaveBeenCalledWith({
        where: { id: 1 },
      });
      expect(result.success).toBe(true);
    });

    it("throws NotFoundException when deleting non-existent record", async () => {
      bloodDonationRecordsRepository.findWithSoldiers.mockResolvedValue(null);

      await expect(service.remove(99999)).rejects.toThrow(NotFoundException);
    });
  });
});
