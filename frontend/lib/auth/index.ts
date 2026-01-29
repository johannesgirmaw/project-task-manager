/**
 * Auth module – public API.
 * Use these exports from app code; avoid reaching into internal files.
 */

export { AuthProvider } from "@/lib/auth/AuthContext";
export { ProtectedRoute } from "@/lib/auth/ProtectedRoute";
export { useAuth } from "@/lib/auth/useAuth";
export { authStorage } from "@/lib/auth/storage";
export {
  AUTH_SESSION_EXPIRED_EVENT,
} from "@/lib/auth/constants";

export type {
  AuthContextValue,
  AuthState,
  AuthStatus,
  AuthUser,
  AuthActions,
} from "@/lib/auth/types";
