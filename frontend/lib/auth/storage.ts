/**
 * Token storage abstraction.
 * Single place for reading/writing auth token so we can swap
 * implementation (e.g. httpOnly cookie) without touching auth logic.
 */

const TOKEN_KEY = "token";

function isClient(): boolean {
  return typeof window !== "undefined";
}

export const authStorage = {
  getToken(): string | null {
    if (!isClient()) return null;
    return localStorage.getItem(TOKEN_KEY);
  },

  setToken(token: string): void {
    if (!isClient()) return;
    localStorage.setItem(TOKEN_KEY, token);
  },

  clearToken(): void {
    if (!isClient()) return;
    localStorage.removeItem(TOKEN_KEY);
  },

  hasToken(): boolean {
    return !!this.getToken();
  },
} as const;
