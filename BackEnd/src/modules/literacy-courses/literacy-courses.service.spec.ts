import { BadRequestException, NotFoundException } from "@nestjs/common";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { LiteracyCoursesService } from "./literacy-courses.service.js";
describe("LiteracyCoursesService", () => {
  const repo = {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    deleteCourse: jest.fn(),
  };
  const eventEmitter = { emit: jest.fn() };
  let service: LiteracyCoursesService;
  beforeEach(() => {
    jest.clearAllMocks();
    service = new LiteracyCoursesService(repo as never, eventEmitter as never);
  });
  const mock = { id: "c1", name: "محو أمية", description: "أساسي", createdAt: new Date() };
  describe("create", () => {
    it("throws BadRequest when name missing", async () => {
      await expect(service.create({ name: "" } as any)).rejects.toThrow(BadRequestException);
    });
    it("creates successfully", async () => {
      repo.create.mockResolvedValue(mock);
      expect((await service.create({ name: "course" })).name).toBe("محو أمية");
    });
  });
  describe("remove", () => {
    it("deletes successfully", async () => {
      repo.findUnique.mockResolvedValue(mock);
      repo.deleteCourse.mockResolvedValue(mock);
      expect((await service.remove("c1")).success).toBe(true);
    });
    it("throws NotFound when not exist", async () => {
      repo.findUnique.mockResolvedValue(null);
      await expect(service.remove("x")).rejects.toThrow(NotFoundException);
    });
  });
});
