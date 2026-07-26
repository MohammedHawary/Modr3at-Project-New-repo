import { ApiProperty } from "@nestjs/swagger";
import { ClinicType } from "@/generated/prisma/enums.js";

export class SoldierMedicalInfoDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  militaryNumber!: string;

  @ApiProperty({ type: () => UnitInfoDto, nullable: true })
  unit!: UnitInfoDto | null;
}

export class UnitInfoDto {
  @ApiProperty()
  name!: string;
}

export class MedicalVisitResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  soldierId!: number;

  @ApiProperty({ type: () => SoldierMedicalInfoDto, nullable: true })
  soldier!: SoldierMedicalInfoDto | null;

  @ApiProperty({
    enum: [
      "internal_clinic",
      "external_clinic",
      "emergancy_clinic",
      "lgna_olia_clinic",
    ],
  })
  clinic!: ClinicType;

  @ApiProperty()
  date!: Date;

  @ApiProperty()
  diagnosis!: string;

  @ApiProperty()
  treatment!: string;

  @ApiProperty({ nullable: true })
  notes!: string | null;

  @ApiProperty({ nullable: true })
  externalNotes!: string | null;

  @ApiProperty({ nullable: true })
  emergencyNotes!: string | null;

  @ApiProperty({ nullable: true })
  committeeNotes!: string | null;

  @ApiProperty({ nullable: true })
  hospital!: string | null;

  @ApiProperty({ nullable: true })
  procedure!: string | null;

  @ApiProperty({ nullable: true })
  medicalStatus!: string | null;

  @ApiProperty({ nullable: true })
  resultProcedure!: string | null;

  @ApiProperty({ nullable: true })
  resultTreatment!: string | null;

  @ApiProperty({ nullable: true })
  resultMedicalStatus!: string | null;

  @ApiProperty({ nullable: true })
  resultNotes!: string | null;

  @ApiProperty({ nullable: true })
  referredTo!: string | null;

  @ApiProperty({ nullable: true })
  referralDate!: Date | null;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}
