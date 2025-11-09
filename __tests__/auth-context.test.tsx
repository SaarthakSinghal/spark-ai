"use client"

import { renderHook } from "@testing-library/react"
import { AuthProvider, useAuth } from "@/lib/auth-context"
import type { ReactNode } from "react"
import jest from "jest" // Declare the jest variable

// Mock next/navigation
jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
  usePathname: () => "/",
}))

const wrapper = ({ children }: { children: ReactNode }) => <AuthProvider>{children}</AuthProvider>

describe("useAuth", () => {
  beforeEach(() => {
    jest.clearAllMocks()
    // Mock fetch
    global.fetch = jest.fn()
  })

  it("should provide auth context", () => {
    const { result } = renderHook(() => useAuth(), { wrapper })

    expect(result.current).toBeDefined()
    expect(result.current.isAuthenticated).toBe(false)
    expect(result.current.user).toBeNull()
  })

  it("should have login function", () => {
    const { result } = renderHook(() => useAuth(), { wrapper })

    expect(typeof result.current.login).toBe("function")
    expect(typeof result.current.logout).toBe("function")
    expect(typeof result.current.signup).toBe("function")
  })
})
