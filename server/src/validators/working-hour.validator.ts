
import { z } from "zod";

export const createWorkingHourSchema = z
  .object({
    dayOfWeek: z.number().int().min(0).max(6),

    startMinute: z.number().int().min(0).max(1439),

    endMinute: z.number().int().min(1).max(1440),

    breakStartMinute: z.number().int().min(0).max(1439),

    breakEndMinute: z.number().int().min(1).max(1440),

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

    if (data.breakStartMinute >= data.breakEndMinute) {
      ctx.addIssue({
        code: "custom",
        message: "Break end must be after break start",
        path: ["breakEndMinute"],
      });
    }

    if (
      data.breakStartMinute < data.startMinute ||
      data.breakEndMinute > data.endMinute
    ) {
      ctx.addIssue({
        code: "custom",
        message: "Break time must be within working hours",
        path: ["breakStartMinute"],
      });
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
