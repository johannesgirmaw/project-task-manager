/**
 * Singleton HTTP client (axios) with baseURL and auth interceptor.
 */
import axios, { AxiosInstance } from "axios";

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
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }
    return config;
  });

  client.interceptors.response.use(
    (response) => response,
    (error) => {
      const status = error?.response?.status;
      if (typeof window !== "undefined" && (status === 401 || status === 403)) {
        localStorage.removeItem("token");
        window.location.replace("/login");
      }
      return Promise.reject(error);
    },
  );

  return client;
}

export const apiClient = createClient();

export default apiClient;
