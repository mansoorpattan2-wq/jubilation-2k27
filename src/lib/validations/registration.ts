import { z } from "zod";

const phoneRegex = /^[6-9]\d{9}$/;

export const teamMemberSchema = z.object({
  fullName: z.string().trim().min(2, "Member name must be at least 2 characters").max(100),
  email: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, "Enter a valid 10-digit Indian mobile number")
    .optional()
    .or(z.literal("")),
  departmentName: z.string().trim().max(80).optional().or(z.literal("")),
  yearOfStudy: z.string().trim().max(30).optional().or(z.literal("")),
});

export const registrationSchema = z.object({
  eventSlug: z.string().trim().min(1, "Please select an event"),
  teamName: z.string().trim().max(80).optional().or(z.literal("")),
  leadName: z.string().trim().min(2, "Full name is required").max(100),
  leadEmail: z.string().trim().email("Enter a valid email address").max(160),
  leadPhone: z
    .string()
    .trim()
    .transform((v) => v.replace(/\D/g, "").slice(-10))
    .refine((v) => phoneRegex.test(v), "Enter a valid 10-digit Indian mobile number"),
  collegeName: z.string().trim().min(2, "College name is required").max(160),
  departmentName: z.string().trim().min(2, "Department / branch is required").max(100),
  yearOfStudy: z.string().trim().min(1, "Select year of study").max(30),
  consentAccepted: z.literal(true, {
    errorMap: () => ({ message: "You must accept the participation consent to continue" }),
  }),
  members: z.array(teamMemberSchema).max(14).default([]),
});

export type RegistrationFormValues = z.input<typeof registrationSchema>;
export type RegistrationInput = z.infer<typeof registrationSchema>;

export const lookupSchema = z.object({
  referenceCode: z
    .string()
    .trim()
    .min(6, "Enter your registration reference code")
    .max(24),
  email: z.string().trim().email("Enter the registered email address"),
});

export const eventAdminSchema = z.object({
  title: z.string().trim().min(2).max(120),
  subtitle: z.string().trim().max(120).optional().nullable(),
  shortDescription: z.string().trim().min(5).max(500),
  registrationStatus: z.enum(["open", "closed", "coming_soon", "full"]),
  teamSizeMin: z.coerce.number().int().min(1).max(30),
  teamSizeMax: z.coerce.number().int().min(1).max(30),
  teamSizeLabel: z.string().trim().max(120).optional().nullable(),
  teamSizeConfirmed: z.boolean().default(false),
  venue: z.string().trim().max(120).optional().nullable(),
  reportingTime: z.string().trim().max(80).optional().nullable(),
  registrationFee: z.coerce.number().min(0).max(50000).optional().nullable(),
  feeStatus: z.enum(["free", "paid", "pending"]),
  prizeDetails: z.string().trim().max(240).optional().nullable(),
  prizeStatus: z.enum(["confirmed", "pending"]),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
});
