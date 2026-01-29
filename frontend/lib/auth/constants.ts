/**
 * Auth-related constants shared across auth module and API layer.
 */

/** Dispatched when the backend returns 401/403 so auth state can be cleared. */
export const AUTH_SESSION_EXPIRED_EVENT = "auth:session-expired";
