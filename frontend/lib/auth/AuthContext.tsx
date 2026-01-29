"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import * as authApi from "@/lib/api/clients/auth";
import { authStorage } from "@/lib/auth/storage";
import {
  AUTH_SESSION_EXPIRED_EVENT,
} from "@/lib/auth/constants";
import type { AuthContextValue, AuthStatus, AuthUser } from "@/lib/auth/types";

const initialState: { user: AuthUser | null; status: AuthStatus } = {
  user: null,
  status: "idle",
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export interface AuthProviderProps {
  children: ReactNode;
}

/**
 * Single source of truth for authentication state.
 * - Validates token on mount via /me
 * - Exposes login, logout, checkAuth
 * - Listens for session-expired (401/403) from API layer to clear state
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const [state, setState] = useState(initialState);

  const setUnauthenticated = useCallback(() => {
    authStorage.clearToken();
    setState({ user: null, status: "unauthenticated" });
  }, []);

  const checkAuth = useCallback(async () => {
    const token = authStorage.getToken();
    if (!token) {
      setUnauthenticated();
      return;
    }
    setState((prev) => ({ ...prev, status: "loading" }));
    try {
      const user = await authApi.me();
      setState({ user, status: "authenticated" });
    } catch {
      setUnauthenticated();
    }
  }, [setUnauthenticated]);

  const login = useCallback(
    async (username: string, password: string) => {
      setState((prev) => ({ ...prev, status: "loading" }));
      try {
        const { token, user } = await authApi.login(username, password);
        authStorage.setToken(token);
        setState({ user, status: "authenticated" });
      } catch (err) {
        setState({ user: null, status: "unauthenticated" });
        throw err;
      }
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      /* ignore */
    }
    setUnauthenticated();
  }, [setUnauthenticated]);

  const setSession = useCallback((token: string, user: AuthUser) => {
    authStorage.setToken(token);
    setState({ user, status: "authenticated" });
  }, []);

  // Validate token on mount (client-only).
  useEffect(() => {
    const token = authStorage.getToken();
    if (!token) {
      setState({ user: null, status: "unauthenticated" });
      return;
    }
    let cancelled = false;
    setState((prev) => ({ ...prev, status: "loading" }));
    authApi
      .me()
      .then((user) => {
        if (!cancelled) setState({ user, status: "authenticated" });
      })
      .catch(() => {
        if (!cancelled) setUnauthenticated();
      });
    return () => {
      cancelled = true;
    };
  }, [setUnauthenticated]);

  // React to 401/403 from API layer (e.g. token invalidated server-side).
  useEffect(() => {
    const handler = () => setUnauthenticated();
    window.addEventListener(AUTH_SESSION_EXPIRED_EVENT, handler);
    return () => window.removeEventListener(AUTH_SESSION_EXPIRED_EVENT, handler);
  }, [setUnauthenticated]);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      login,
      logout,
      checkAuth,
      setSession,
    }),
    [state, login, logout, checkAuth, setSession]
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}
