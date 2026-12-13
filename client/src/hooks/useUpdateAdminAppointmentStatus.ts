import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { updateAdminAppointmentStatus } from "../api/appointment.api";
import type { AdminAppointmentStatus } from "../types/appointment";

export function useUpdateAdminAppointmentStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      appointmentId,
      status,
    }: {
      appointmentId: string;
      status: AdminAppointmentStatus;
    }) => updateAdminAppointmentStatus(appointmentId, status),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["appointments", "admin"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["admin", "dashboard", "stats"],
        }),
      ]);
    },
  });
}
