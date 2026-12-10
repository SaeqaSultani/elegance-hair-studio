
import { z } from "zod";

export const availableSlotsSchema = z.object({
  serviceId: z.string().min(1, "Service ID is required"),

  date: z.string().date({
    message: "Date must be in YYYY-MM-DD format",
  }),

  staffId: z.string().min(1, "Staff ID is required").optional(),
});

export type AvailableSlotsInput = z.infer<
  typeof availableSlotsSchema
>;




export const createAppointmentSchema = z.object({
  serviceId: z.string().min(1, "Service ID is required"),

  staffId: z.string().min(1, "Staff ID is required"),

  startTime: z.string().datetime({
    message: "Invalid appointment start time",
  }),

  customerNotes: z.string().max(500).optional(),
});

export type CreateAppointmentInput = z.infer<
  typeof createAppointmentSchema
>;