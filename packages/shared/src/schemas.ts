import { z } from "zod";

export const membershipRoleSchema = z.enum([
  "student",
  "teacher",
  "university_admin",
]);

export const joinableRoleSchema = z.enum(["student", "teacher"]);

export const universityStatusSchema = z.enum(["pending", "active", "suspended"]);

export const enrollmentModeSchema = z.enum(["approval_required", "instant"]);

export const signUpSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters long.")
    .max(128, "Password is too long."),
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(120, "Full name is too long."),
});

export const signInSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export const resetPasswordSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
});

export const createUniversitySchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "University name must be at least 3 characters.")
    .max(150, "University name is too long."),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug may only contain lowercase letters, numbers, and hyphens."
    )
    .min(2)
    .max(64),
  country: z.string().trim().max(80).default(""),
  state: z.string().trim().max(80).default(""),
  city: z.string().trim().max(80).default(""),
  requireJoinApproval: z.boolean().default(true),
  enrollmentMode: enrollmentModeSchema.default("approval_required"),
});

export const joinUniversitySchema = z.object({
  universityId: z.string().uuid("Invalid university ID."),
  role: joinableRoleSchema,
});

export const inviteMemberSchema = z.object({
  universityId: z.string().uuid("Invalid university ID."),
  email: z.string().email("Please enter a valid email address."),
  role: membershipRoleSchema,
});

export const reviewMembershipSchema = z.object({
  membershipId: z.string().uuid("Invalid membership ID."),
  decision: z.enum(["active", "rejected", "suspended"]),
});

export const updateUniversityStatusSchema = z.object({
  universityId: z.string().uuid("Invalid university ID."),
  status: universityStatusSchema,
});
