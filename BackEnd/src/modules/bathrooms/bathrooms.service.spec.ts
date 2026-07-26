import { BadRequestException, NotFoundException } from "@nestjs/common";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { BathroomsService } from "@/modules/bathrooms/bathrooms.service.js";

describe("BathroomsService", () => {
  const bathroomsRepository = {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    findBySubUnitId: jest.fn(),
    paginate: jest.fn(),
  };

  let service: BathroomsService;

  beforeEach(() => {
    jest.clearAllMocks();
    bathroomsRepository.paginate = jest.fn();
    service = new BathroomsService(bathroomsRepository as never);
  });

  const mockBathroom = {
    id: "bathroom-1",
    subUnitId: "sub-unit-1",
    name: "Bathroom 1",
    toiletsTotal: 10,
    toiletsBroken: 1,
    urinalsTotal: 5,
    urinalsBroken: 0,
    sinksTotal: 8,
    sinksBroken: 1,
    resourceItems: [
      { id: 1, bathroomId: 1, name: "حنفية", workingCount: 10, brokenCount: 0, sortOrder: 1 },
    ],
    createdAt: new Date("2026-04-12T10:00:00.000Z"),
    subUnit: { id: "sub-unit-1", name: "Sub Unit 1" },
  };

  const paginatedResult = { data: [mockBathroom], meta: {} };
  bathroomsRepository.paginate.mockResolvedValue(paginatedResult);

  describe("findAll", () => {
    it("returns all bathrooms when no filter", async () => {
      bathroomsRepository.paginate.mockResolvedValue({
        data: [mockBathroom],
        meta: {},
      });
      const result = await service.findAll();
      expect(result.data).toHaveLength(1);
      expect(result.data[0].id).toBe("bathroom-1");
    });

    it("filters bathrooms by subUnitId", async () => {
      bathroomsRepository.paginate.mockResolvedValue({
        data: [mockBathroom],
        meta: {},
      });
      const result = await service.findAll("sub-unit-1");
      expect(result.data).toHaveLength(1);
      expect(result.data[0].id).toBe("bathroom-1");
    });
  });

  describe("findOne", () => {
    it("returns a single bathroom by id", async () => {
      bathroomsRepository.findUnique.mockResolvedValue(mockBathroom);

      const result = await service.findOne("bathroom-1");

      expect(result.id).toBe("bathroom-1");
    });

    it("throws NotFoundException when bathroom does not exist", async () => {
      bathroomsRepository.findUnique.mockResolvedValue(null);

      await expect(service.findOne("non-existent")).rejects.toThrow(NotFoundException);
    });
  });

  describe("create", () => {
    it("creates a new bathroom successfully", async () => {
      bathroomsRepository.create.mockResolvedValue(mockBathroom);

      const result = await service.create({
        subUnitId: "sub-unit-1",
        name: "Bathroom 1",
        toiletsTotal: 10,
      });

      expect(result.name).toBe("Bathroom 1");
    });

    it("throws BadRequestException when required fields are missing", async () => {
      await expect(service.create({ subUnitId: "", name: "" } as any)).rejects.toThrow(
        BadRequestException,
      );
    });

    it("applies default values for optional fields", async () => {
      bathroomsRepository.create.mockResolvedValue(mockBathroom);

      await service.create({
        subUnitId: "sub-unit-1",
        name: "Bathroom 1",
      });

      const createCall = bathroomsRepository.create.mock.calls[0][0];
      expect(createCall.data.toiletsTotal).toBe(0);
      expect(createCall.data.toiletsBroken).toBe(0);
      expect(createCall.data.urinalsTotal).toBe(0);
      expect(createCall.data.resourceItems.create).toHaveLength(15);
      expect(createCall.data.resourceItems.create).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ name: "حنفية", workingCount: 10, brokenCount: 0 }),
          expect.objectContaining({ name: "قلب خلاط", workingCount: 10, brokenCount: 0 }),
        ]),
      );
    });

    it("rejects base broken counts greater than totals", async () => {
      await expect(service.create({
        subUnitId: 1,
        name: "Bathroom 1",
        toiletsTotal: 1,
        toiletsBroken: 2,
      })).rejects.toThrow(BadRequestException);
    });

    it("rejects resource items where total does not match working plus broken", async () => {
      await expect(service.create({
        subUnitId: 1,
        name: "Bathroom 1",
        items: [{ name: "حنفية", totalCount: 10, workingCount: 8, brokenCount: 1 }],
      })).rejects.toThrow(BadRequestException);
    });
  });

  describe("update", () => {
    it("updates an existing bathroom", async () => {
      bathroomsRepository.findUnique.mockResolvedValue(mockBathroom);
      bathroomsRepository.update.mockResolvedValue({
        ...mockBathroom,
        name: "Updated Bathroom",
      });

      const result = await service.update("bathroom-1", {
        name: "Updated Bathroom",
      });

      expect(result.name).toBe("Updated Bathroom");
    });

    it("replaces resource items when updating with items", async () => {
      bathroomsRepository.findUnique.mockResolvedValue(mockBathroom);
      bathroomsRepository.update.mockResolvedValue(mockBathroom);

      await service.update(1, {
        items: [{ name: "حنفية", totalCount: 10, workingCount: 9, brokenCount: 1 }],
      });

      const updateCall = bathroomsRepository.update.mock.calls[0][0];
      expect(updateCall.data.resourceItems.deleteMany).toEqual({});
      expect(updateCall.data.resourceItems.create).toEqual([
        { name: "حنفية", workingCount: 9, brokenCount: 1, sortOrder: 1 },
      ]);
    });

    it("throws NotFoundException when updating non-existent bathroom", async () => {
      bathroomsRepository.findUnique.mockResolvedValue(null);

      await expect(service.update("non-existent", { name: "New Name" })).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe("remove", () => {
    it("deletes a bathroom successfully", async () => {
      bathroomsRepository.findUnique.mockResolvedValue(mockBathroom);
      bathroomsRepository.delete.mockResolvedValue(mockBathroom);

      const result = await service.remove("bathroom-1");

      expect(bathroomsRepository.delete).toHaveBeenCalledWith({
        where: { id: "bathroom-1" },
      });
      expect(result.success).toBe(true);
    });

    it("throws NotFoundException when deleting non-existent bathroom", async () => {
      bathroomsRepository.findUnique.mockResolvedValue(null);

      await expect(service.remove("non-existent")).rejects.toThrow(NotFoundException);
    });
  });
});
