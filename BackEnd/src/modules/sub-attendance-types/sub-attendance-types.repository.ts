import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import type { SubAttendanceTypeWithRelations } from "./types/sub-attendance-types.types.js";

@Injectable()
export class SubAttendanceTypesRepository extends BaseRepository<SubAttendanceTypeWithRelations> {
  constructor(prisma: PrismaService) {
    super(prisma, "subAttendanceType");
  }

  async findByNameAndType(
    name: string,
    attendanceTypeId: number,
  ): Promise<SubAttendanceTypeWithRelations | null> {
    return this.prisma.subAttendanceType.findUnique({
      where: { name_attendanceTypeId: { name, attendanceTypeId } },
    });
  }

  async findByAttendanceType(attendanceTypeId: number): Promise<SubAttendanceTypeWithRelations[]> {
    return this.prisma.subAttendanceType.findMany({
      where: { attendanceTypeId },
      orderBy: { sortOrder: "asc" },
    });
  }
}
