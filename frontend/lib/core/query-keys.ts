/**
 * Central query key helpers for API cache invalidation.
 */
export const queryKeys = {
  api: {
    tasks: {
      all: ["api", "tasks"] as const,
      list: (params: unknown) => ["api", "tasks", "list", params ?? {}] as const,
      detail: (id: string) => ["api", "tasks", id] as const,
    },
  },
};
