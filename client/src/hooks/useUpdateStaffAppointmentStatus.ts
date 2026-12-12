import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { updateStaffAppointmentStatus } from "../api/appointment.api";

export function useUpdateStaffAppointmentStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      appointmentId,
      status,
    }: {
      appointmentId: string;
      status: "COMPLETED" | "NO_SHOW";
    }) => updateStaffAppointmentStatus(appointmentId, status),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["appointments", "staff"],
      });
    },
  });
}