import { ConflictException, NotFoundException } from "@nestjs/common";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { UnitsService } from "@/modules/units/units.service.js";

describe("UnitsService", () => {
  const unitsRepository = {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    findByUniqueName: jest.fn(),
    findFirstByNameExcludingId: jest.fn(),
    countRelations: jest.fn(),
    findSubUnitByNameAndUnitId: jest.fn(),
    createSubUnit: jest.fn(),
    paginate: jest.fn(),
  };

  const cacheService = { get: jest.fn(), set: jest.fn(), del: jest.fn() };
  const invalidationService = { invalidateUnits: jest.fn(), invalidateSubUnits: jest.fn() };
  const eventEmitter = { emit: jest.fn() };

  let service: UnitsService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new UnitsService(
      unitsRepository as never,
      cacheService as never,
      invalidationService as never,
      eventEmitter as never,
    );
  });

  const mockUnit = {
    id: "unit-1",
    name: "First Unit",
    commander: "Commander A",
    description: "Test unit",
    createdAt: new Date("2026-04-12T10:00:00.000Z"),
    subUnits: [
      {
        id: "sub-unit-1",
        unitId: "unit-1",
        name: "Sub Unit 1",
        type: "PLATOON" as const,
        commander: "Sub Commander",
        description: "Test sub unit",
        createdAt: new Date("2026-04-12T10:00:00.000Z"),
      },
    ],
  };

  describe("findAll", () => {
    unitsRepository.paginate.mockResolvedValue({ data: [mockUnit], meta: {} });
    it("returns all units with their sub-units", async () => {
      const result = await service.findAll();
      expect(result.data).toHaveLength(1);
      expect(result.data[0].id).toBe("unit-1");
      expect(result.data[0].subUnits).toHaveLength(1);
    });

    it("returns empty array when no units exist", async () => {
      unitsRepository.paginate.mockResolvedValue({ data: [], meta: {} });
      const result = await service.findAll();
      expect(result.data).toEqual([]);
    });
  });

  describe("findOne", () => {
    it("returns a single unit by id", async () => {
      unitsRepository.findUnique.mockResolvedValue(mockUnit);

      const result = await service.findOne("unit-1");

      expect(unitsRepository.findUnique).toHaveBeenCalledWith({
        where: { id: "unit-1" },
        include: { subUnits: true },
      });
      expect(result.id).toBe("unit-1");
    });

    it("throws NotFoundException when unit does not exist", async () => {
      unitsRepository.findUnique.mockResolvedValue(null);

      await expect(service.findOne("non-existent")).rejects.toThrow(NotFoundException);
    });
  });

  describe("findSubUnits", () => {
    it("returns sub-units for a unit", async () => {
      unitsRepository.findUnique.mockResolvedValue(mockUnit);

      const result = await service.findSubUnits("unit-1");

      expect(result).toHaveLength(1);
      expect(result[0].unitId).toBe("unit-1");
    });
  });

  describe("create", () => {
    it("creates a new unit successfully", async () => {
      unitsRepository.findByUniqueName.mockResolvedValue(null);
      unitsRepository.create.mockResolvedValue(mockUnit);

      const result = await service.create({
        name: "New Unit",
        commander: "Commander",
        description: "Description",
      });

      expect(unitsRepository.findByUniqueName).toHaveBeenCalledWith("New Unit");
      expect(unitsRepository.create).toHaveBeenCalledWith({
        data: {
          name: "New Unit",
          commander: "Commander",
          description: "Description",
        },
        include: { subUnits: true },
      });
      expect(result.name).toBe("First Unit");
    });

    it("throws ConflictException when unit name already exists", async () => {
      unitsRepository.findByUniqueName.mockResolvedValue(mockUnit);

      await expect(service.create({ name: "First Unit" })).rejects.toThrow(ConflictException);
    });
  });

  describe("update", () => {
    it("updates an existing unit", async () => {
      unitsRepository.findUnique.mockResolvedValue(mockUnit);
      unitsRepository.findFirstByNameExcludingId.mockResolvedValue(null);
      unitsRepository.update.mockResolvedValue({
        ...mockUnit,
        name: "Updated Unit",
      });

      const result = await service.findOne("unit-1");
      await service.update("unit-1", { name: "Updated Unit" });

      expect(result.id).toBe("unit-1");
    });

    it("throws NotFoundException when updating non-existent unit", async () => {
      unitsRepository.findUnique.mockResolvedValue(null);

      await expect(service.update("non-existent", { name: "New Name" })).rejects.toThrow(
        NotFoundException,
      );
    });

    it("throws ConflictException when name conflicts with another unit", async () => {
      unitsRepository.findUnique.mockResolvedValue(mockUnit);
      unitsRepository.findFirstByNameExcludingId.mockResolvedValue({
        id: "unit-2",
        name: "Existing Unit",
      });

      await expect(service.update("unit-1", { name: "Existing Unit" })).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe("remove", () => {
    it("deletes a unit successfully when no relations exist", async () => {
      unitsRepository.findUnique.mockResolvedValue(mockUnit);
      unitsRepository.countRelations.mockResolvedValue({
        subUnits: 0,
        soldiers: 0,
        users: 0,
      });
      unitsRepository.delete.mockResolvedValue(mockUnit);

      const result = await service.remove("unit-1");

      expect(unitsRepository.delete).toHaveBeenCalledWith({
        where: { id: "unit-1" },
      });
      expect(result.id).toBe("unit-1");
    });

    it("throws ConflictException when unit has sub-units", async () => {
      unitsRepository.findUnique.mockResolvedValue(mockUnit);
      unitsRepository.countRelations.mockResolvedValue({
        subUnits: 1,
        soldiers: 0,
        users: 0,
      });

      await expect(service.remove("unit-1")).rejects.toThrow(ConflictException);
    });

    it("throws ConflictException when unit has soldiers", async () => {
      unitsRepository.findUnique.mockResolvedValue(mockUnit);
      unitsRepository.countRelations.mockResolvedValue({
        subUnits: 0,
        soldiers: 5,
        users: 0,
      });

      await expect(service.remove("unit-1")).rejects.toThrow(ConflictException);
    });

    it("throws ConflictException when unit has users", async () => {
      unitsRepository.findUnique.mockResolvedValue(mockUnit);
      unitsRepository.countRelations.mockResolvedValue({
        subUnits: 0,
        soldiers: 0,
        users: 2,
      });

      await expect(service.remove("unit-1")).rejects.toThrow(ConflictException);
    });

    it("throws NotFoundException when deleting non-existent unit", async () => {
      unitsRepository.findUnique.mockResolvedValue(null);

      await expect(service.remove("non-existent")).rejects.toThrow(NotFoundException);
    });
  });

  describe("createSubUnit", () => {
    it("creates a sub-unit under a unit", async () => {
      unitsRepository.findUnique.mockResolvedValue(mockUnit);
      unitsRepository.findSubUnitByNameAndUnitId.mockResolvedValue(null);
      unitsRepository.createSubUnit.mockResolvedValue({
        id: "new-sub-unit",
        unitId: "unit-1",
        name: "New Sub Unit",
        type: "PLATOON",
        commander: null,
        description: null,
        createdAt: new Date(),
      });
      unitsRepository.findUnique.mockResolvedValueOnce(mockUnit);

      await service.createSubUnit("unit-1", {
        name: "New Sub Unit",
        type: "PLATOON",
      });

      expect(unitsRepository.createSubUnit).toHaveBeenCalledWith({
        unitId: "unit-1",
        name: "New Sub Unit",
        type: "PLATOON",
        commander: null,
        description: null,
      });
    });

    it("throws NotFoundException when parent unit does not exist", async () => {
      unitsRepository.findUnique.mockResolvedValue(null);

      await expect(service.createSubUnit("non-existent", { name: "Sub Unit" })).rejects.toThrow(
        NotFoundException,
      );
    });

    it("throws ConflictException when sub-unit name already exists in unit", async () => {
      unitsRepository.findUnique.mockResolvedValue(mockUnit);
      unitsRepository.findSubUnitByNameAndUnitId.mockResolvedValue({
        id: "existing-sub-unit",
      });

      await expect(service.createSubUnit("unit-1", { name: "Sub Unit 1" })).rejects.toThrow(
        ConflictException,
      );
    });
  });
});
