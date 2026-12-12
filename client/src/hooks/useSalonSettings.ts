import { useQuery } from "@tanstack/react-query";
import { getSalonSettings } from "../api/salon-setting.api";

export function useSalonSettings() {
  return useQuery({
    queryKey: ["salon-settings"],
    queryFn: getSalonSettings,
  });
}