import { NotFoundException } from "@nestjs/common";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { SecurityRecordsService } from "@/modules/security-records/security-records.service.js";
import { SecurityStatus } from "../../generated/prisma/client.js";

describe("SecurityRecordsService", () => {
  const securityRecordsRepository = {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    findBySoldierIdWithRelations: jest.fn(),
    upsert: jest.fn(),
    paginate: jest.fn(),
    getSoldiersSummary: jest.fn(),
    countSoldiers: jest.fn(),
    buildEffectiveStatusWhere: jest.fn(),
  };

  const phasesService = { ensurePhaseActive: jest.fn() };
  const prisma = { soldier: { findUnique: jest.fn() }, phase: { findUnique: jest.fn() } };

  let service: SecurityRecordsService;

  beforeEach(() => {
    jest.clearAllMocks();
    prisma.soldier.findUnique.mockResolvedValue({ phaseId: null });
    prisma.phase.findUnique.mockResolvedValue({ id: 1 });
    securityRecordsRepository.buildEffectiveStatusWhere.mockImplementation((status: string) => ({
      mockStatus: status,
    }));
    service = new SecurityRecordsService(
      securityRecordsRepository as never,
      phasesService as never,
      prisma as never,
    );
  });

  const mockRecord = {
    id: "record-1",
    soldierId: "soldier-1",
    status: SecurityStatus.CLEAR,
    notes: "Clear record",
    updatedBy: "admin-1",
    updatedAt: new Date("2026-04-12T10:00:00.000Z"),
  };

  const paginatedResult = { data: [mockRecord], meta: {} };
  securityRecordsRepository.paginate.mockResolvedValue(paginatedResult);

  describe("findAll", () => {
    it("returns all records when no filters", async () => {
      securityRecordsRepository.paginate.mockResolvedValue({
        data: [mockRecord],
        meta: {},
      });
      const result = await service.findAll();
      expect(result.data).toHaveLength(1);
      expect(result.data[0].id).toBe("record-1");
    });

    it("filters records by soldierId", async () => {
      securityRecordsRepository.paginate.mockResolvedValue({
        data: [mockRecord],
        meta: {},
      });
      const result = await service.findAll("soldier-1");
      expect(result.data).toHaveLength(1);
      expect(result.data[0].id).toBe("record-1");
    });

    it("filters records by status", async () => {
      securityRecordsRepository.paginate.mockResolvedValue({
        data: [mockRecord],
        meta: {},
      });
      const result = await service.findAll(undefined, "CLEAR");
      expect(result.data).toHaveLength(1);
      expect(result.data[0].status).toBe("CLEAR");
    });
  });

  describe("getSoldiersSummary", () => {
    it("returns soldier-first rows and defaults missing records to CLEAR", async () => {
      securityRecordsRepository.getSoldiersSummary.mockResolvedValue({
        data: [
          {
            id: 1,
            name: "Soldier One",
            militaryNumber: "1001",
            registryNumber: "R-1001",
            governorate: null,
            unit: { id: 7, name: "Unit 7" },
            securityRecords: null,
            createdAt: new Date("2026-01-01T00:00:00.000Z"),
            updatedAt: new Date("2026-01-02T00:00:00.000Z"),
          },
          {
            id: 2,
            name: "Soldier Two",
            militaryNumber: "1002",
            registryNumber: "R-1002",
            governorate: null,
            unit: { id: 7, name: "Unit 7" },
            securityRecords: { id: 22, status: SecurityStatus.RESTRICTED },
            createdAt: new Date("2026-01-03T00:00:00.000Z"),
            updatedAt: new Date("2026-01-04T00:00:00.000Z"),
          },
        ],
        meta: {
          total: 2,
          page: 1,
          limit: 25,
          totalPages: 1,
          hasPreviousPage: false,
          hasNextPage: false,
        },
      });
      securityRecordsRepository.countSoldiers
        .mockResolvedValueOnce(10)
        .mockResolvedValueOnce(3)
        .mockResolvedValueOnce(2)
        .mockResolvedValueOnce(5);

      const result = await service.getSoldiersSummary({
        phaseId: 1,
        page: 1,
        limit: 25,
      });

      expect(result.meta.total).toBe(2);
      expect(result.data[0]).toMatchObject({
        id: 1,
        securityStatus: SecurityStatus.CLEAR,
        hasSecurityRecord: false,
        securityRecordId: null,
      });
      expect(result.data[1]).toMatchObject({
        id: 2,
        securityStatus: SecurityStatus.RESTRICTED,
        hasSecurityRecord: true,
        securityRecordId: 22,
      });
      expect(result.stats).toEqual({
        totalSoldiers: 10,
        tracked: 3,
        underReview: 2,
        notMonitored: 5,
      });
    });

    it("applies effective CLEAR filtering to include not monitored soldiers", async () => {
      securityRecordsRepository.getSoldiersSummary.mockResolvedValue({
        data: [],
        meta: {
          total: 4,
          page: 1,
          limit: 25,
          totalPages: 1,
          hasPreviousPage: false,
          hasNextPage: false,
        },
      });
      securityRecordsRepository.countSoldiers.mockResolvedValue(4);

      const result = await service.getSoldiersSummary({
        phaseId: 1,
        status: SecurityStatus.CLEAR,
      });

      expect(securityRecordsRepository.getSoldiersSummary).toHaveBeenCalledWith(
        {
          AND: [
            { phaseId: 1 },
            { mockStatus: SecurityStatus.CLEAR },
          ],
        },
        { page: 1, limit: 25 },
      );
      expect(result.stats).toEqual({
        totalSoldiers: 4,
        tracked: 0,
        underReview: 0,
        notMonitored: 4,
      });
    });
  });

  describe("findOne", () => {
    it("returns a single record by soldierId", async () => {
      securityRecordsRepository.findBySoldierIdWithRelations.mockResolvedValue(mockRecord);

      const result = await service.findOne("soldier-1");

      expect(result.soldierId).toBe("soldier-1");
    });

    it("throws NotFoundException when record does not exist", async () => {
      securityRecordsRepository.findBySoldierIdWithRelations.mockResolvedValue(null);

      await expect(service.findOne("non-existent")).rejects.toThrow(NotFoundException);
    });
  });

  describe("update", () => {
    it("updates an existing record", async () => {
      prisma.soldier.findUnique.mockResolvedValue({
        id: "soldier-1",
        phaseId: null,
      });
      securityRecordsRepository.upsert.mockResolvedValue({
        ...mockRecord,
        status: SecurityStatus.RESTRICTED,
      });

      const result = await service.update(
        "soldier-1",
        {
          status: SecurityStatus.RESTRICTED,
        },
        "admin-1",
      );

      expect(result.status).toBe(SecurityStatus.RESTRICTED);
    });

    it("creates a new record when it does not exist (upsert)", async () => {
      prisma.soldier.findUnique.mockResolvedValue({
        id: "soldier-1",
        phaseId: null,
      });
      securityRecordsRepository.upsert.mockResolvedValue({
        ...mockRecord,
        status: SecurityStatus.UNDER_REVIEW,
      });

      const result = await service.update("soldier-1", {}, "admin-1");

      expect(result).toBeDefined();
    });

    it("throws NotFoundException when soldier does not exist", async () => {
      prisma.soldier.findUnique.mockResolvedValue(null);

      await expect(
        service.update("non-existent", { status: SecurityStatus.CLEAR }, "admin-1"),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe("remove", () => {
    it("deletes a record successfully", async () => {
      securityRecordsRepository.findBySoldierIdWithRelations.mockResolvedValue(mockRecord);
      securityRecordsRepository.delete.mockResolvedValue(mockRecord);

      const result = await service.remove("soldier-1");

      expect(securityRecordsRepository.delete).toHaveBeenCalledWith({
        where: { soldierId: "soldier-1" },
      });
      expect(result.success).toBe(true);
    });

    it("throws NotFoundException when deleting non-existent record", async () => {
      securityRecordsRepository.findBySoldierIdWithRelations.mockResolvedValue(null);

      await expect(service.remove("non-existent")).rejects.toThrow(NotFoundException);
    });
  });
});
