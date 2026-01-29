/**
 * Auth domain types.
 * Keeps auth state and API shapes in one place for consistency.
 */

export type AuthStatus =
  | "idle"       // Initial, no check yet
  | "loading"    // Checking token / fetching user
  | "authenticated"
  | "unauthenticated";

export interface AuthUser {
  id: number;
  username: string;
  email: string;
}

export interface AuthState {
  user: AuthUser | null;
  status: AuthStatus;
}

export interface AuthActions {
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  /** Set session from token + user (e.g. after register). */
  setSession: (token: string, user: AuthUser) => void;
}

export type AuthContextValue = AuthState & AuthActions;
