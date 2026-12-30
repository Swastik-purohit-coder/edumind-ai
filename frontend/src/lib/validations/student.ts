import { z } from "zod";

export const studentProfileUpdateSchema = z.object({
  student_code: z
    .string()
    .max(64, "Student code must be 64 characters or fewer.")
    .optional()
    .or(z.literal("")),
  school: z.enum(["GP", "MS"]).nullable().optional(),
  grade_level: z
    .string()
    .max(32, "Grade level must be 32 characters or fewer.")
    .optional()
    .or(z.literal("")),
  academic_notes: z
    .string()
    .max(2000, "Academic notes must be 2000 characters or fewer.")
    .optional()
    .or(z.literal("")),
});

export type StudentProfileUpdateValues = z.infer<
  typeof studentProfileUpdateSchema
>;
