import { BadRequestException, NotFoundException } from "@nestjs/common";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { PunishmentRecordsService } from "./punishment-records.service.js";
describe("PunishmentRecordsService", () => {
  const repo = {
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    paginate: jest.fn(),
    findByIdWithSoldier: jest.fn(),
  };
  const phasesService = { ensurePhaseActive: jest.fn() };
  const prisma = { soldier: { findUnique: jest.fn() } };

  let service: PunishmentRecordsService;
  beforeEach(() => {
    jest.clearAllMocks();
    prisma.soldier.findUnique.mockResolvedValue({ phaseId: null });
    service = new PunishmentRecordsService(repo as never, phasesService as never, prisma as never);
  });
  const mock = {
    id: "r1",
    soldierId: "s1",
    punishmentType: "إنذار",
    reason: "تأخر",
    date: new Date(),
    notes: null,
    createdAt: new Date(),
  };
  describe("create", () => {
    it("throws BadRequest when fields missing", async () => {
      await expect(
        service.create({ soldierId: "", punishmentTypeId: "", reason: "", date: "" } as any),
      ).rejects.toThrow(BadRequestException);
    });
    it("throws NotFound when soldier not exist", async () => {
      prisma.soldier.findUnique.mockResolvedValue(null);
      await expect(
        service.create({ soldierId: "x", punishmentTypeId: "a", reason: "b", date: "2026-01-01" }),
      ).rejects.toThrow(NotFoundException);
    });
  });
  describe("remove", () => {
    it("deletes successfully", async () => {
      repo.findByIdWithSoldier.mockResolvedValue(mock);
      repo.delete.mockResolvedValue(mock);
      expect((await service.remove("r1")).success).toBe(true);
    });
    it("throws NotFound when not exist", async () => {
      repo.findByIdWithSoldier.mockResolvedValue(null);
      await expect(service.remove("x")).rejects.toThrow(NotFoundException);
    });
  });
});
