import { useQuery } from "@tanstack/react-query";
import { getMyStaffAppointments } from "../api/appointment.api";

export function useStaffAppointments() {
  return useQuery({
    queryKey: ["appointments", "staff"],
    queryFn: getMyStaffAppointments,
    staleTime: 30 * 1000,
  });
}