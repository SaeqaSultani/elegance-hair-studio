import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createAdminStaff,
  updateAdminStaff,
} from "../api/staff.api";
import type {
  CreateAdminStaffPayload,
  UpdateAdminStaffPayload,
} from "../types/staff";

type SaveStaffVariables =
  | { kind: "create"; payload: CreateAdminStaffPayload }
  | {
      kind: "update";
      staffId: string;
      payload: UpdateAdminStaffPayload;
    };

export function useSaveAdminStaff() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (variables: SaveStaffVariables) =>
      variables.kind === "create"
        ? createAdminStaff(variables.payload)
        : updateAdminStaff(variables.staffId, variables.payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin", "staff"] }),
        queryClient.invalidateQueries({ queryKey: ["staff"] }),
        queryClient.invalidateQueries({
          queryKey: ["admin", "dashboard", "stats"],
        }),
      ]);
    },
  });
}
