
import { z } from "zod";

export const updateSalonSettingSchema = z.object({
  salonName: z.string().trim().min(2).max(100).optional(),

  email: z.string().trim().email().nullable().optional(),

  phone: z.string().trim().max(30).nullable().optional(),

  address: z.string().trim().max(300).nullable().optional(),

  timezone: z.string().trim().min(1).max(100).optional(),

  currency: z.string().trim().length(3).toUpperCase().optional(),

  cancellationPolicy: z.string().trim().max(2000).nullable().optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "At least one setting must be provided",
  }
);

export type UpdateSalonSettingInput = z.infer<
  typeof updateSalonSettingSchema
>;
