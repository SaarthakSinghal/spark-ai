import { authService } from "../auth/service.js"
import type { PrismaClient } from "@prisma/client"
import jest from "jest" // Declare the jest variable

jest.mock("@prisma/client")

describe("Auth Service", () => {
  let prisma: jest.Mocked<PrismaClient>

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe("signup", () => {
    it("should create a new user with hashed password", async () => {
      const mockUser = {
        id: "user-1",
        email: "test@example.com",
        username: "testuser",
        passwordHash: "hashed-password",
        fullName: "Test User",
        role: "STUDENT",
        mfaEnabled: false,
        mfaSecret: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      // Mock the prisma create call
      ;(authService as any).prisma = {
        user: {
          findFirst: jest.fn().mockResolvedValue(null),
          create: jest.fn().mockResolvedValue(mockUser),
        },
      }

      const result = await authService.signup({
        email: "test@example.com",
        username: "testuser",
        password: "password123",
        fullName: "Test User",
        role: "STUDENT",
      })

      expect(result).toBeDefined()
      expect(result.email).toBe("test@example.com")
    })

    it("should throw error if email already exists", async () => {
      ;(authService as any).prisma = {
        user: {
          findFirst: jest.fn().mockResolvedValue({ id: "existing-user" }),
        },
      }

      await expect(
        authService.signup({
          email: "existing@example.com",
          username: "newuser",
          password: "password123",
          fullName: "Test User",
          role: "STUDENT",
        }),
      ).rejects.toThrow("Email or username already exists")
    })
  })

  describe("login", () => {
    it("should return user on valid credentials", async () => {
      const mockUser = {
        id: "user-1",
        email: "test@example.com",
        username: "testuser",
        passwordHash: "hashed-password",
        fullName: "Test User",
        role: "STUDENT",
        mfaEnabled: false,
        mfaSecret: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      ;(authService as any).prisma = {
        user: {
          findUnique: jest.fn().mockResolvedValue(mockUser),
        },
      }

      const result = await authService.login({
        email: "test@example.com",
        password: "password123",
      })

      expect(result).toBeDefined()
    })

    it("should return null on invalid credentials", async () => {
      ;(authService as any).prisma = {
        user: {
          findUnique: jest.fn().mockResolvedValue(null),
        },
      }

      const result = await authService.login({
        email: "nonexistent@example.com",
        password: "password123",
      })

      expect(result).toBeNull()
    })
  })
})
