import { BadRequestException, ConflictException, NotFoundException } from "@nestjs/common";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { PunishmentTypesService } from "./punishment-types.service";

describe("PunishmentTypesService", () => {
  type AsyncFn<TArgs extends unknown[] = unknown[], TResult = unknown> = (
    ...args: TArgs
  ) => Promise<TResult>;

  const repo = {
    findUnique: jest.fn<AsyncFn<[unknown], unknown | null>>(),
    findMany: jest.fn<AsyncFn<[unknown?], unknown[]>>(),
    create: jest.fn<AsyncFn<[unknown], unknown>>(),
    update: jest.fn<AsyncFn<[unknown], unknown>>(),
    delete: jest.fn<AsyncFn<[unknown], unknown>>(),
    findByName: jest.fn<AsyncFn<[string], unknown | null>>(),
    paginate: jest.fn<AsyncFn<[unknown, unknown], { data: unknown[]; meta: unknown }>>(),
  };
  let service: PunishmentTypesService;
  beforeEach(() => {
    jest.clearAllMocks();
    service = new PunishmentTypesService(repo as never);
  });
  const mock = { id: "t1", name: "إنذار", sortOrder: 1, createdAt: new Date() };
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
  repo.paginate.mockResolvedValue(paginatedResult);

  describe("findAll", () => {
    it("returns types ordered by sortOrder", async () => {
      repo.paginate.mockResolvedValue(paginatedResult);
      expect((await service.findAll()).data[0].id).toBe("type-1");
    });
  });
  describe("create", () => {
    it("throws BadRequest when name missing", async () => {
      await expect(service.create({ name: "" } as any)).rejects.toThrow(BadRequestException);
    });
    it("throws Conflict on duplicate name", async () => {
      repo.findByName.mockResolvedValue(mock);
      await expect(service.create({ name: "إنذار" })).rejects.toThrow(ConflictException);
    });
  });
  describe("remove", () => {
    it("deletes successfully", async () => {
      repo.findUnique.mockResolvedValue(mock);
      repo.delete.mockResolvedValue(mock);
      expect((await service.remove(1)).success).toBe(true);
    });
    it("throws NotFound when not exist", async () => {
      repo.findUnique.mockResolvedValue(null);
      await expect(service.remove(99999)).rejects.toThrow(NotFoundException);
    });
  });
});
