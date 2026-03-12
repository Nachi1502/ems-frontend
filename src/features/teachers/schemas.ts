import { z } from "zod";

export const createTeacherSchema = z.object({
  userId: z.string().min(1, "User ID is required").uuid("Invalid user ID format"),
  employeeId: z.string().max(50).optional(),
  phone: z.string().max(50).optional(),
});

export const assignSectionSchema = z.object({
  teacherId: z.string().min(1, "Teacher is required").uuid(),
  sectionId: z.string().min(1, "Section is required").uuid(),
  subjectId: z.string().min(1, "Subject is required").uuid(),
});

export type CreateTeacherFormValues = z.infer<typeof createTeacherSchema>;
export type AssignSectionFormValues = z.infer<typeof assignSectionSchema>;
