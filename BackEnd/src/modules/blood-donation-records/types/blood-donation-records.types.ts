export type BloodDonationRecordWithRelations = {
  id: number;
  date: Date;
  notes: string | null;
  createdAt: Date;
  soldiers: { soldierId: number }[];
};
