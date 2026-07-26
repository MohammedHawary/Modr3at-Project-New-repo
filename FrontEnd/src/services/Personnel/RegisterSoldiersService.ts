import {
  soldiersService,
  type CreateSoldierPayload,
  type BulkCreateSoldierPayload,
  type BulkCreateSoldiersResponse,
  type Soldier,
} from "@/services/Personnel/SoldiersService";

export type { CreateSoldierPayload, BulkCreateSoldierPayload, BulkCreateSoldiersResponse, Soldier };

export const registerSoldiersService = {
  createSoldier(payload: CreateSoldierPayload): Promise<Soldier> {
    return soldiersService.createSoldier(payload);
  },
  bulkCreateSoldiers(payload: BulkCreateSoldierPayload[]): Promise<BulkCreateSoldiersResponse> {
    return soldiersService.bulkCreateSoldiers(payload);
  },
};
