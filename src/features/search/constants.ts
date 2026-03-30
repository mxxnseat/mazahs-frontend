export const STATES = {
  IDLE: "idle",
  FOUND: "found",
  SEARCHING: "searching",
  NOT_FOUND: "not_found",
} as const;

export type States = (typeof STATES)[keyof typeof STATES];
