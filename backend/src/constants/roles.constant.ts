/**
 * Application roles. Edit this list per project — the user model, validators
 * and `authorize()` all read from here.
 */
export const ROLES = ["admin", "user"] as const;
export type Role = (typeof ROLES)[number];

/** Role given to self-registered users (when public registration is enabled). */
export const DEFAULT_ROLE: Role = "user";
