export interface BaseEvent {
  timestamp: Date;
}

export interface UserEvent extends BaseEvent {
  userId: number;
  data: Record<string, unknown>;
}

export interface UserCreatedEvent extends UserEvent {
  type: "USER_CREATED";
}

export interface UserUpdatedEvent extends UserEvent {
  type: "USER_UPDATED";
  previousData?: Record<string, unknown>;
}

export interface UserDeletedEvent extends UserEvent {
  type: "USER_DELETED";
  deletedData?: Record<string, unknown>;
}

export interface SoldierEvent extends BaseEvent {
  soldierId: number;
  data: Record<string, unknown>;
}

export interface SoldierCreatedEvent extends SoldierEvent {
  type: "SOLDIER_CREATED";
}

export interface SoldierUpdatedEvent extends SoldierEvent {
  type: "SOLDIER_UPDATED";
  previousData?: Record<string, unknown>;
}

export interface SoldierDeletedEvent extends SoldierEvent {
  type: "SOLDIER_DELETED";
}

export interface DataChangedEvent extends BaseEvent {
  type: "DATA_CHANGED";
  entity: string;
  entityId: number;
  action: "CREATE" | "UPDATE" | "DELETE";
  previousData?: Record<string, unknown>;
  newData?: Record<string, unknown>;
}

export type AppEvent =
  | UserCreatedEvent
  | UserUpdatedEvent
  | UserDeletedEvent
  | SoldierCreatedEvent
  | SoldierUpdatedEvent
  | SoldierDeletedEvent
  | DataChangedEvent;
