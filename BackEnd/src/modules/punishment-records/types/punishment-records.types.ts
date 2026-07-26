export type PunishmentRecordWithRelations = {
  id: number;
  soldierId: number;
  punishmentTypeId: number;
  reason: string;
  date: Date;
  notes: string | null;
  createdAt: Date;
  soldier: { id: number; name: string; militaryNumber: string };
  punishmentType: { id: number; name: string };
};

export type PunishmentRecordSoldierIdLookup = {
  id: number;
};
