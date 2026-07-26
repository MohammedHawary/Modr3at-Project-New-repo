import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import type { AttendanceTypeWithRelations } from "./types/attendance-types.types.js";

@Injectable()
export class AttendanceTypesRepository extends BaseRepository<AttendanceTypeWithRelations> {
  constructor(prisma: PrismaService) {
    super(prisma, "attendanceType");
  }

  async findByName(name: string): Promise<AttendanceTypeWithRelations | null> {
    return this.prisma.attendanceType.findUnique({
      where: { name },
    });
  }

  async findSubTypes(attendanceTypeId: number) {
    return this.prisma.subAttendanceType.findMany({
      where: { attendanceTypeId },
      orderBy: { sortOrder: "asc" },
    });
  }
}
