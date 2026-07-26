import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { ClinicType, Prisma } from "@/generated/prisma/client.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { CreateMedicalVisitDto, UpdateMedicalVisitDto } from "./dtos/medical-visit.dto.js";
import { MedicalStatisticsResponseDto } from "./dtos/medical-statistics-response.dto.js";
import { MedicalVisitResponseDto } from "./dtos/medical-visit-response.dto.js";
import { MedicalVisitsRepository } from "./medical-visits.repository.js";
import { PhasesService } from "@/modules/phases/phases.service.js";
import { PrismaService } from "@/common/db/prisma.service.js";
import type { MedicalVisitWithRelations } from "./types/medical-visits.types.js";
import type { SuccessResponse } from "@/common/types/api-response.types.js";

@Injectable()
export class MedicalVisitsService {
  constructor(
    private readonly medicalVisitsRepository: MedicalVisitsRepository,
    private readonly phasesService: PhasesService,
    private readonly prisma: PrismaService,
  ) {}

  private normalizeReferralTarget(value?: string | null): string | null {
    switch (value) {
      case "خارجية":
      case "external_clinic":
        return ClinicType.external_clinic;
      case "طوارئ":
      case "emergancy_clinic":
        return ClinicType.emergancy_clinic;
      case "لجنة عليا":
      case "lgna_olia_clinic":
        return ClinicType.lgna_olia_clinic;
      default:
        return null;
    }
  }

  private normalizeClinic(value?: string | null): ClinicType | null {
    switch (value) {
      case "داخلية":
      case "internal_clinic":
        return ClinicType.internal_clinic;
      case "خارجية":
      case "external_clinic":
        return ClinicType.external_clinic;
      case "طوارئ":
      case "emergancy_clinic":
        return ClinicType.emergancy_clinic;
      case "لجنة عليا":
      case "lgna_olia_clinic":
        return ClinicType.lgna_olia_clinic;
      default:
        return null;
    }
  }

  private applyClinicFilter(where: Prisma.MedicalVisitWhereInput, clinic?: string) {
    const normalizedClinic = this.normalizeClinic(clinic);
    if (!normalizedClinic) return;

    if (normalizedClinic === ClinicType.internal_clinic) {
      where.clinic = ClinicType.internal_clinic;
      return;
    }

    this.appendWhereAnd(where, {
      OR: [
        { clinic: normalizedClinic },
        { clinic: ClinicType.internal_clinic, referredTo: normalizedClinic },
      ],
    });
  }

  private appendWhereAnd(where: Prisma.MedicalVisitWhereInput, condition: Prisma.MedicalVisitWhereInput) {
    const existingAnd = Array.isArray(where.AND) ? where.AND : where.AND ? [where.AND] : [];
    where.AND = [...existingAnd, condition];
  }

  private applyAppointmentDateFilter(where: Prisma.MedicalVisitWhereInput, startDate?: string, endDate?: string) {
    if (!startDate && !endDate) return;

    const dateFilter: Prisma.DateTimeFilter = {};
    if (startDate) dateFilter.gte = new Date(startDate);
    if (endDate) dateFilter.lte = new Date(endDate);

    this.appendWhereAnd(where, {
      OR: [{ date: dateFilter }, { referralDate: dateFilter }],
    });
  }

  private applyResultStatusFilter(where: Prisma.MedicalVisitWhereInput, resultStatus?: string, clinic?: string) {
    const normalizedClinic = this.normalizeClinic(clinic);
    const resultField = normalizedClinic && normalizedClinic !== ClinicType.internal_clinic ? "resultTreatment" : "treatment";
    if (resultStatus === "pending") {
      where[resultField] = "";
      return;
    }

    if (resultStatus === "done") {
      where[resultField] = { not: "" };
    }
  }

  private applySearchFilter(where: Prisma.MedicalVisitWhereInput, search?: string) {
    const term = search?.trim();
    if (!term) return;

    this.appendWhereAnd(where, {
      OR: [
        { diagnosis: { contains: term } },
        { treatment: { contains: term } },
        { resultTreatment: { contains: term } },
        { hospital: { contains: term } },
        { procedure: { contains: term } },
        { medicalStatus: { contains: term } },
        { notes: { contains: term } },
        { externalNotes: { contains: term } },
        { emergencyNotes: { contains: term } },
        { committeeNotes: { contains: term } },
        { resultProcedure: { contains: term } },
        { resultMedicalStatus: { contains: term } },
        { resultNotes: { contains: term } },
        { soldier: { name: { contains: term } } },
        { soldier: { militaryNumber: { contains: term } } },
        { soldier: { registryNumber: { contains: term } } },
      ],
    });
  }

  private buildVisitPhaseWhere(phaseId?: number): Prisma.MedicalVisitWhereInput {
    return phaseId ? { soldier: { phaseId } } : {};
  }

  private buildDismissalPhaseWhere(phaseId?: number): Prisma.DismissalRecordWhereInput {
    return phaseId ? { soldier: { phaseId } } : {};
  }

  private getTodayRange() {
    const now = new Date();
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 1);
    return { start, end };
  }

  private getTargetClinicConditions(clinic: ClinicType): Prisma.MedicalVisitWhereInput[] {
    return [
      { clinic },
      { clinic: ClinicType.internal_clinic, referredTo: clinic },
    ];
  }

  private buildClinicStatsWhere(clinic: ClinicType, phaseId?: number): Prisma.MedicalVisitWhereInput {
    const phaseWhere = this.buildVisitPhaseWhere(phaseId);
    if (clinic === ClinicType.internal_clinic) return { ...phaseWhere, clinic };
    return { ...phaseWhere, OR: this.getTargetClinicConditions(clinic) };
  }

  private buildCommitteeVisitWhere(phaseId?: number): Prisma.MedicalVisitWhereInput {
    return {
      ...this.buildVisitPhaseWhere(phaseId),
      OR: this.getTargetClinicConditions(ClinicType.lgna_olia_clinic),
    };
  }

  private toResponseDto(visit: MedicalVisitWithRelations): MedicalVisitResponseDto {
    return {
      id: visit.id,
      soldierId: visit.soldierId,
      soldier: visit.soldier
        ? {
            id: visit.soldier.id,
            name: visit.soldier.name,
            militaryNumber: visit.soldier.militaryNumber,
            unit: visit.soldier.unit ? { name: visit.soldier.unit.name } : null,
          }
        : null,
      clinic: visit.clinic,
      date: visit.date,
      diagnosis: visit.diagnosis,
      treatment: visit.treatment,
      notes: visit.notes,
      externalNotes: visit.externalNotes ?? (visit.referredTo === ClinicType.external_clinic || visit.clinic === ClinicType.external_clinic ? visit.resultNotes : null),
      emergencyNotes: visit.emergencyNotes ?? (visit.referredTo === ClinicType.emergancy_clinic || visit.clinic === ClinicType.emergancy_clinic ? visit.resultNotes : null),
      committeeNotes: visit.committeeNotes ?? (visit.referredTo === ClinicType.lgna_olia_clinic || visit.clinic === ClinicType.lgna_olia_clinic ? visit.resultNotes : null),
      hospital: visit.hospital,
      procedure: visit.procedure,
      medicalStatus: visit.medicalStatus,
      resultProcedure: visit.resultProcedure,
      resultTreatment: visit.resultTreatment,
      resultMedicalStatus: visit.resultMedicalStatus,
      resultNotes: visit.resultNotes,
      referredTo: visit.referredTo,
      referralDate: visit.referralDate,
      createdAt: visit.createdAt,
      updatedAt: visit.updatedAt,
    };
  }

  private async getVisitOrThrow(id: number) {
    const visit = await this.medicalVisitsRepository.findByIdWithSoldier(id);

    if (!visit) {
      throw new NotFoundException("Medical visit not found");
    }

    return visit;
  }

  async findAll(
    page = 1,
    limit = 25,
    soldierId?: number,
    startDate?: string,
    endDate?: string,
    unitId?: number,
    phaseId?: number,
    clinic?: string,
    resultStatus?: string,
    search?: string,
  ): Promise<PaginatedResult<MedicalVisitResponseDto>> {
    const where: Prisma.MedicalVisitWhereInput = {};

    if (soldierId) {
      where.soldierId = soldierId;
    }
    this.applyAppointmentDateFilter(where, startDate, endDate);
    this.applyClinicFilter(where, clinic);
    this.applyResultStatusFilter(where, resultStatus, clinic);
    this.applySearchFilter(where, search);

    let finalWhere = Object.keys(where).length > 0 ? where : undefined;

    if (unitId || phaseId) {
      finalWhere = {
        ...finalWhere,
        soldier: {
          ...(unitId ? { unitId } : {}),
          ...(phaseId ? { phaseId } : {}),
        },
      };
    }

    const result = await this.medicalVisitsRepository.paginate(
      {
        where: finalWhere,
        include: {
          soldier: {
            include: { unit: { select: { id: true, name: true } } },
          },
        },
        orderBy: { date: "desc" },
      },
      { page, limit },
    );

    return {
      ...result,
      data: result.data.map((visit) => this.toResponseDto(visit)),
    };
  }

  async findOne(id: number): Promise<MedicalVisitResponseDto> {
    const visit = await this.getVisitOrThrow(id);
    return this.toResponseDto(visit);
  }

  async getStatistics(phaseId?: number): Promise<MedicalStatisticsResponseDto> {
    const { start, end } = this.getTodayRange();
    const visitPhaseWhere = this.buildVisitPhaseWhere(phaseId);
    const dismissalPhaseWhere = this.buildDismissalPhaseWhere(phaseId);
    const committeeConditions = this.getTargetClinicConditions(ClinicType.lgna_olia_clinic);
    const pendingDismissalWhere = { ...dismissalPhaseWhere, OR: [{ result: null }, { result: "pending" }] };
    const pendingCommitteeVisitWhere = { ...visitPhaseWhere, AND: [{ OR: committeeConditions }, { resultTreatment: "" }] };

    const [
      internalVisits,
      externalVisits,
      emergencyVisits,
      totalVisits,
      totalDismissalRecords,
      totalCommitteeVisits,
      pendingDismissalRecords,
      pendingCommitteeVisits,
      approvedDismissalRecords,
      approvedCommitteeVisits,
      rejectedDismissalRecords,
      rejectedCommitteeVisits,
      otherDismissalRecords,
      otherCommitteeVisits,
      todayVisits,
      todayDismissalRecords,
      todayCommitteeVisits,
    ] = await Promise.all([
      this.prisma.medicalVisit.count({ where: this.buildClinicStatsWhere(ClinicType.internal_clinic, phaseId) }),
      this.prisma.medicalVisit.count({ where: this.buildClinicStatsWhere(ClinicType.external_clinic, phaseId) }),
      this.prisma.medicalVisit.count({ where: this.buildClinicStatsWhere(ClinicType.emergancy_clinic, phaseId) }),
      this.prisma.medicalVisit.count({ where: visitPhaseWhere }),
      this.prisma.dismissalRecord.count({ where: dismissalPhaseWhere }),
      this.prisma.medicalVisit.count({ where: this.buildCommitteeVisitWhere(phaseId) }),
      this.prisma.dismissalRecord.count({ where: pendingDismissalWhere }),
      this.prisma.medicalVisit.count({ where: pendingCommitteeVisitWhere }),
      this.prisma.dismissalRecord.count({ where: { ...dismissalPhaseWhere, result: "غير لائق" } }),
      this.prisma.medicalVisit.count({ where: { ...visitPhaseWhere, AND: [{ OR: committeeConditions }, { OR: [{ resultTreatment: "غير لائق" }, { resultMedicalStatus: "غير لائق" }] }] } }),
      this.prisma.dismissalRecord.count({ where: { ...dismissalPhaseWhere, result: "لائق" } }),
      this.prisma.medicalVisit.count({ where: { ...visitPhaseWhere, AND: [{ OR: committeeConditions }, { OR: [{ resultTreatment: "لائق" }, { resultMedicalStatus: "لائق" }] }] } }),
      this.prisma.dismissalRecord.count({ where: { ...dismissalPhaseWhere, AND: [{ result: { not: null } }, { result: { notIn: ["pending", "غير لائق", "لائق"] } }] } }),
      this.prisma.medicalVisit.count({ where: { ...visitPhaseWhere, AND: [{ OR: committeeConditions }, { resultTreatment: { notIn: ["", "غير لائق", "لائق"] } }] } }),
      this.prisma.medicalVisit.count({ where: { ...visitPhaseWhere, OR: [{ date: { gte: start, lt: end } }, { referralDate: { gte: start, lt: end } }] } }),
      this.prisma.dismissalRecord.count({ where: { ...pendingDismissalWhere, scheduledDate: { gte: start, lt: end } } }),
      this.prisma.medicalVisit.count({ where: { ...visitPhaseWhere, AND: [{ OR: committeeConditions }, { resultTreatment: "" }, { OR: [{ referralDate: { gte: start, lt: end } }, { date: { gte: start, lt: end } }] }] } }),
    ]);

    const totalDismissals = totalDismissalRecords + totalCommitteeVisits;
    const pendingDismissals = pendingDismissalRecords + pendingCommitteeVisits;
    const approvedDismissals = approvedDismissalRecords + approvedCommitteeVisits;
    const rejectedDismissals = rejectedDismissalRecords + rejectedCommitteeVisits;
    const otherResults = otherDismissalRecords + otherCommitteeVisits;

    return {
      byClinic: {
        "داخلية": internalVisits,
        "خارجية": externalVisits,
        "طوارئ": emergencyVisits,
        "لجنة عليا": totalDismissals,
      },
      totalVisits,
      totalDismissals,
      pendingDismissals,
      approvedDismissals,
      rejectedDismissals,
      otherResults,
      todayVisits,
      todayDismissals: todayDismissalRecords + todayCommitteeVisits,
    };
  }

  async create(dto: CreateMedicalVisitDto): Promise<MedicalVisitResponseDto> {
    if (!dto.soldierId || !dto.clinic || !dto.date) {
      throw new BadRequestException(
        "soldierId, clinic, and date are required",
      );
    }

    const soldier = await this.prisma.soldier.findUnique({
      where: { id: dto.soldierId },
      select: { id: true, phaseId: true },
    });
    if (!soldier) {
      throw new NotFoundException("Soldier not found");
    }
    if (soldier.phaseId) await this.phasesService.ensurePhaseActive(soldier.phaseId);

    const visit = await this.medicalVisitsRepository.create({
      data: {
        soldierId: dto.soldierId,
        clinic: dto.clinic,
        date: new Date(dto.date),
        diagnosis: dto.diagnosis ?? "",
        treatment: dto.treatment ?? "",
        notes: dto.notes ?? null,
        externalNotes: dto.externalNotes ?? null,
        emergencyNotes: dto.emergencyNotes ?? null,
        committeeNotes: dto.committeeNotes ?? null,
        hospital: dto.hospital ?? null,
        procedure: dto.procedure ?? null,
        medicalStatus: dto.medicalStatus ?? null,
        resultProcedure: dto.resultProcedure ?? null,
        resultTreatment: dto.resultTreatment ?? null,
        resultMedicalStatus: dto.resultMedicalStatus ?? null,
        resultNotes: dto.resultNotes ?? null,
        referredTo: this.normalizeReferralTarget(dto.referredTo),
        referralDate: dto.referralDate ? new Date(dto.referralDate) : null,
      },
      include: {
        soldier: {
          select: {
            id: true,
            name: true,
            militaryNumber: true,
            unit: { select: { id: true, name: true } },
          },
        },
      },
    });

    return this.toResponseDto(visit);
  }

  async update(id: number, dto: UpdateMedicalVisitDto): Promise<MedicalVisitResponseDto> {
    const visit = await this.getVisitOrThrow(id);
    if (visit.soldierId) {
      const soldier = await this.prisma.soldier.findUnique({
        where: { id: visit.soldierId },
        select: { phaseId: true },
      });
      if (soldier?.phaseId) await this.phasesService.ensurePhaseActive(soldier.phaseId);
    }

    const updateData: Record<string, unknown> = {};
    if (dto.diagnosis !== undefined) updateData.diagnosis = dto.diagnosis;
    if (dto.treatment !== undefined) updateData.treatment = dto.treatment;
    if (dto.notes !== undefined) updateData.notes = dto.notes;
    if (dto.externalNotes !== undefined) updateData.externalNotes = dto.externalNotes;
    if (dto.emergencyNotes !== undefined) updateData.emergencyNotes = dto.emergencyNotes;
    if (dto.committeeNotes !== undefined) updateData.committeeNotes = dto.committeeNotes;
    if (dto.date !== undefined) updateData.date = new Date(dto.date);
    if (dto.clinic !== undefined) updateData.clinic = dto.clinic;
    if (dto.hospital !== undefined) updateData.hospital = dto.hospital;
    if (dto.procedure !== undefined) updateData.procedure = dto.procedure;
    if (dto.medicalStatus !== undefined) updateData.medicalStatus = dto.medicalStatus;
    if (dto.resultProcedure !== undefined) updateData.resultProcedure = dto.resultProcedure;
    if (dto.resultTreatment !== undefined) updateData.resultTreatment = dto.resultTreatment;
    if (dto.resultMedicalStatus !== undefined) updateData.resultMedicalStatus = dto.resultMedicalStatus;
    if (dto.resultNotes !== undefined) updateData.resultNotes = dto.resultNotes;
    if (dto.referredTo !== undefined) updateData.referredTo = this.normalizeReferralTarget(dto.referredTo);
    if (dto.referralDate !== undefined) updateData.referralDate = dto.referralDate ? new Date(dto.referralDate) : null;

    const updated = await this.medicalVisitsRepository.update({
      where: { id },
      data: updateData,
      include: {
        soldier: {
          select: {
            id: true,
            name: true,
            militaryNumber: true,
            unit: { select: { id: true, name: true } },
          },
        },
      },
    });

    return this.toResponseDto(updated);
  }

  async remove(id: number): Promise<SuccessResponse> {
    const visit = await this.getVisitOrThrow(id);
    if (visit.soldierId) {
      const soldier = await this.prisma.soldier.findUnique({
        where: { id: visit.soldierId },
        select: { phaseId: true },
      });
      if (soldier?.phaseId) await this.phasesService.ensurePhaseActive(soldier.phaseId);
    }
    await this.medicalVisitsRepository.delete({ where: { id } });
    return { success: true };
  }
}
