
import { z } from "zod";

export const createWorkingHourSchema = z
  .object({
    dayOfWeek: z.number().int().min(0).max(6),

    startMinute: z.number().int().min(0).max(1439),

    endMinute: z.number().int().min(1).max(1440),

    breakStartMinute: z.number().int().min(0).max(1439).nullable().optional(),

    breakEndMinute: z.number().int().min(1).max(1440).nullable().optional(),

    isAvailable: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.startMinute >= data.endMinute) {
      ctx.addIssue({
        code: "custom",
        message: "End time must be after start time",
        path: ["endMinute"],
      });
    }

    const breakStart = data.breakStartMinute;
    const breakEnd = data.breakEndMinute;

    // Both break times must be provided together
    if (
      (breakStart == null && breakEnd != null) ||
      (breakStart != null && breakEnd == null)
    ) {
      ctx.addIssue({
        code: "custom",
        message: "Both break start and break end must be provided",
        path: ["breakStartMinute"],
      });
    }

    // Break must be within working hours
    if (breakStart != null && breakEnd != null) {
      if (breakStart >= breakEnd) {
        ctx.addIssue({
          code: "custom",
          message: "Break end must be after break start",
          path: ["breakEndMinute"],
        });
      }

      if (
        breakStart < data.startMinute ||
        breakEnd > data.endMinute
      ) {
        ctx.addIssue({
          code: "custom",
          message: "Break time must be within working hours",
          path: ["breakStartMinute"],
        });
      }
    }
  });


export const workingHourIdSchema = z.object({
  id: z.string().min(1, "Working hour ID is required"),
});

export const staffIdSchema = z.object({
  staffId: z.string().min(1, "Staff ID is required"),
});

export type CreateWorkingHourInput = z.infer<
  typeof createWorkingHourSchema
>;

