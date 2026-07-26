import { BadRequestException, NotFoundException } from "@nestjs/common";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { CustomBrokenItemsService } from "@/modules/custom-broken-items/custom-broken-items.service.js";

describe("CustomBrokenItemsService", () => {
  const customBrokenItemsRepository = {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    findBySubUnitId: jest.fn(),
    paginate: jest.fn(),
  };

  let service: CustomBrokenItemsService;

  beforeEach(() => {
    jest.clearAllMocks();
    customBrokenItemsRepository.paginate = jest.fn();
    service = new CustomBrokenItemsService(customBrokenItemsRepository as never);
  });

  const mockItem = {
    id: "item-1",
    subUnitId: "sub-unit-1",
    name: "Broken Chairs",
    total: 20,
    broken: 5,
    createdAt: new Date("2026-04-12T10:00:00.000Z"),
    subUnit: { id: "sub-unit-1", name: "Sub Unit 1" },
  };

  const paginatedResult = {
    data: [
      {
        id: "item-1",
        subUnitId: "sub-unit-1",
        name: "Item 1",
        total: 10,
        broken: 2,
        createdAt: new Date(),
        subUnit: { id: "sub-unit-1", name: "Sub Unit 1" },
      },
    ],
    meta: {},
  };
  customBrokenItemsRepository.paginate.mockResolvedValue(paginatedResult);

  describe("findAll", () => {
    it("returns all items when no filter", async () => {
      customBrokenItemsRepository.paginate.mockResolvedValue(paginatedResult);
      const result = await service.findAll();
      expect(result.data).toHaveLength(1);
      expect(result.data[0].id).toBe("item-1");
    });

    it("filters items by subUnitId", async () => {
      customBrokenItemsRepository.paginate.mockResolvedValue(paginatedResult);
      const result = await service.findAll("sub-unit-1");
      expect(result.data).toHaveLength(1);
      expect(result.data[0].id).toBe("item-1");
    });
  });

  describe("findOne", () => {
    it("returns a single item by id", async () => {
      customBrokenItemsRepository.findUnique.mockResolvedValue(mockItem);

      const result = await service.findOne("item-1");

      expect(result.id).toBe("item-1");
    });

    it("throws NotFoundException when item does not exist", async () => {
      customBrokenItemsRepository.findUnique.mockResolvedValue(null);

      await expect(service.findOne("non-existent")).rejects.toThrow(NotFoundException);
    });
  });

  describe("create", () => {
    it("creates a new item successfully", async () => {
      customBrokenItemsRepository.create.mockResolvedValue(mockItem);

      const result = await service.create({
        subUnitId: "sub-unit-1",
        name: "Broken Chairs",
        total: 20,
      });

      expect(result.name).toBe("Broken Chairs");
    });

    it("throws BadRequestException when required fields are missing", async () => {
      await expect(
        service.create({ subUnitId: "", name: "", total: undefined } as any),
      ).rejects.toThrow(BadRequestException);
    });

    it("applies default values for optional fields", async () => {
      customBrokenItemsRepository.create.mockResolvedValue(mockItem);

      await service.create({
        subUnitId: "sub-unit-1",
        name: "Broken Chairs",
        total: 20,
      });

      const createCall = customBrokenItemsRepository.create.mock.calls[0][0];
      expect(createCall.data.broken).toBe(0);
    });
  });

  describe("update", () => {
    it("updates an existing item", async () => {
      customBrokenItemsRepository.findUnique.mockResolvedValue(mockItem);
      customBrokenItemsRepository.update.mockResolvedValue({
        ...mockItem,
        name: "Updated Item",
      });

      const result = await service.update("item-1", { name: "Updated Item" });

      expect(result.name).toBe("Updated Item");
    });

    it("throws NotFoundException when updating non-existent item", async () => {
      customBrokenItemsRepository.findUnique.mockResolvedValue(null);

      await expect(service.update("non-existent", { name: "New Name" })).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe("remove", () => {
    it("deletes an item successfully", async () => {
      customBrokenItemsRepository.findUnique.mockResolvedValue(mockItem);
      customBrokenItemsRepository.delete.mockResolvedValue(mockItem);

      const result = await service.remove("item-1");

      expect(customBrokenItemsRepository.delete).toHaveBeenCalledWith({
        where: { id: "item-1" },
      });
      expect(result.success).toBe(true);
    });

    it("throws NotFoundException when deleting non-existent item", async () => {
      customBrokenItemsRepository.findUnique.mockResolvedValue(null);

      await expect(service.remove("non-existent")).rejects.toThrow(NotFoundException);
    });
  });
});
