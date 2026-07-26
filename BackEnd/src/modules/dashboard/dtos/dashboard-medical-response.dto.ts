import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class DashboardMedicalUnitDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;
}

export class DashboardMedicalClinicCountsDto {
  @ApiProperty()
  internal!: number;

  @ApiProperty()
  external!: number;

  @ApiProperty()
  emergency!: number;

  @ApiProperty()
  committee!: number;
}

export class DashboardMedicalClinicDatesDto {
  @ApiPropertyOptional({ nullable: true })
  internal!: Date | null;

  @ApiPropertyOptional({ nullable: true })
  external!: Date | null;

  @ApiPropertyOptional({ nullable: true })
  emergency!: Date | null;

  @ApiPropertyOptional({ nullable: true })
  committee!: Date | null;
}

export class DashboardMedicalClinicDateSourcesDto {
  @ApiPropertyOptional({ nullable: true })
  internal!: string | null;

  @ApiPropertyOptional({ nullable: true })
  external!: string | null;

  @ApiPropertyOptional({ nullable: true })
  emergency!: string | null;

  @ApiPropertyOptional({ nullable: true })
  committee!: string | null;
}

export class DashboardMedicalSummaryRowDto {
  @ApiProperty()
  soldierId!: number;

  @ApiProperty()
  soldierName!: string;

  @ApiProperty()
  militaryNumber!: string;

  @ApiProperty()
  registryNumber!: string;

  @ApiProperty({ type: () => DashboardMedicalUnitDto, nullable: true })
  unit!: DashboardMedicalUnitDto | null;

  @ApiProperty({ type: () => DashboardMedicalClinicCountsDto })
  clinics!: DashboardMedicalClinicCountsDto;

  @ApiProperty({ type: () => DashboardMedicalClinicDatesDto })
  clinicDates!: DashboardMedicalClinicDatesDto;

  @ApiProperty({ type: () => DashboardMedicalClinicDateSourcesDto })
  clinicDateSources!: DashboardMedicalClinicDateSourcesDto;

  @ApiProperty()
  totalVisits!: number;

  @ApiPropertyOptional({ nullable: true })
  latestVisitDate!: Date | null;

  @ApiProperty()
  pendingCommitteeCount!: number;

  @ApiProperty()
  pendingExternalCount!: number;

  @ApiProperty()
  completedCommitteeCount!: number;
}

export class DashboardMedicalStatsDto {
  @ApiProperty()
  soldiersWithRecords!: number;

  @ApiProperty()
  totalVisits!: number;

  @ApiProperty()
  totalDismissals!: number;

  @ApiProperty()
  pendingCount!: number;

  @ApiProperty()
  pendingExternalCount!: number;

  @ApiProperty({ type: () => DashboardMedicalClinicCountsDto })
  clinics!: DashboardMedicalClinicCountsDto;
}

export class DashboardMedicalVisitHistoryDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  clinic!: string;

  @ApiProperty()
  date!: Date;

  @ApiProperty()
  diagnosis!: string;

  @ApiProperty()
  treatment!: string;

  @ApiPropertyOptional({ nullable: true })
  resultTreatment!: string | null;

  @ApiPropertyOptional({ nullable: true })
  notes!: string | null;

  @ApiPropertyOptional({ nullable: true })
  externalNotes!: string | null;

  @ApiPropertyOptional({ nullable: true })
  emergencyNotes!: string | null;

  @ApiPropertyOptional({ nullable: true })
  committeeNotes!: string | null;

  @ApiPropertyOptional({ nullable: true })
  hospital!: string | null;

  @ApiPropertyOptional({ nullable: true })
  procedure!: string | null;

  @ApiPropertyOptional({ nullable: true })
  medicalStatus!: string | null;

  @ApiPropertyOptional({ nullable: true })
  resultProcedure!: string | null;

  @ApiPropertyOptional({ nullable: true })
  resultMedicalStatus!: string | null;

  @ApiPropertyOptional({ nullable: true })
  resultNotes!: string | null;

  @ApiPropertyOptional({ nullable: true })
  referredTo!: string | null;

  @ApiPropertyOptional({ nullable: true })
  referralDate!: Date | null;
}

export class DashboardMedicalDismissalHistoryDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  scheduledDate!: Date;

  @ApiProperty()
  reason!: string;

  @ApiPropertyOptional({ nullable: true })
  result!: string | null;

  @ApiPropertyOptional({ nullable: true })
  resultDate!: Date | null;

  @ApiPropertyOptional({ nullable: true })
  notes!: string | null;
}

export class DashboardMedicalHistoryDto {
  @ApiProperty()
  soldier!: {
    id: number;
    name: string;
    militaryNumber: string;
    unitName: string | null;
  };

  @ApiProperty({ type: () => [DashboardMedicalVisitHistoryDto] })
  visits!: DashboardMedicalVisitHistoryDto[];

  @ApiProperty({ type: () => [DashboardMedicalDismissalHistoryDto] })
  dismissals!: DashboardMedicalDismissalHistoryDto[];
}
