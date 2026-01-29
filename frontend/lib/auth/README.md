# Auth module

Single place for authentication state and behavior. Use this module from the app; avoid reaching into `lib/api/clients/auth` for session concerns.

## Layers

| Layer | Role |
|-------|------|
| **types** | `AuthUser`, `AuthStatus`, `AuthState`, `AuthActions` — shared types. |
| **storage** | `authStorage` — token read/write (localStorage). Swap here if you move to cookies. |
| **constants** | `AUTH_SESSION_EXPIRED_EVENT` — event name shared with API client for 401/403. |
| **AuthContext** | `AuthProvider` — single source of truth: user, status, login, logout, checkAuth, setSession. |
| **useAuth** | Hook to read auth state and actions. Must be used inside `AuthProvider`. |
| **ProtectedRoute** | Layout/component: shows loading until auth is known; redirects if unauthenticated; renders children only when authenticated. |

## Usage

- **Root:** Wrap the app with `AuthProvider` (e.g. in `app/providers.tsx`).
- **Protected routes:** Use `ProtectedRoute` in the layout for segments that require auth (e.g. `app/(protected)/layout.tsx`).
- **Login/Register:** Use `useAuth().login()` and `useAuth().setSession(token, user)` respectively; no direct token storage in pages.
- **Logout:** Use `useAuth().logout()` (e.g. in nav or on 401 handlers).
- **API client:** Uses `authStorage` for the token and dispatches `AUTH_SESSION_EXPIRED_EVENT` on 401/403 so auth state stays in sync.

## Flow

1. **Mount:** `AuthProvider` reads token from `authStorage`, calls `/me`, sets `user` and `status`.
2. **Login:** Page calls `login(username, password)` → API → token and user stored → state updated.
3. **Register:** Page calls API, then `setSession(token, user)` → state updated.
4. **Logout:** Page or nav calls `logout()` → API (best effort) → token cleared → state updated.
5. **401/403:** API client clears token, dispatches event, redirects to `/login`; `AuthProvider` listens and sets state to unauthenticated.
