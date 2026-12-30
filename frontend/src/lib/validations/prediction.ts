import { z } from "zod";

const yesNoEnum = z.enum(["yes", "no"]);

export const studentFeaturesSchema = z.object({
  // Section A: Basic Information
  school: z.enum(["GP", "MS"], {
    required_error: "Select a school.",
  }),
  sex: z.enum(["F", "M"], {
    required_error: "Select a gender.",
  }),
  age: z.coerce
    .number({ invalid_type_error: "Enter a valid age." })
    .int("Age must be a whole number.")
    .min(15, "Age must be between 15 and 22.")
    .max(22, "Age must be between 15 and 22."),
  address: z.enum(["U", "R"], {
    required_error: "Select an address type.",
  }),
  famsize: z.enum(["LE3", "GT3"], {
    required_error: "Select a family size.",
  }),
  Pstatus: z.enum(["T", "A"], {
    required_error: "Select parent cohabitation status.",
  }),

  // Section B: Family Background
  Medu: z.coerce
    .number({ invalid_type_error: "Select mother's education." })
    .int()
    .min(0)
    .max(4),
  Fedu: z.coerce
    .number({ invalid_type_error: "Select father's education." })
    .int()
    .min(0)
    .max(4),
  Mjob: z.enum(["teacher", "health", "services", "at_home", "other"], {
    required_error: "Select mother's occupation.",
  }),
  Fjob: z.enum(["teacher", "health", "services", "at_home", "other"], {
    required_error: "Select father's occupation.",
  }),
  guardian: z.enum(["mother", "father", "other"], {
    required_error: "Select primary guardian.",
  }),

  // Section C: Academic Information
  reason: z.enum(["home", "reputation", "course", "other"], {
    required_error: "Select reason for choosing school.",
  }),
  traveltime: z.coerce
    .number({ invalid_type_error: "Select travel time." })
    .int()
    .min(1)
    .max(4),
  studytime: z.coerce
    .number({ invalid_type_error: "Select weekly study time." })
    .int()
    .min(1)
    .max(4),
  failures: z.coerce
    .number({ invalid_type_error: "Select past class failures." })
    .int()
    .min(0, "Minimum is 0.")
    .max(3, "Maximum supported value is 3."),
  schoolsup: yesNoEnum,
  famsup: yesNoEnum,
  paid: yesNoEnum,
  higher: yesNoEnum,

  // Section D: Lifestyle and Activities
  activities: yesNoEnum,
  nursery: yesNoEnum,
  internet: yesNoEnum,
  romantic: yesNoEnum,
  famrel: z.coerce.number().int().min(1).max(5),
  freetime: z.coerce.number().int().min(1).max(5),
  goout: z.coerce.number().int().min(1).max(5),
  Dalc: z.coerce.number().int().min(1).max(5),
  Walc: z.coerce.number().int().min(1).max(5),
  health: z.coerce.number().int().min(1).max(5),
  absences: z.coerce
    .number({ invalid_type_error: "Enter total absences." })
    .int("Absences must be a whole number.")
    .min(0, "Absences cannot be negative."),

  // Section E: Academic Grades
  G1: z.coerce
    .number({ invalid_type_error: "Enter first period grade (G1)." })
    .int("G1 must be a whole number (0–20).")
    .min(0, "G1 must be between 0 and 20.")
    .max(20, "G1 must be between 0 and 20."),
  G2: z.coerce
    .number({ invalid_type_error: "Enter second period grade (G2)." })
    .int("G2 must be a whole number (0–20).")
    .min(0, "G2 must be between 0 and 20.")
    .max(20, "G2 must be between 0 and 20."),
});

export type StudentFeaturesFormValues = z.infer<typeof studentFeaturesSchema>;
