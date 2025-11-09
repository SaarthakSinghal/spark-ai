import { z } from "zod";

// Helper to normalize role values (case-insensitive)
const normalizeRole = (
  val: string
): "ADMIN" | "COORDINATOR" | "TEACHER" | "STUDENT" => {
  const upper = val.toUpperCase().trim();

  // Direct match
  if (upper === "ADMIN" || upper === "ADMINISTRATOR") return "ADMIN";
  if (upper === "COORDINATOR" || upper === "COORDINATORS") return "COORDINATOR";
  if (upper === "TEACHER" || upper === "TEACHERS") return "TEACHER";
  if (upper === "STUDENT" || upper === "STUDENTS") return "STUDENT";

  // Default to STUDENT if unrecognized
  return "STUDENT";
};

// Role schema that accepts case-insensitive values
const roleSchema = z
  .string()
  .transform(normalizeRole)
  .pipe(z.enum(["ADMIN", "COORDINATOR", "TEACHER", "STUDENT"]));

export const signupSchema = z
  .object({
    email: z.string().email(),
    username: z.string().min(3).max(20),
    password: z.string().min(8),
    fullName: z.string().min(2),
    // Accept lowercase "role"
    role: roleSchema.optional(),
    // Also accept uppercase "Role" for compatibility
    Role: roleSchema.optional(),
  })
  .refine((data) => data.role || data.Role, {
    message: "Either 'role' or 'Role' field is required",
    path: ["role"],
  })
  .transform((data) => {
    // Use whichever field is provided (already normalized by roleSchema)
    const roleValue = data.Role || data.role || "STUDENT";
    return {
      email: data.email,
      username: data.username,
      password: data.password,
      fullName: data.fullName,
      role: roleValue,
    };
  });

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const mfaVerifySchema = z.object({
  token: z.string().length(6),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type MFAVerifyInput = z.infer<typeof mfaVerifySchema>;
