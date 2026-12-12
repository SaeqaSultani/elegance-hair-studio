import { useQuery } from "@tanstack/react-query";
import { getStaff } from "../api/staff.api";

export function useStaff() {
  return useQuery({
    queryKey: ["staff"],
    queryFn: getStaff,
  });
}