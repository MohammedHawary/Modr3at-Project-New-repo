export type BathroomResourceItemRecord = {
  id: number;
  bathroomId: number;
  name: string;
  workingCount: number;
  brokenCount: number;
  sortOrder: number;
};

export type BathroomWithRelations = {
  id: number;
  subUnitId: number;
  name: string;
  toiletsTotal: number;
  toiletsBroken: number;
  urinalsTotal: number;
  urinalsBroken: number;
  sinksTotal: number;
  sinksBroken: number;
  createdAt: Date;
  subUnit?: { id: number; name: string } | null;
  resourceItems?: BathroomResourceItemRecord[];
};
