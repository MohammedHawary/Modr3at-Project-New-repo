export type DismissalRecordWithRelations = {
  id: number;
  soldierId: number;
  scheduledDate: Date;
  reason: string;
  result: string | null;
  resultDate: Date | null;
  notes: string | null;
  createdAt: Date;
  soldier?: { id: number; name: string } | null;
};

export type DismissalSoldierIdLookup = {
  id: number;
};
