
import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { createAppointment } from "../api/appointment.api";

import type {
  CreateAppointmentPayload,
} from "../types/appointment";

export function useCreateAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateAppointmentPayload) =>
      createAppointment(payload),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["appointments", "my"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["appointments", "available-slots"],
        }),
      ]);
    },
  });
}
