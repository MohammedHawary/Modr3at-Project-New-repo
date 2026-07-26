export const READONLY_ROLES = ["VIEWER", "LEADER", "LEADER2"] as const;

export type ReadonlyRole = (typeof READONLY_ROLES)[number];
