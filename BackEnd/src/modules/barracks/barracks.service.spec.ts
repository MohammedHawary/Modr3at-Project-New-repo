import { BadRequestException, NotFoundException } from "@nestjs/common";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { BarracksService } from "@/modules/barracks/barracks.service.js";

describe("BarracksService", () => {
  const barracksRepository = {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    findBySubUnitId: jest.fn(),
    paginate: jest.fn(),
    findFirst: jest.fn(),
  };

  const prisma = {
    subUnit: { findFirst: jest.fn() },
    soldier: { count: jest.fn() },
    $transaction: jest.fn(),
  };

  const eventEmitter = { emit: jest.fn() };

  let service: BarracksService;

  beforeEach(() => {
    jest.clearAllMocks();
    barracksRepository.paginate = jest.fn();
    barracksRepository.findMany.mockResolvedValue(paginatedResult.data);
    prisma.soldier.count.mockResolvedValue(0);
    prisma.$transaction.mockImplementation(async (callback: any) => callback({
      barracks: {
        update: jest.fn(),
        findUniqueOrThrow: jest.fn().mockResolvedValue(mockBarracks),
      },
      barracksResourceItem: {
        deleteMany: jest.fn(),
        createMany: jest.fn(),
      },
    }));
    service = new BarracksService(barracksRepository as never, prisma as never, eventEmitter as never);
  });

  const mockBarracks = {
    id: "barracks-1",
    subUnitId: "sub-unit-1",
    name: "Barracks 1",
    capacity: 50,
    brokenBeds: 2,
    brokenLockers: 1,
    resourceItems: [
      { id: 1, barracksId: 1, name: "المراتب", workingCount: 48, brokenCount: 2, sortOrder: 1 },
    ],
    createdAt: new Date("2026-04-12T10:00:00.000Z"),
    subUnit: { id: "sub-unit-1", name: "Sub Unit 1" },
  };

  const paginatedResult = {
    data: [
      {
        id: "barracks-1",
        subUnitId: "sub-unit-1",
        name: "Barracks 1",
        capacity: 50,
        brokenBeds: 0,
        brokenLockers: 0,
        resourceItems: [],
        createdAt: new Date(),
        subUnit: { id: "sub-unit-1", name: "Sub Unit 1" },
      },
    ],
    meta: {},
  };
  describe("findAll", () => {
    it("returns all barracks when no filter", async () => {
      const result = await service.findAll();
      expect(result.data).toHaveLength(1);
      expect(result.data[0].id).toBe("barracks-1");
      expect(barracksRepository.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: undefined,
          include: expect.any(Object),
        }),
      );
    });

    it("filters barracks by subUnitId", async () => {
      const result = await service.findAll(1, 25, 1);
      expect(result.data).toHaveLength(1);
      expect(result.data[0].id).toBe("barracks-1");
      expect(barracksRepository.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { subUnitId: 1 } }),
      );
    });

    it("naturally sorts barracks names descending inside each sub unit", async () => {
      const barracksRows = [
        { ...mockBarracks, id: 38, subUnitId: 1, name: "عنبر 9" },
        { ...mockBarracks, id: 36, subUnitId: 1, name: "عنبر 8" },
        { ...mockBarracks, id: 48, subUnitId: 1, name: "عنبر 19" },
        { ...mockBarracks, id: 49, subUnitId: 2, name: "عنبر 1" },
      ];
      barracksRepository.findMany.mockResolvedValue(barracksRows);

      const result = await service.findAll();

      expect(result.data.map((barracks) => barracks.name)).toEqual([
        "عنبر 19",
        "عنبر 9",
        "عنبر 8",
        "عنبر 1",
      ]);
    });
  });

  describe("findOne", () => {
    it("returns a single barracks by id", async () => {
      barracksRepository.findFirst.mockResolvedValue(mockBarracks);

      const result = await service.findOne("barracks-1");

      expect(result.id).toBe("barracks-1");
    });

    it("throws NotFoundException when barracks does not exist", async () => {
      barracksRepository.findFirst.mockResolvedValue(null);

      await expect(service.findOne("non-existent")).rejects.toThrow(NotFoundException);
    });
  });

  describe("create", () => {
    it("creates a new barracks successfully", async () => {
      prisma.subUnit.findFirst.mockResolvedValue({ id: "sub-unit-1" });
      barracksRepository.create.mockResolvedValue(mockBarracks);

      const result = await service.create({
        subUnitId: "sub-unit-1",
        name: "Barracks 1",
        capacity: 50,
      });

      expect(result.name).toBe("Barracks 1");
    });

    it("throws BadRequestException when required fields are missing", async () => {
      await expect(service.create({ subUnitId: "", name: "" } as any)).rejects.toThrow(
        BadRequestException,
      );
    });

    it("applies default values for optional fields", async () => {
      prisma.subUnit.findFirst.mockResolvedValue({ id: "sub-unit-1" });
      barracksRepository.create.mockResolvedValue(mockBarracks);

      await service.create({
        subUnitId: "sub-unit-1",
        name: "Barracks 1",
      });

      const createCall = barracksRepository.create.mock.calls[0][0];
      expect(createCall.data.capacity).toBe(0);
      expect(createCall.data.brokenBeds).toBe(0);
      expect(createCall.data.brokenLockers).toBe(0);
      expect(createCall.data.resourceItems.create).toHaveLength(8);
      expect(createCall.data.resourceItems.create).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ name: "سلك زباب", workingCount: 6, brokenCount: 0 }),
          expect.objectContaining({ name: "دواية", workingCount: 6, brokenCount: 0 }),
          expect.objectContaining({ name: "لمبة", workingCount: 6, brokenCount: 0 }),
          expect.objectContaining({ name: "مروحة", workingCount: 3, brokenCount: 0 }),
          expect.objectContaining({ name: "صاعق نموس", workingCount: 2, brokenCount: 0 }),
          expect.objectContaining({ name: "باب", workingCount: 1, brokenCount: 0 }),
        ]),
      );
    });

    it("rejects resource items where total does not match working plus broken", async () => {
      prisma.subUnit.findFirst.mockResolvedValue({ id: "sub-unit-1" });

      await expect(service.create({
        subUnitId: 1,
        name: "Barracks 1",
        capacity: 10,
        items: [{ name: "لمبة", totalCount: 10, workingCount: 8, brokenCount: 1 }],
      })).rejects.toThrow(BadRequestException);
    });
  });

  describe("update", () => {
    it("updates an existing barracks", async () => {
      barracksRepository.findFirst.mockResolvedValue(mockBarracks);
      barracksRepository.update.mockResolvedValue({
        ...mockBarracks,
        name: "Updated Barracks",
      });

      const result = await service.update("barracks-1", {
        name: "Updated Barracks",
      });

      expect(result.name).toBe("Updated Barracks");
    });

    it("replaces resource items when updating with items", async () => {
      barracksRepository.findFirst.mockResolvedValue(mockBarracks);

      await service.update(1, {
        capacity: 50,
        items: [{ name: "لمبة", workingCount: 45, brokenCount: 5 }],
      });

      expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    });

    it("throws NotFoundException when updating non-existent barracks", async () => {
      barracksRepository.findFirst.mockResolvedValue(null);

      await expect(service.update("non-existent", { name: "New Name" })).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe("remove", () => {
    it("deletes a barracks successfully", async () => {
      barracksRepository.findFirst.mockResolvedValue(mockBarracks);
      barracksRepository.delete.mockResolvedValue(mockBarracks);

      const result = await service.remove("barracks-1");

      expect(barracksRepository.delete).toHaveBeenCalledWith({
        where: { id: "barracks-1" },
      });
      expect(result.success).toBe(true);
    });

    it("throws NotFoundException when deleting non-existent barracks", async () => {
      barracksRepository.findFirst.mockResolvedValue(null);

      await expect(service.remove("non-existent")).rejects.toThrow(NotFoundException);
    });
  });
});
