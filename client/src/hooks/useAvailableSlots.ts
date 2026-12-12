import { useQuery } from "@tanstack/react-query";
import { getAvailableSlots } from "../api/appointment.api";

export function useAvailableSlots(
  serviceId: string,
  date: string,
  staffId?: string
) {
  return useQuery({
    queryKey: [
      "appointments",
      "available-slots",
      serviceId,
      date,
      staffId,
    ],

    queryFn: () =>
      getAvailableSlots({
        serviceId,
        date,
        staffId,
      }),

    enabled: Boolean(serviceId && date),

    staleTime: 15 * 1000,
  });
}