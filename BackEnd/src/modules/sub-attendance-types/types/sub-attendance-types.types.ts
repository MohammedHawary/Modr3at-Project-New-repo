import type { SubAttendanceType } from "@/generated/prisma/client.js";

export type SubAttendanceTypeWithRelations = SubAttendanceType & {
  attendanceType?: {
    id: number;
    name: string;
  };
};
