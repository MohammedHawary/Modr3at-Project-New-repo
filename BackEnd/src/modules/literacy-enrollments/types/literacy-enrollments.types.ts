export type LiteracyEnrollmentWithRelations = {
  id: number;
  soldierId: number;
  courseId: number;
  status: string;
  readingLevel: string;
  writingLevel: string;
  readingWritingLevel: string;
  enrolledAt: Date;
  soldier?: { id: number; name: string; militaryNumber: string } | null;
  course?: { id: number; name: string } | null;
};

export type LiteracyEnrollmentSoldierIdLookup = {
  id: number;
};

export type LiteracyEnrollmentCourseIdLookup = {
  id: number;
};
