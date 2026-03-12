import { z } from "zod";

export const createSubjectSchema = z.object({
  name: z.string().min(1, "Name is required").max(200, "Name must be at most 200 characters"),
  code: z.string().max(50).optional(),
});

export type CreateSubjectFormValues = z.infer<typeof createSubjectSchema>;
