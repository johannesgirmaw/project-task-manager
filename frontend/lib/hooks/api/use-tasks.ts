/**
 * React Query hooks for tasks.
 */
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { queryKeys } from "@/lib/core/query-keys";
import * as tasksClient from "@/lib/api/clients/tasks";
import type {
  TaskCreate,
  TaskUpdate,
  TaskListParams,
  TaskListResponse,
} from "@/lib/api/clients/tasks";

export function useTasks(params?: TaskListParams) {
  return useQuery<TaskListResponse>({
    queryKey: queryKeys.api.tasks.list(params ?? {}),
    queryFn: () => tasksClient.list(params),
  });
}

export function useTask(id: string | null) {
  return useQuery({
    queryKey: queryKeys.api.tasks.detail(id ?? ""),
    queryFn: () => tasksClient.get(id!),
    enabled: !!id,
  });
}

export function useCreateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: TaskCreate) => tasksClient.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.api.tasks.all });
    },
  });
}

export function useUpdateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: TaskUpdate }) =>
      tasksClient.update(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: queryKeys.api.tasks.all });
      qc.invalidateQueries({ queryKey: queryKeys.api.tasks.detail(id) });
    },
  });
}

export function useDeleteTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => tasksClient.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.api.tasks.all });
    },
  });
}
