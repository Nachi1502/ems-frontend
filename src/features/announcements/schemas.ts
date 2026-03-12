import { z } from "zod";

const audienceEnum = z.enum(["SCHOOL", "CLASS", "SECTION", "STAFF"]);

export const createAnnouncementSchema = z.object({
  title: z.string().min(1, "Title is required").max(300),
  message: z.string().min(1, "Message is required"),
  audienceType: audienceEnum,
  classId: z.string().optional(),
  sectionId: z.string().optional(),
});

export type CreateAnnouncementFormValues = z.infer<typeof createAnnouncementSchema>;
