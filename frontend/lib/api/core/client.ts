/**
 * Singleton HTTP client (axios) with baseURL and auth interceptor.
 * Uses auth storage and dispatches session-expired so auth layer can clear state.
 */
import axios, { AxiosInstance } from "axios";
import { authStorage } from "@/lib/auth/storage";
import { AUTH_SESSION_EXPIRED_EVENT } from "@/lib/auth/constants";

const baseURL =
  typeof window !== "undefined"
    ? process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
    : process.env.NEXT_PUBLIC_API_URL || "http://web:8000";

function createClient(): AxiosInstance {
  const client = axios.create({
    baseURL: baseURL.replace(/\/$/, ""),
    withCredentials: true,
    headers: { "Content-Type": "application/json" },
  });

  client.interceptors.request.use((config) => {
    const token = authStorage.getToken();
    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }
    return config;
  });

  client.interceptors.response.use(
    (response) => response,
    (error) => {
      const status = error?.response?.status;
      const url = error?.config?.url ?? "";
      const isAuthRoute =
        url.includes("/login") || url.includes("/register");
      if (
        typeof window !== "undefined" &&
        (status === 401 || status === 403) &&
        !isAuthRoute
      ) {
        authStorage.clearToken();
        window.dispatchEvent(new CustomEvent(AUTH_SESSION_EXPIRED_EVENT));
        window.location.replace("/login");
      }
      return Promise.reject(error);
    }
  );

  return client;
}

export const apiClient = createClient();

export default apiClient;
