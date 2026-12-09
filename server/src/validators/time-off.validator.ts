
import { z } from "zod";

export const createTimeOffSchema = z
  .object({
    startDateTime: z.string().datetime({
      message: "Invalid start date and time",
    }),

    endDateTime: z.string().datetime({
      message: "Invalid end date and time",
    }),

    reason: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    const start = new Date(data.startDateTime);
    const end = new Date(data.endDateTime);

    if (end <= start) {
      ctx.addIssue({
        code: "custom",
        message: "End date and time must be after start date and time",
        path: ["endDateTime"],
      });
    }
  });

export const timeOffIdSchema = z.object({
  id: z.string().min(1, "Time off ID is required"),
});

export const staffIdSchema = z.object({
  staffId: z.string().min(1, "Staff ID is required"),
});

export type CreateTimeOffInput = z.infer<
  typeof createTimeOffSchema
>;
