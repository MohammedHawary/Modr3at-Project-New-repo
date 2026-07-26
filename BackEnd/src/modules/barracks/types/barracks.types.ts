export type BarracksResourceItemRecord = {
  id: number;
  barracksId: number;
  name: string;
  workingCount: number;
  brokenCount: number;
  sortOrder: number;
};

export type BarracksWithRelations = {
  id: number;
  subUnitId: number;
  name: string;
  capacity: number;
  brokenBeds: number;
  brokenLockers: number;
  createdAt: Date;
  subUnit?: { id: number; name: string } | null;
  resourceItems?: BarracksResourceItemRecord[];
};
