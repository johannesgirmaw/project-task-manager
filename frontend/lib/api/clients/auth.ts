/**
 * Auth API client.
 */
import { apiClient } from "@/lib/api/core/client";

const BASE = "/api/v1/auth";

export interface User {
  id: number;
  username: string;
  email: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface RegisterPayload {
  username: string;
  email?: string;
  password: string;
}

export interface PasswordChangePayload {
  old_password: string;
  new_password: string;
}

export async function login(
  username: string,
  password: string
): Promise<LoginResponse> {
  const { data } = await apiClient.post<LoginResponse>(`${BASE}/login/`, {
    username,
    password,
  });
  return data;
}

export async function register(
  payload: RegisterPayload
): Promise<LoginResponse> {
  const { data } = await apiClient.post<LoginResponse>(`${BASE}/register/`, payload);
  return data;
}

export async function me(): Promise<User> {
  const { data } = await apiClient.get<User>(`${BASE}/me/`);
  return data;
}

export async function logout(): Promise<void> {
  await apiClient.post(`${BASE}/logout/`);
}

export async function changePassword(
  payload: PasswordChangePayload
): Promise<void> {
  await apiClient.post(`${BASE}/change_password/`, payload);
}
