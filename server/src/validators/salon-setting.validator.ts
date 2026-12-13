
import { z } from "zod";

function isValidTimeZone(timeZone: string) {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
    return true;
  } catch {
    return false;
  }
}

export const updateSalonSettingSchema = z.object({
  salonName: z.string().trim().min(2).max(100).optional(),

  email: z.string().trim().email().nullable().optional(),

  phone: z.string().trim().max(30).nullable().optional(),

  address: z.string().trim().max(300).nullable().optional(),

  timezone: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .refine(isValidTimeZone, "Invalid timezone")
    .optional(),

  currency: z
    .string()
    .trim()
    .length(3)
    .toUpperCase()
    .regex(/^[A-Z]{3}$/, "Currency must be a 3-letter code")
    .optional(),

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
