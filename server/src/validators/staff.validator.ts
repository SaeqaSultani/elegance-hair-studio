
import { z } from "zod";

const serviceIdsSchema = z
  .array(z.string().min(1))
  .min(1, "At least one service is required")
  .refine(
    (ids) => new Set(ids).size === ids.length,
    "Duplicate service IDs are not allowed"
  );

export const createStaffSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  phone: z.string().optional(),
  bio: z.string().optional(),
  profileImage: z.string().url().optional(),
  serviceIds: serviceIdsSchema,
});




export const updateStaffSchema = z.object({
  fullName: z.string().min(2).optional(),
  phone: z.string().optional(),
  bio: z.string().optional(),
  profileImage: z.string().url().optional(),
  isActive: z.boolean().optional(),
  serviceIds: serviceIdsSchema.optional(),
});


export const assignServicesSchema = z.object({
  serviceIds: serviceIdsSchema,
});

export type CreateStaffInput = z.infer<typeof createStaffSchema>;
export type UpdateStaffInput = z.infer<typeof updateStaffSchema>;
export type AssignServicesInput = z.infer<typeof assignServicesSchema>;

export const updateMyStaffProfileSchema = z.object({
  fullName: z.string().min(2).optional(),
  phone: z.string().nullable().optional(),
  bio: z.string().max(500).nullable().optional(),
});

export type UpdateMyStaffProfileInput = z.infer<
  typeof updateMyStaffProfileSchema
>;