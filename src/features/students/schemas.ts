import { z } from "zod";

export const addStudentSchema = z.object({
  admissionNumber: z
    .string()
    .min(1, "Admission number is required")
    .max(50, "Admission number must be at most 50 characters"),
  firstName: z
    .string()
    .min(1, "First name is required")
    .max(100, "First name must be at most 100 characters"),
  lastName: z
    .string()
    .min(1, "Last name is required")
    .max(100, "Last name must be at most 100 characters"),
  dateOfBirth: z.string().optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().max(50).optional(),
  guardianName: z.string().max(100).optional(),
  academicYearId: z.string().min(1, "Academic year is required"),
  classId: z.string().min(1, "Class is required"),
  sectionId: z.string().min(1, "Section is required"),
});

export type AddStudentFormValues = z.infer<typeof addStudentSchema>;
