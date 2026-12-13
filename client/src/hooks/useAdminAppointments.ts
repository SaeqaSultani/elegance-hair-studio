import { useQuery } from "@tanstack/react-query";
import { getAdminAppointments } from "../api/appointment.api";

export function useAdminAppointments() {
  return useQuery({
    queryKey: ["appointments", "admin"],
    queryFn: getAdminAppointments,
    staleTime: 30 * 1000,
  });
}
