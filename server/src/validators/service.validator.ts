
import { z } from "zod";

export const createServiceSchema = z.object({
  name: z.string().min(2, "Service name must contain at least 2 characters"),
  description: z.string().optional(),
  price: z.number().positive("Price must be greater than zero"),
  durationMinutes: z.number().int().positive(
    "Duration must be a positive number"
  ),
  imageUrl: z.string().url("Invalid image URL").optional(),
});


export const updateServiceSchema = createServiceSchema
  .partial()
  .extend({
    isActive: z.boolean().optional(),
  });
  
export type CreateServiceInput = z.infer<typeof createServiceSchema>;
export type UpdateServiceInput = z.infer<typeof updateServiceSchema>;
