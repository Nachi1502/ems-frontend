import { z } from "zod";

export const createExamSchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
  academicYearId: z.string().min(1, "Academic year is required").uuid(),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
}).refine((d) => new Date(d.startDate) <= new Date(d.endDate), {
  message: "End date must be after start date",
  path: ["endDate"],
});

export const addExamSubjectSchema = z.object({
  subjectId: z.string().min(1, "Subject is required").uuid(),
  sectionId: z.string().min(1, "Section is required").uuid(),
});

export const marksEntrySchema = z.object({
  examSubjectId: z.string().uuid(),
  records: z.array(z.object({
    studentId: z.string().uuid(),
    marks: z.number().min(0),
    maxMarks: z.number().positive(),
  })).refine((r) => r.every((x) => x.marks <= x.maxMarks), {
    message: "Marks cannot exceed max marks",
  }),
});

export type CreateExamFormValues = z.infer<typeof createExamSchema>;
export type AddExamSubjectFormValues = z.infer<typeof addExamSubjectSchema>;
