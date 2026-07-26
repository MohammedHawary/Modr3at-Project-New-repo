export type SuccessResponse = {
  success: boolean;
};

export type SuccessWithUpdatedCountResponse = {
  success: boolean;
  updated: number;
};

export type SuccessWithUpdatedResponse = {
  success: boolean;
  updated: number;
};

export type SuccessWithOptionalMessageResponse = {
  success: boolean;
  message?: string;
};

export type SuccessWithRoleUserContextResponse = {
  success: boolean;
  role?: string;
  userId?: number;
  unitId?: number | null;
};

export type SuccessWithDeletedSoldiersResponse = {
  success: boolean;
  deleted_soldiers: number;
};
