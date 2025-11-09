import { z } from "zod"

export const signupSchema = z.object({
  email: z.string().email(),
  username: z.string().min(3).max(20),
  password: z.string().min(8),
  fullName: z.string().min(2),
  role: z.enum(["ADMIN", "COORDINATOR", "TEACHER", "STUDENT"]),
})

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
})

export const mfaVerifySchema = z.object({
  token: z.string().length(6),
})

export type SignupInput = z.infer<typeof signupSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type MFAVerifyInput = z.infer<typeof mfaVerifySchema>
