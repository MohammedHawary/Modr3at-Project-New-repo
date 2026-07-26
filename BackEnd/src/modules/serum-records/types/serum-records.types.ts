export type SerumRecordWithRelations = {
  id: number;
  date: Date;
  serumType: string;
  notes: string | null;
  createdAt: Date;
  soldiers: { soldierId: number }[];
};
