export type ShootingTypeWithRelations = {
  id: number;
  name: string;
  isTrainingAuthority: boolean;
  maxScore: number;
  scoreRanges: { from: number; to: number; label: string }[];
  sortOrder: number;
  createdAt: Date;
};
