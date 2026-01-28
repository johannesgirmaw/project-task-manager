/**
 * Tasks API client.
 */
import { apiClient } from "@/lib/api/core/client";

const BASE = "/api/v1/tasks";

export type TaskStatus = "pending" | "in_progress" | "completed";

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface TaskCreate {
  title: string;
  description?: string;
  status?: TaskStatus;
  due_date?: string | null;
}

export interface TaskUpdate extends Partial<TaskCreate> {}

export interface TaskListParams {
  page?: number;
  search?: string;
  status?: TaskStatus | "all";
  dueDateFrom?: string;
  dueDateTo?: string;
}

export interface TaskListResponse {
  results: Task[];
  count: number;
  next: string | null;
  previous: string | null;
  page: number;
  page_size: number;
}

type RawPaginatedResponse = {
  results: Task[];
  count?: number;
  next?: string | null;
  previous?: string | null;
};

export async function list(params?: TaskListParams): Promise<TaskListResponse> {
  const query = {
    page: params?.page ?? 1,
    search: params?.search?.trim() || undefined,
    status: params?.status && params.status !== "all" ? params.status : undefined,
    due_date_from: params?.dueDateFrom || undefined,
    due_date_to: params?.dueDateTo || undefined,
  };

  const { data } = await apiClient.get<Task[] | RawPaginatedResponse>(BASE, {
    params: query,
  });

  // Backwards-compatibility if the backend ever returns a bare list.
  if (Array.isArray(data)) {
    return {
      results: data,
      count: data.length,
      next: null,
      previous: null,
      page: query.page ?? 1,
      page_size: data.length,
    };
  }

  const payload = data as RawPaginatedResponse;
  const pageSize = payload.results.length || 10;

  return {
    results: payload.results,
    count: payload.count ?? payload.results.length,
    next: payload.next ?? null,
    previous: payload.previous ?? null,
    page: query.page ?? 1,
    page_size: pageSize,
  };
}

export async function get(id: string): Promise<Task> {
  const { data } = await apiClient.get<Task>(`${BASE}/${id}/`);
  return data;
}

export async function create(payload: TaskCreate): Promise<Task> {
  const { data } = await apiClient.post<Task>(`${BASE}/`, payload);
  return data;
}

export async function update(id: string, payload: TaskUpdate): Promise<Task> {
  const { data } = await apiClient.patch<Task>(`${BASE}/${id}/`, payload);
  return data;
}

export async function remove(id: string): Promise<void> {
  await apiClient.delete(`${BASE}/${id}/`);
}
