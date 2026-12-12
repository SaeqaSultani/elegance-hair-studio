
import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  cancelAppointment,
  rescheduleAppointment,
} from "../api/appointment.api";

// Cancel Appointment
export function useCancelAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelAppointment,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["appointments", "my"],
      });
    },
  });
}

// Reschedule Appointment
export function useRescheduleAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      appointmentId,
      startTime,
    }: {
      appointmentId: string;
      startTime: string;
    }) => rescheduleAppointment(appointmentId, startTime),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["appointments", "my"],
      });

      await queryClient.invalidateQueries({
        queryKey: ["appointments", "available-slots"],
      });
    },
  });
}
