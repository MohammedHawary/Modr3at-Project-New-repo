import { BadRequestException, ConflictException, NotFoundException } from "@nestjs/common";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { AttendanceTypesService } from "@/modules/attendance-types/attendance-types.service.js";

describe("AttendanceTypesService", () => {
  type AsyncFn<TArgs extends unknown[] = unknown[], TResult = unknown> = (
    ...args: TArgs
  ) => Promise<TResult>;
  type CreateCallArgs = {
    data: {
      name: string;
      affectsStrength: boolean;
      color: string;
      sortOrder: number;
    };
  };

  const attendanceTypesRepository = {
    findUnique: jest.fn<AsyncFn<[unknown], unknown | null>>(),
    findMany: jest.fn<AsyncFn<[unknown?], unknown[]>>(),
    create: jest.fn<AsyncFn<[CreateCallArgs], unknown>>(),
    update: jest.fn<AsyncFn<[unknown], unknown>>(),
    delete: jest.fn<AsyncFn<[unknown], unknown>>(),
    findByName: jest.fn<AsyncFn<[string], unknown | null>>(),
    paginate: jest.fn<AsyncFn<[unknown, unknown], { data: unknown[]; meta: unknown }>>(),
    findSubTypes: jest.fn<AsyncFn<[string], unknown[]>>(),
  };

  let service: AttendanceTypesService;

  beforeEach(() => {
    jest.clearAllMocks();
    attendanceTypesRepository.paginate.mockReset();
    attendanceTypesRepository.findSubTypes.mockResolvedValue([]);
    service = new AttendanceTypesService(attendanceTypesRepository as never);
  });

  const mockAttendanceType = {
    id: "type-1",
    name: "إجازة",
    affectsStrength: true,
    color: "#FF0000",
    sortOrder: 1,
    createdAt: new Date("2026-04-12T10:00:00.000Z"),
  };

  const paginatedResult = {
    data: [
      {
        id: "type-1",
        name: "Type 1",
        affectsStrength: true,
        color: "#000",
        sortOrder: 1,
        createdAt: new Date(),
      },
    ],
    meta: {},
  };
  attendanceTypesRepository.paginate.mockResolvedValue(paginatedResult);

  describe("findAll", () => {
    it("returns all attendance types ordered by sortOrder", async () => {
      attendanceTypesRepository.paginate.mockResolvedValue(paginatedResult);
      const result = await service.findAll();
      expect(result.data).toHaveLength(1);
      expect(result.data[0].id).toBe("type-1");
    });

    it("filters attendance types by search", async () => {
      attendanceTypesRepository.paginate.mockResolvedValue(paginatedResult);
      const result = await service.findAll(1, 25, "Type 1");
      expect(result.data).toHaveLength(1);
      expect(result.data[0].id).toBe("type-1");
    });

    it("returns empty array when no types exist", async () => {
      attendanceTypesRepository.paginate.mockResolvedValue({ data: [], meta: {} });

      const result = await service.findAll();

      expect(result.data).toEqual([]);
    });
  });

  describe("findOne", () => {
    it("returns a single attendance type by id", async () => {
      attendanceTypesRepository.findUnique.mockResolvedValue(mockAttendanceType);

      const result = await service.findOne("type-1");

      expect(result.id).toBe("type-1");
    });

    it("throws NotFoundException when attendance type does not exist", async () => {
      attendanceTypesRepository.findUnique.mockResolvedValue(null);

      await expect(service.findOne("non-existent")).rejects.toThrow(NotFoundException);
    });
  });

  describe("create", () => {
    it("creates a new attendance type successfully", async () => {
      attendanceTypesRepository.findByName.mockResolvedValue(null);
      attendanceTypesRepository.create.mockResolvedValue(mockAttendanceType);

      const result = await service.create({
        name: "إجازة",
        affectsStrength: true,
        color: "#FF0000",
        sortOrder: 1,
      });

      expect(result.name).toBe("إجازة");
    });

    it("throws BadRequestException when name is missing", async () => {
      await expect(service.create({ name: "" } as any)).rejects.toThrow(BadRequestException);
    });

    it("throws ConflictException when name already exists", async () => {
      attendanceTypesRepository.findByName.mockResolvedValue(mockAttendanceType);

      await expect(service.create({ name: "إجازة" })).rejects.toThrow(ConflictException);
    });

    it("applies default values for optional fields", async () => {
      attendanceTypesRepository.findByName.mockResolvedValue(null);
      attendanceTypesRepository.create.mockResolvedValue(mockAttendanceType);

      await service.create({ name: "إجازة" });

      const createCall = attendanceTypesRepository.create.mock.calls[0][0];
      expect(createCall.data.affectsStrength).toBe(true);
      expect(createCall.data.color).toBe("#000000");
      expect(createCall.data.sortOrder).toBe(0);
    });
  });

  describe("update", () => {
    it("updates an existing attendance type", async () => {
      attendanceTypesRepository.findUnique.mockResolvedValue(mockAttendanceType);
      attendanceTypesRepository.findByName.mockResolvedValue(null);
      attendanceTypesRepository.update.mockResolvedValue({
        ...mockAttendanceType,
        name: "Updated Type",
      });

      const result = await service.update("type-1", { name: "Updated Type" });

      expect(result.name).toBe("Updated Type");
    });

    it("throws NotFoundException when updating non-existent type", async () => {
      attendanceTypesRepository.findUnique.mockResolvedValue(null);

      await expect(service.update("non-existent", { name: "New Name" })).rejects.toThrow(
        NotFoundException,
      );
    });

    it("throws ConflictException when name conflicts with another type", async () => {
      attendanceTypesRepository.findUnique.mockResolvedValue(mockAttendanceType);
      attendanceTypesRepository.findByName.mockResolvedValue({
        id: "type-2",
        name: "Existing Type",
      });

      await expect(service.update("type-1", { name: "Existing Type" })).rejects.toThrow(
        ConflictException,
      );
    });

    it("prevents renaming protected attendance types", async () => {
      attendanceTypesRepository.findUnique.mockResolvedValue({
        ...mockAttendanceType,
        name: "قوة المركز",
      });

      await expect(service.update("type-1", { name: "اسم جديد" })).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe("remove", () => {
    it("deletes an attendance type successfully", async () => {
      attendanceTypesRepository.findUnique.mockResolvedValue(mockAttendanceType);
      attendanceTypesRepository.delete.mockResolvedValue(mockAttendanceType);

      const result = await service.remove("type-1");

      expect(attendanceTypesRepository.delete).toHaveBeenCalledWith({
        where: { id: "type-1" },
      });
      expect(result.success).toBe(true);
    });

    it("throws NotFoundException when deleting non-existent type", async () => {
      attendanceTypesRepository.findUnique.mockResolvedValue(null);

      await expect(service.remove("non-existent")).rejects.toThrow(NotFoundException);
    });

    it("prevents deleting protected attendance types", async () => {
      attendanceTypesRepository.findUnique.mockResolvedValue({
        ...mockAttendanceType,
        name: "مرحل",
      });

      await expect(service.remove("type-1")).rejects.toThrow(BadRequestException);
    });
  });
});
