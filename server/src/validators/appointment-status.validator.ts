
import { z } from "zod";

export const updateAppointmentStatusSchema = z.object({
  status: z.enum([
    "CONFIRMED",
    "COMPLETED",
    "CANCELLED",
    "NO_SHOW",
  ]),
});

export type UpdateAppointmentStatusInput = z.infer<
  typeof updateAppointmentStatusSchema
>;
