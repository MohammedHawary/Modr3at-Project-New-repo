export type CustomBrokenItemWithRelations = {
  id: number;
  subUnitId: number;
  name: string;
  total: number;
  broken: number;
  createdAt: Date;
  subUnit?: { id: number; name: string } | null;
};
