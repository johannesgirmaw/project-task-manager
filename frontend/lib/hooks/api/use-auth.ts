/**
 * React Query hooks for auth-related mutations.
 */
import { useMutation } from "@tanstack/react-query";
import * as authClient from "@/lib/api/clients/auth";

export function useChangePassword() {
  return useMutation({
    mutationFn: (payload: authClient.PasswordChangePayload) =>
      authClient.changePassword(payload),
  });
}

