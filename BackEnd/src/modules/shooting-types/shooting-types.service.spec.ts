import { BadRequestException, ConflictException, NotFoundException } from "@nestjs/common";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { ShootingTypesService } from "@/modules/shooting-types/shooting-types.service.js";

describe("ShootingTypesService", () => {
  const shootingTypesRepository = {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    countShootingTestsByTypeId: jest.fn(),
  };

  let service: ShootingTypesService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new ShootingTypesService(shootingTypesRepository as never);
  });

  const mockType = {
    id: "type-1",
    name: "رماية تدريبية",
    isTrainingAuthority: true,
    maxScore: 4,
    scoreRanges: [{ from: 4, to: 4, label: "ممتاز" }],
    sortOrder: 1,
    createdAt: new Date("2026-04-12T10:00:00.000Z"),
  };

  describe("findAll", () => {
    it("returns all shooting types ordered by sortOrder", async () => {
      shootingTypesRepository.findMany.mockResolvedValue([mockType]);

      const result = await service.findAll();

      expect(shootingTypesRepository.findMany).toHaveBeenCalledWith({
        orderBy: { sortOrder: "asc" },
      });
      expect(result).toHaveLength(1);
    });
  });

  describe("findOne", () => {
    it("returns a single type by id", async () => {
      shootingTypesRepository.findUnique.mockResolvedValue(mockType);

      const result = await service.findOne("type-1");

      expect(result.id).toBe("type-1");
    });

    it("throws NotFoundException when type does not exist", async () => {
      shootingTypesRepository.findUnique.mockResolvedValue(null);

      await expect(service.findOne("non-existent")).rejects.toThrow(NotFoundException);
    });
  });

  describe("create", () => {
    it("creates a new shooting type successfully", async () => {
      shootingTypesRepository.create.mockResolvedValue(mockType);

      const result = await service.create({
        name: "رماية تدريبية",
        maxScore: 4,
        isTrainingAuthority: true,
      });

      expect(result.name).toBe("رماية تدريبية");
    });

    it("throws BadRequestException when required fields are missing", async () => {
      await expect(service.create({ name: "", maxScore: undefined } as any)).rejects.toThrow(
        BadRequestException,
      );
    });

    it("applies default values for optional fields", async () => {
      shootingTypesRepository.create.mockResolvedValue(mockType);

      await service.create({
        name: "رماية",
        maxScore: 4,
      });

      const createCall = shootingTypesRepository.create.mock.calls[0][0];
      expect(createCall.data.isTrainingAuthority).toBe(false);
      expect(createCall.data.maxScore).toBe(4);
    });
  });

  describe("update", () => {
    it("updates an existing type", async () => {
      shootingTypesRepository.findUnique.mockResolvedValue(mockType);
      shootingTypesRepository.update.mockResolvedValue({
        ...mockType,
        name: "Updated Type",
      });

      const result = await service.update("type-1", { name: "Updated Type" });

      expect(result.name).toBe("Updated Type");
    });

    it("throws NotFoundException when updating non-existent type", async () => {
      shootingTypesRepository.findUnique.mockResolvedValue(null);

      await expect(service.update("non-existent", { name: "New Name" })).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe("remove", () => {
    it("deletes a type successfully", async () => {
      shootingTypesRepository.findUnique.mockResolvedValue(mockType);
      shootingTypesRepository.countShootingTestsByTypeId.mockResolvedValue(0);
      shootingTypesRepository.delete.mockResolvedValue(mockType);

      const result = await service.remove("type-1");

      expect(shootingTypesRepository.delete).toHaveBeenCalledWith({
        where: { id: "type-1" },
      });
      expect(result.success).toBe(true);
    });

    it("throws ConflictException when type is used by shooting tests", async () => {
      shootingTypesRepository.findUnique.mockResolvedValue(mockType);
      shootingTypesRepository.countShootingTestsByTypeId.mockResolvedValue(1);

      await expect(service.remove("type-1")).rejects.toThrow(ConflictException);
      expect(shootingTypesRepository.delete).not.toHaveBeenCalled();
    });

    it("throws NotFoundException when deleting non-existent type", async () => {
      shootingTypesRepository.findUnique.mockResolvedValue(null);

      await expect(service.remove("non-existent")).rejects.toThrow(NotFoundException);
    });
  });
});
