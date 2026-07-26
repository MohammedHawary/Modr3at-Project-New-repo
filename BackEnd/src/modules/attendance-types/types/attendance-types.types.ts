export type SubAttendanceTypeBasic = {
  id: number;
  name: string;
  color: string;
  sortOrder: number;
};

export type AttendanceTypeWithRelations = {
  id: number;
  name: string;
  affectsStrength: boolean;
  color: string;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
  subAttendanceTypes?: SubAttendanceTypeBasic[];
};
