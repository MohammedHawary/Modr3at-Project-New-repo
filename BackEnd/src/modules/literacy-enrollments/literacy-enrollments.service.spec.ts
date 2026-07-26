import { BadRequestException, ConflictException, NotFoundException } from "@nestjs/common";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { LiteracyEnrollmentsService } from "./literacy-enrollments.service.js";

describe("LiteracyEnrollmentsService", () => {
  const repo = {
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    findByIdWithRelations: jest.fn(),
    findCourseById: jest.fn(),
    findBySoldierAndCourse: jest.fn(),
  };
  const phasesService = { ensurePhaseActive: jest.fn() };
  const prisma = { soldier: { findUnique: jest.fn() } };

  let service: LiteracyEnrollmentsService;

  beforeEach(() => {
    jest.clearAllMocks();
    prisma.soldier.findUnique.mockResolvedValue({ phaseId: null });
    service = new LiteracyEnrollmentsService(repo as never, phasesService as never, prisma as never);
  });

  const mockEnrollment = {
    id: "e1",
    soldierId: "s1",
    courseId: "c1",
    status: "ENROLLED",
    readingLevel: "ILLITERATE",
    writingLevel: "ILLITERATE",
    readingWritingLevel: "ILLITERATE",
    enrolledAt: new Date(),
  };

  describe("create", () => {
    it("throws BadRequest when soldierId missing", async () => {
      await expect(service.create({ courseId: "c1" } as any)).rejects.toThrow(BadRequestException);
    });

    it("throws BadRequest when courseId missing", async () => {
      await expect(service.create({ soldierId: "s1" } as any)).rejects.toThrow(BadRequestException);
    });

    it("throws NotFound when soldier not exist", async () => {
      prisma.soldier.findUnique.mockResolvedValue(null);
      await expect(service.create({ soldierId: "s1", courseId: "c1" } as any)).rejects.toThrow(
        NotFoundException,
      );
    });

    it("throws NotFound when course not exist", async () => {
      prisma.soldier.findUnique.mockResolvedValue({ id: "s1", phaseId: null });
      repo.findCourseById.mockResolvedValue(null);
      await expect(service.create({ soldierId: "s1", courseId: "c1" } as any)).rejects.toThrow(
        NotFoundException,
      );
    });

    it("throws Conflict when already enrolled", async () => {
      prisma.soldier.findUnique.mockResolvedValue({ id: "s1", phaseId: null });
      repo.findCourseById.mockResolvedValue({ id: "c1" });
      repo.findBySoldierAndCourse.mockResolvedValue(mockEnrollment);
      await expect(service.create({ soldierId: "s1", courseId: "c1" } as any)).rejects.toThrow(
        ConflictException,
      );
    });

    it("creates successfully", async () => {
      prisma.soldier.findUnique.mockResolvedValue({ id: "s1", phaseId: null });
      repo.findCourseById.mockResolvedValue({ id: "c1" });
      repo.findBySoldierAndCourse.mockResolvedValue(null);
      repo.create.mockResolvedValue(mockEnrollment);
      const result = await service.create({ soldierId: "s1", courseId: "c1" } as any);
      expect(result.id).toBe("e1");
    });
  });

  describe("findAll", () => {
    it("finds all without filters", async () => {
      repo.findMany.mockResolvedValue([mockEnrollment]);
      const result = await service.findAll();
      expect(result).toHaveLength(1);
    });

    it("filters by soldierId", async () => {
      repo.findMany.mockResolvedValue([mockEnrollment]);
      await service.findAll("s1");
      expect(repo.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { soldierId: "s1" } }),
      );
    });

    it("filters by courseId", async () => {
      repo.findMany.mockResolvedValue([mockEnrollment]);
      await service.findAll(undefined, "c1");
      expect(repo.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { courseId: "c1" } }),
      );
    });
  });

  describe("findOne", () => {
    it("returns enrollment when found", async () => {
      repo.findByIdWithRelations.mockResolvedValue(mockEnrollment);
      const result = await service.findOne("e1");
      expect(result.id).toBe("e1");
    });

    it("throws NotFound when not found", async () => {
      repo.findByIdWithRelations.mockResolvedValue(null);
      await expect(service.findOne("x")).rejects.toThrow(NotFoundException);
    });
  });

  describe("updateStatus", () => {
    it("throws BadRequest when status missing", async () => {
      repo.findByIdWithRelations.mockResolvedValue(mockEnrollment);
      await expect(service.updateStatus("e1", {} as any)).rejects.toThrow(BadRequestException);
    });

    it("updates status successfully", async () => {
      repo.findByIdWithRelations.mockResolvedValue(mockEnrollment);
      repo.update.mockResolvedValue({ ...mockEnrollment, status: "COMPLETED" });
      const result = await service.updateStatus("e1", { status: "COMPLETED" } as any);
      expect(result.status).toBe("COMPLETED");
    });
  });

  describe("remove", () => {
    it("deletes successfully", async () => {
      repo.findByIdWithRelations.mockResolvedValue(mockEnrollment);
      repo.delete.mockResolvedValue(mockEnrollment);
      const result = await service.remove("e1");
      expect(result.success).toBe(true);
    });

    it("throws NotFound when not exist", async () => {
      repo.findByIdWithRelations.mockResolvedValue(null);
      await expect(service.remove("x")).rejects.toThrow(NotFoundException);
    });
  });
});
