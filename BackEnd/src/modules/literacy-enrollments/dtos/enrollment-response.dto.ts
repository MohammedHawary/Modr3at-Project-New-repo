import { ApiProperty } from "@nestjs/swagger";

export class SoldierLiteracyInfoDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  militaryNumber!: string;
}

export class CourseInfoDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;
}

export class LiteracyEnrollmentResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  soldierId!: number;

  @ApiProperty({ type: () => SoldierLiteracyInfoDto, nullable: true })
  soldier!: SoldierLiteracyInfoDto | null;

  @ApiProperty()
  courseId!: number;

  @ApiProperty({ type: () => CourseInfoDto, nullable: true })
  course!: CourseInfoDto | null;

  @ApiProperty()
  status!: string;

  @ApiProperty()
  readingLevel!: string;

  @ApiProperty()
  writingLevel!: string;

  @ApiProperty()
  readingWritingLevel!: string;

  @ApiProperty()
  enrolledAt!: Date;
}
