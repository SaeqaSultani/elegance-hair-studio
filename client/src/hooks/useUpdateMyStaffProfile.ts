
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  updateMyStaffProfile,
  type UpdateMyStaffProfilePayload,
} from "../api/staff.api";

export function useUpdateMyStaffProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateMyStaffProfilePayload) =>
      updateMyStaffProfile(payload),

    onSuccess: async (updatedProfile) => {
      queryClient.setQueryData(
        ["staff", "my-profile"],
        updatedProfile
      );

      await queryClient.invalidateQueries({
        queryKey: ["staff"],
      });
    },
  });
}
