
import { useQuery } from "@tanstack/react-query";
import { getMyAppointments } from "../api/appointment.api";

export function useAppointments() {
  return useQuery({
    queryKey: ["appointments", "my"],
    queryFn: getMyAppointments,
    staleTime: 30 * 1000,
  });
}
