
import { useQuery } from "@tanstack/react-query";
import { getMyStaffProfile } from "../api/staff.api";

export function useMyStaffProfile() {
  return useQuery({
    queryKey: ["staff", "my-profile"],
    queryFn: getMyStaffProfile,
    staleTime: 30 * 1000,
  });
}
