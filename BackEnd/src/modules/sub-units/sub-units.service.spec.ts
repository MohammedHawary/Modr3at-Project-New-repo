import { ConflictException, NotFoundException } from "@nestjs/common";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { SubUnitsService } from "@/modules/sub-units/sub-units.service.js";

describe("SubUnitsService", () => {
  const subUnitsRepository = {
    findUnique: jest.fn(),
    findFirstByNameInUnit: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    countRelations: jest.fn(),
  };

  const prisma = {
    subUnit: { findMany: jest.fn(), findUnique: jest.fn(), findFirst: jest.fn(), create: jest.fn(), count: jest.fn() },
  };

  const eventEmitter = { emit: jest.fn() };

  let service: SubUnitsService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new SubUnitsService(subUnitsRepository as never, prisma as never, eventEmitter as never);
  });

  const mockSubUnit = {
    id: "sub-unit-1",
    unitId: "unit-1",
    name: "Sub Unit 1",
    type: "PLATOON" as const,
    commander: "Commander A",
    description: "Test sub unit",
    createdAt: new Date("2026-04-12T10:00:00.000Z"),
  };

  describe("update", () => {
    it("updates an existing sub-unit successfully", async () => {
      subUnitsRepository.findUnique.mockResolvedValue(mockSubUnit);
      subUnitsRepository.findFirstByNameInUnit.mockResolvedValue(null);
      subUnitsRepository.update.mockResolvedValue({
        ...mockSubUnit,
        name: "Updated Sub Unit",
      });

      const result = await service.update("sub-unit-1", {
        name: "Updated Sub Unit",
      });

      expect(subUnitsRepository.update).toHaveBeenCalledWith({
        where: { id: "sub-unit-1" },
        data: { name: "Updated Sub Unit" },
      });
      expect(result.name).toBe("Updated Sub Unit");
    });

    it("throws NotFoundException when sub-unit does not exist", async () => {
      subUnitsRepository.findUnique.mockResolvedValue(null);

      await expect(service.update("non-existent", { name: "New Name" })).rejects.toThrow(
        NotFoundException,
      );
    });

    it("throws ConflictException when name conflicts with another sub-unit in the same unit", async () => {
      subUnitsRepository.findUnique.mockResolvedValue(mockSubUnit);
      subUnitsRepository.findFirstByNameInUnit.mockResolvedValue({
        id: "sub-unit-2",
        name: "Existing Sub Unit",
      });

      await expect(service.update("sub-unit-1", { name: "Existing Sub Unit" })).rejects.toThrow(
        ConflictException,
      );
    });

    it("allows updating with same name (no conflict with itself)", async () => {
      subUnitsRepository.findUnique.mockResolvedValue(mockSubUnit);
      subUnitsRepository.findFirstByNameInUnit.mockResolvedValue(null);
      subUnitsRepository.update.mockResolvedValue(mockSubUnit);

      const result = await service.update("sub-unit-1", {
        name: "Sub Unit 1",
      });

      expect(result.name).toBe("Sub Unit 1");
    });
  });

  describe("remove", () => {
    it("deletes a sub-unit successfully when no relations exist", async () => {
      subUnitsRepository.findUnique.mockResolvedValue(mockSubUnit);
      subUnitsRepository.countRelations.mockResolvedValue({
        soldiers: 0,
        barracks: 0,
        bathrooms: 0,
        brokenItems: 0,
      });
      subUnitsRepository.delete.mockResolvedValue(mockSubUnit);

      const result = await service.remove("sub-unit-1");

      expect(subUnitsRepository.delete).toHaveBeenCalledWith({
        where: { id: "sub-unit-1" },
      });
      expect(result.id).toBe("sub-unit-1");
    });

    it("throws ConflictException when sub-unit has soldiers", async () => {
      subUnitsRepository.findUnique.mockResolvedValue(mockSubUnit);
      subUnitsRepository.countRelations.mockResolvedValue({
        soldiers: 5,
        barracks: 0,
        bathrooms: 0,
        brokenItems: 0,
      });

      await expect(service.remove("sub-unit-1")).rejects.toThrow(ConflictException);
    });

    it("throws ConflictException when sub-unit has barracks", async () => {
      subUnitsRepository.findUnique.mockResolvedValue(mockSubUnit);
      subUnitsRepository.countRelations.mockResolvedValue({
        soldiers: 0,
        barracks: 2,
        bathrooms: 0,
        brokenItems: 0,
      });

      await expect(service.remove("sub-unit-1")).rejects.toThrow(ConflictException);
    });

    it("throws ConflictException when sub-unit has bathrooms", async () => {
      subUnitsRepository.findUnique.mockResolvedValue(mockSubUnit);
      subUnitsRepository.countRelations.mockResolvedValue({
        soldiers: 0,
        barracks: 0,
        bathrooms: 1,
        brokenItems: 0,
      });

      await expect(service.remove("sub-unit-1")).rejects.toThrow(ConflictException);
    });

    it("throws ConflictException when sub-unit has broken items", async () => {
      subUnitsRepository.findUnique.mockResolvedValue(mockSubUnit);
      subUnitsRepository.countRelations.mockResolvedValue({
        soldiers: 0,
        barracks: 0,
        bathrooms: 0,
        brokenItems: 3,
      });

      await expect(service.remove("sub-unit-1")).rejects.toThrow(ConflictException);
    });

    it("throws NotFoundException when deleting non-existent sub-unit", async () => {
      subUnitsRepository.findUnique.mockResolvedValue(null);

      await expect(service.remove("non-existent")).rejects.toThrow(NotFoundException);
    });
  });
});
