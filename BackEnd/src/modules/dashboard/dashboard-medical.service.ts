import { Injectable, NotFoundException } from "@nestjs/common";
import { ClinicType, Prisma } from "@/generated/prisma/client.js";
import { PrismaService } from "@/common/db/prisma.service.js";
import type { PaginatedResult } from "@/common/utils/pagination.js";
import type { PaginationParams } from "@/common/decorators/pagination.decorator.js";
import type { QueryDashboardMedicalHistoryDto, QueryDashboardMedicalSummaryDto } from "./dtos/query-dashboard-medical.dto.js";
import type {
  DashboardMedicalClinicCountsDto,
  DashboardMedicalClinicDatesDto,
  DashboardMedicalClinicDateSourcesDto,
  DashboardMedicalHistoryDto,
  DashboardMedicalStatsDto,
  DashboardMedicalSummaryRowDto,
} from "./dtos/dashboard-medical-response.dto.js";

type ClinicKey = keyof DashboardMedicalClinicCountsDto;

interface MutableMedicalRow extends DashboardMedicalSummaryRowDto {
  latestVisitTime: number;
  matchesHospital: boolean;
  matchesSpecialty: boolean;
}

@Injectable()
export class DashboardMedicalService {
  constructor(private readonly prisma: PrismaService) {}

  private emptyClinicCounts(): DashboardMedicalClinicCountsDto {
    return { internal: 0, external: 0, emergency: 0, committee: 0 };
  }

  private emptyClinicDates(): DashboardMedicalClinicDatesDto {
    return { internal: null, external: null, emergency: null, committee: null };
  }

  private emptyClinicDateSources(): DashboardMedicalClinicDateSourcesDto {
    return { internal: null, external: null, emergency: null, committee: null };
  }

  private setLatestClinicDate(
    dates: DashboardMedicalClinicDatesDto,
    sources: DashboardMedicalClinicDateSourcesDto,
    clinicKey: ClinicKey | null,
    date: Date | null | undefined,
    source: "visit" | "referral" | "committee",
  ) {
    if (!clinicKey || !date) return;
    const currentDate = dates[clinicKey];
    if (!currentDate || date.getTime() > currentDate.getTime()) {
      dates[clinicKey] = date;
      sources[clinicKey] = source;
    }
  }

  private clinicToKey(clinic?: string | null): ClinicKey | null {
    switch (clinic) {
      case ClinicType.internal_clinic:
      case "داخلية":
        return "internal";
      case ClinicType.external_clinic:
      case "خارجية":
        return "external";
      case ClinicType.emergancy_clinic:
      case "طوارئ":
        return "emergency";
      case ClinicType.lgna_olia_clinic:
      case "لجنة عليا":
        return "committee";
      default:
        return null;
    }
  }

  private clinicToArabic(clinic?: string | null): string {
    switch (this.clinicToKey(clinic)) {
      case "internal":
        return "داخلية";
      case "external":
        return "خارجية";
      case "emergency":
        return "طوارئ";
      case "committee":
        return "لجنة عليا";
      default:
        return clinic || "";
    }
  }

  private buildSoldierWhere(query: QueryDashboardMedicalSummaryDto): Prisma.SoldierWhereInput {
    const where: Prisma.SoldierWhereInput = {};

    if (query.phaseId) where.phaseId = query.phaseId;

    return where;
  }

  private matchesSearchFilter(row: DashboardMedicalSummaryRowDto, search: string | undefined) {
    if (!search?.trim()) return true;

    const term = search.trim().toLowerCase();
    return [row.soldierName, row.militaryNumber, row.registryNumber].some((value) =>
      value.toLowerCase().includes(term),
    );
  }

  private rowMatchesQuery(row: MutableMedicalRow, query: QueryDashboardMedicalSummaryDto) {
    const selectedClinic = this.clinicToKey(query.clinic);

    if (query.unitId && row.unit?.id !== query.unitId) return false;
    if (!this.matchesSearchFilter(row, query.search)) return false;
    if (!row.matchesSpecialty || !row.matchesHospital) return false;
    if (selectedClinic && row.clinics[selectedClinic] === 0) return false;
    if (query.resultStatus === "pending" && row.pendingCommitteeCount === 0) return false;
    if (query.resultStatus === "done" && row.completedCommitteeCount === 0) return false;
    if (query.pendingClinic === "committee" && row.pendingCommitteeCount === 0) return false;
    if (query.pendingClinic === "external" && row.pendingExternalCount === 0) return false;

    return true;
  }

  private buildMedicalStats(rows: MutableMedicalRow[]): DashboardMedicalStatsDto {
    const stats: DashboardMedicalStatsDto = {
      soldiersWithRecords: 0,
      totalVisits: 0,
      totalDismissals: 0,
      pendingCount: 0,
      pendingExternalCount: 0,
      clinics: this.emptyClinicCounts(),
    };

    for (const row of rows) {
      stats.soldiersWithRecords += 1;
      stats.totalVisits += row.clinics.internal + row.clinics.external + row.clinics.emergency;
      stats.totalDismissals += row.clinics.committee;
      stats.pendingCount += row.pendingCommitteeCount;
      stats.pendingExternalCount += row.pendingExternalCount;
      stats.clinics.internal += row.clinics.internal;
      stats.clinics.external += row.clinics.external;
      stats.clinics.emergency += row.clinics.emergency;
      stats.clinics.committee += row.clinics.committee;
    }

    return stats;
  }

  private hasDoneResult(result?: string | null) {
    return Boolean(result && result !== "pending" && result.trim() !== "");
  }

  private hasPendingResult(result?: string | null) {
    return !result || result === "pending" || result.trim() === "";
  }

  private matchesTextFilter(value: string | null | undefined, filter: string | undefined) {
    if (!filter?.trim()) return true;
    return (value || "").trim() === filter.trim();
  }

  async getMedicalSummary(
    query: QueryDashboardMedicalSummaryDto,
    pagination: PaginationParams,
  ): Promise<PaginatedResult<DashboardMedicalSummaryRowDto> & { stats: DashboardMedicalStatsDto }> {
    const soldiers = await this.prisma.soldier.findMany({
      where: this.buildSoldierWhere(query),
      select: {
        id: true,
        name: true,
        militaryNumber: true,
        registryNumber: true,
        unit: { select: { id: true, name: true } },
        medicalVisits: {
          select: { id: true, clinic: true, referredTo: true, referralDate: true, date: true, diagnosis: true, hospital: true, treatment: true, resultTreatment: true },
        },
        dismissalRecords: {
          select: { id: true, scheduledDate: true, result: true },
        },
      },
    });

    const allRows: MutableMedicalRow[] = [];

    for (const soldier of soldiers) {
      const clinics = this.emptyClinicCounts();
      const clinicDates = this.emptyClinicDates();
      const clinicDateSources = this.emptyClinicDateSources();
      let latestVisitDate: Date | null = null;
      let latestVisitTime = 0;
      let pendingCommitteeCount = 0;
      let pendingExternalCount = 0;
      let completedCommitteeCount = 0;
      let matchesSpecialty = !query.specialty?.trim();
      let matchesHospital = !query.hospital?.trim();

      for (const visit of soldier.medicalVisits) {
        if (this.matchesTextFilter(visit.diagnosis, query.specialty)) matchesSpecialty = true;
        if (this.matchesTextFilter(visit.hospital, query.hospital)) matchesHospital = true;

        const clinicKey = this.clinicToKey(visit.clinic);
        const referredKey = this.clinicToKey(visit.referredTo);
        const hasClinicResult = clinicKey === "internal" ? this.hasDoneResult(visit.treatment) : this.hasDoneResult(visit.resultTreatment);
        const hasReferralResult = this.hasDoneResult(visit.resultTreatment);
        if (clinicKey && (clinicKey === "internal" || hasClinicResult)) {
          clinics[clinicKey] += 1;
          this.setLatestClinicDate(clinicDates, clinicDateSources, clinicKey, visit.date, "visit");
        }
        if (referredKey && referredKey !== clinicKey && hasReferralResult) {
          clinics[referredKey] += 1;
          this.setLatestClinicDate(clinicDates, clinicDateSources, referredKey, visit.referralDate ?? visit.date, "referral");
        }

        const targetsCommittee = clinicKey === "committee" || referredKey === "committee";
        const targetsExternal = clinicKey === "external" || referredKey === "external";

        if (targetsCommittee) {
          if (visit.resultTreatment?.trim()) completedCommitteeCount += 1;
          else pendingCommitteeCount += 1;
        }
        if (targetsExternal && this.hasPendingResult(visit.resultTreatment)) {
          pendingExternalCount += 1;
        }

        const time = visit.date.getTime();
        if (time > latestVisitTime) {
          latestVisitTime = time;
          latestVisitDate = visit.date;
        }
      }

      for (const dismissal of soldier.dismissalRecords) {
        if (this.hasDoneResult(dismissal.result)) {
          clinics.committee += 1;
          this.setLatestClinicDate(clinicDates, clinicDateSources, "committee", dismissal.scheduledDate, "committee");
          completedCommitteeCount += 1;
        } else {
          pendingCommitteeCount += 1;
        }

        const time = dismissal.scheduledDate.getTime();
        if (time > latestVisitTime) {
          latestVisitTime = time;
          latestVisitDate = dismissal.scheduledDate;
        }
      }

      const visitCount = Object.values(clinics).reduce((sum, count) => sum + count, 0);
      const recordCount = visitCount + pendingCommitteeCount + pendingExternalCount;
      if (recordCount === 0) continue;

      allRows.push({
        soldierId: soldier.id,
        soldierName: soldier.name,
        militaryNumber: soldier.militaryNumber,
        registryNumber: soldier.registryNumber,
        unit: soldier.unit,
        clinics,
        clinicDates,
        clinicDateSources,
        totalVisits: visitCount,
        latestVisitDate,
        pendingCommitteeCount,
        pendingExternalCount,
        completedCommitteeCount,
        latestVisitTime,
        matchesHospital,
        matchesSpecialty,
      });
    }

    const rows = allRows.filter((row) => this.rowMatchesQuery(row, query));
    const stats = this.buildMedicalStats(rows);

    const sortBy = query.sortBy || "totalVisits";
    const direction = query.sortOrder === "asc" ? 1 : -1;
    rows.sort((a, b) => {
      if (sortBy === "name") return a.soldierName.localeCompare(b.soldierName, "ar") * direction;
      if (sortBy === "militaryNumber") return a.militaryNumber.localeCompare(b.militaryNumber) * direction;
      return (a.totalVisits - b.totalVisits) * direction;
    });

    const total = rows.length;
    const page = pagination.page;
    const limit = pagination.limit;
    const totalPages = Math.ceil(total / limit) || 1;
    const data = rows
      .slice((page - 1) * limit, page * limit)
      .map(({ latestVisitTime, matchesHospital, matchesSpecialty, ...row }) => row);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages,
        hasPreviousPage: page > 1,
        hasNextPage: page < totalPages,
      },
      stats,
    };
  }

  async getMedicalHistory(
    soldierId: number,
    query: QueryDashboardMedicalHistoryDto,
  ): Promise<DashboardMedicalHistoryDto> {
    const soldier = await this.prisma.soldier.findFirst({
      where: {
        id: soldierId,
        ...(query.phaseId ? { phaseId: query.phaseId } : {}),
      },
      select: {
        id: true,
        name: true,
        militaryNumber: true,
        unit: { select: { name: true } },
        medicalVisits: { orderBy: { date: "desc" } },
        dismissalRecords: { orderBy: { scheduledDate: "desc" } },
      },
    });

    if (!soldier) throw new NotFoundException("Soldier not found");

    return {
      soldier: {
        id: soldier.id,
        name: soldier.name,
        militaryNumber: soldier.militaryNumber,
        unitName: soldier.unit?.name || null,
      },
      visits: soldier.medicalVisits.map((visit) => ({
        id: visit.id,
        clinic: this.clinicToArabic(visit.clinic),
        date: visit.date,
        diagnosis: visit.diagnosis,
        treatment: visit.treatment,
        resultTreatment: visit.resultTreatment,
        notes: visit.notes,
        externalNotes: visit.externalNotes ?? (visit.referredTo === "external_clinic" || visit.clinic === "external_clinic" ? visit.resultNotes : null),
        emergencyNotes: visit.emergencyNotes ?? (visit.referredTo === "emergancy_clinic" || visit.clinic === "emergancy_clinic" ? visit.resultNotes : null),
        committeeNotes: visit.committeeNotes ?? (visit.referredTo === "lgna_olia_clinic" || visit.clinic === "lgna_olia_clinic" ? visit.resultNotes : null),
        hospital: visit.hospital,
        procedure: visit.procedure,
        medicalStatus: visit.medicalStatus,
        resultProcedure: visit.resultProcedure,
        resultMedicalStatus: visit.resultMedicalStatus,
        resultNotes: visit.resultNotes,
        referredTo: visit.referredTo ? this.clinicToArabic(visit.referredTo) : null,
        referralDate: visit.referralDate,
      })),
      dismissals: soldier.dismissalRecords.map((dismissal) => ({
        id: dismissal.id,
        scheduledDate: dismissal.scheduledDate,
        reason: dismissal.reason,
        result: dismissal.result,
        resultDate: dismissal.resultDate,
        notes: dismissal.notes,
      })),
    };
  }
}
