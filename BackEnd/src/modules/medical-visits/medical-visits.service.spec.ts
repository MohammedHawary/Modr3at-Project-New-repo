import { BadRequestException, NotFoundException } from "@nestjs/common";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { MedicalVisitsService } from "@/modules/medical-visits/medical-visits.service.js";
import { ClinicType } from "../../generated/prisma/client.js";

describe("MedicalVisitsService", () => {
  const medicalVisitsRepository = {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    findBySoldierId: jest.fn(),
    paginate: jest.fn(),
    findByIdWithSoldier: jest.fn(),
  };

  const phasesService = { ensurePhaseActive: jest.fn() };
  const prisma = { soldier: { findUnique: jest.fn() } };

  let service: MedicalVisitsService;

  beforeEach(() => {
    jest.clearAllMocks();
    medicalVisitsRepository.paginate = jest.fn();
    prisma.soldier.findUnique.mockResolvedValue({ phaseId: null });
    service = new MedicalVisitsService(
      medicalVisitsRepository as never,
      phasesService as never,
      prisma as never,
    );
  });

  const mockVisit = {
    id: "visit-1",
    soldierId: "soldier-1",
    clinic: ClinicType.internal_clinic,
    date: new Date("2026-04-12"),
    diagnosis: "Flu",
    treatment: "Rest",
    notes: "Follow up in a week",
    createdAt: new Date("2026-04-12T10:00:00.000Z"),
    soldier: { id: "soldier-1", name: "John Doe" },
  };

  const paginatedResult = { data: [mockVisit], meta: {} };
  medicalVisitsRepository.paginate.mockResolvedValue(paginatedResult);

  describe("findAll", () => {
    it("returns all visits when no filter", async () => {
      medicalVisitsRepository.paginate.mockResolvedValue({
        data: [mockVisit],
        meta: {},
      });
      const result = await service.findAll();
      expect(result.data).toHaveLength(1);
      expect(result.data[0].id).toBe("visit-1");
    });

    it("filters visits by soldierId", async () => {
      medicalVisitsRepository.paginate.mockResolvedValue({
        data: [mockVisit],
        meta: {},
      });
      const result = await service.findAll("soldier-1");
      expect(result.data).toHaveLength(1);
      expect(result.data[0].id).toBe("visit-1");
    });
  });

  describe("findOne", () => {
    it("returns a single visit by id", async () => {
      medicalVisitsRepository.findByIdWithSoldier.mockResolvedValue(mockVisit);

      const result = await service.findOne("visit-1");

      expect(result.id).toBe("visit-1");
    });

    it("throws NotFoundException when visit does not exist", async () => {
      medicalVisitsRepository.findByIdWithSoldier.mockResolvedValue(null);

      await expect(service.findOne("non-existent")).rejects.toThrow(NotFoundException);
    });
  });

  describe("create", () => {
    it("creates a new visit successfully", async () => {
      prisma.soldier.findUnique.mockResolvedValue({
        id: "soldier-1",
        phaseId: null,
      });
      medicalVisitsRepository.create.mockResolvedValue(mockVisit);

      const result = await service.create({
        soldierId: "soldier-1",
        clinic: ClinicType.internal_clinic,
        date: "2026-04-12",
        diagnosis: "Flu",
        treatment: "Rest",
      });

      expect(result.diagnosis).toBe("Flu");
    });

    it("throws BadRequestException when required fields are missing", async () => {
      await expect(
        service.create({
          soldierId: "",
          clinic: "",
          date: "",
          diagnosis: "",
          treatment: "",
        } as any),
      ).rejects.toThrow(BadRequestException);
    });

    it("throws NotFoundException when soldier does not exist", async () => {
      prisma.soldier.findUnique.mockResolvedValue(null);

      await expect(
        service.create({
          soldierId: "non-existent",
          clinic: ClinicType.internal_clinic,
          date: "2026-04-12",
          diagnosis: "Flu",
          treatment: "Rest",
        }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe("update", () => {
    it("updates an existing visit", async () => {
      medicalVisitsRepository.findByIdWithSoldier.mockResolvedValue(mockVisit);
      medicalVisitsRepository.update.mockResolvedValue({
        ...mockVisit,
        diagnosis: "Updated Diagnosis",
      });

      const result = await service.update("visit-1", {
        diagnosis: "Updated Diagnosis",
      });

      expect(result.diagnosis).toBe("Updated Diagnosis");
    });

    it("throws NotFoundException when updating non-existent visit", async () => {
      medicalVisitsRepository.findByIdWithSoldier.mockResolvedValue(null);

      await expect(service.update("non-existent", { diagnosis: "New Diagnosis" })).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe("remove", () => {
    it("deletes a visit successfully", async () => {
      medicalVisitsRepository.findByIdWithSoldier.mockResolvedValue(mockVisit);
      medicalVisitsRepository.delete.mockResolvedValue(mockVisit);

      const result = await service.remove("visit-1");

      expect(medicalVisitsRepository.delete).toHaveBeenCalledWith({
        where: { id: "visit-1" },
      });
      expect(result.success).toBe(true);
    });

    it("throws NotFoundException when deleting non-existent visit", async () => {
      medicalVisitsRepository.findByIdWithSoldier.mockResolvedValue(null);

      await expect(service.remove("non-existent")).rejects.toThrow(NotFoundException);
    });
  });
});
