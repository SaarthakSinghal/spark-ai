import { prisma } from "../lib/prisma";
import { PrismaClient, type User, type UserRole } from "@prisma/client"
import { hashPassword, verifyPassword } from "./hash.js"
import { generateMFASecret, verifyMFAToken } from "./mfa.js"
import type { SignupInput, LoginInput } from "./schemas.js"

export const authService = {
  async signup(input: SignupInput): Promise<User> {
    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ email: input.email }, { username: input.username }],
      },
    })

    if (existing) {
      throw new Error("Email or username already exists")
    }

    const passwordHash = await hashPassword(input.password)

    return prisma.user.create({
      data: {
        email: input.email,
        username: input.username,
        passwordHash,
        fullName: input.fullName,
        role: input.role as UserRole,
      },
    })
  },

  async login(input: LoginInput): Promise<User | null> {
    const user = await prisma.user.findUnique({
      where: { email: input.email },
    })

    if (!user) return null

    const isValid = await verifyPassword(input.password, user.passwordHash)
    return isValid ? user : null
  },

  async generateMFA(userId: string) {
    const mfaData = await generateMFASecret(userId)
    await prisma.user.update({
      where: { id: userId },
      data: { mfaSecret: mfaData.secret },
    })
    return mfaData
  },

  async enableMFA(userId: string, token: string): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    })

    if (!user?.mfaSecret) return false

    const isValid = verifyMFAToken(user.mfaSecret, token)
    if (isValid) {
      await prisma.user.update({
        where: { id: userId },
        data: { mfaEnabled: true },
      })
    }
    return isValid
  },

  async verifyMFA(userId: string, token: string): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    })

    if (!user?.mfaEnabled || !user?.mfaSecret) return false

    return verifyMFAToken(user.mfaSecret, token)
  },

  async updateUsername(userId: string, newUsername: string): Promise<User> {
    const existingUser = await prisma.user.findFirst({
      where: {
        username: newUsername,
        NOT: { id: userId },
      },
    })

    if (existingUser) {
      throw new Error("Username is already taken")
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: { username: newUsername },
    })

    return user
  },
}
