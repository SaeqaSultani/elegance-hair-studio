
import { z } from "zod";

// Validate customer ID
export const customerIdSchema = z.object({
  id: z.string().min(1, "Customer ID is required"),
});
