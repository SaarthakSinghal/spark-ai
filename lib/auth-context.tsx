"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"

export interface User {
  userId: string
  email: string
  role: "ADMIN" | "COORDINATOR" | "TEACHER" | "STUDENT"
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  signup: (email: string, username: string, password: string, fullName: string, role: string) => Promise<void>
  logout: () => Promise<void>
  verifyMFA: (token: string) => Promise<void>
  setupMFA: () => Promise<{ secret: string; qrCode: string }>
  enableMFA: (token: string) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [mfaRequired, setMfaRequired] = useState(false)
  const router = useRouter()

  // Check if user is already authenticated
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          credentials: "include",
        })

        if (response.ok) {
          const data = await response.json()
          setUser(data)
        }
      } catch (err) {
        console.error("Auth check failed:", err)
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [])

  const login = async (email: string, password: string) => {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
      credentials: "include",
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || "Login failed")
    }

    const data = await response.json()

    if (data.mfaRequired) {
      setMfaRequired(true)
      return
    }

    setUser(data.user)
    router.push("/dashboard")
  }

  const signup = async (email: string, username: string, password: string, fullName: string, role: string) => {
    const response = await fetch(`${API_URL}/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, username, password, fullName, role }),
      credentials: "include",
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || "Signup failed")
    }

    const data = await response.json()

    if (data.mfaRequired) {
      setMfaRequired(true)
      return
    }

    setUser(data.user)
    router.push("/dashboard")
  }

  const verifyMFA = async (token: string) => {
    const response = await fetch(`${API_URL}/auth/mfa/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
      credentials: "include",
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || "MFA verification failed")
    }

    setMfaRequired(false)
    // Re-fetch user after MFA verification
    const userResponse = await fetch(`${API_URL}/auth/me`, {
      credentials: "include",
    })

    if (userResponse.ok) {
      const userData = await userResponse.json()
      setUser(userData)
      router.push("/dashboard")
    }
  }

  const setupMFA = async () => {
    const response = await fetch(`${API_URL}/auth/mfa/setup`, {
      method: "POST",
      credentials: "include",
    })

    if (!response.ok) {
      throw new Error("MFA setup failed")
    }

    return response.json()
  }

  const enableMFA = async (token: string) => {
    const response = await fetch(`${API_URL}/auth/mfa/enable`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
      credentials: "include",
    })

    if (!response.ok) {
      throw new Error("MFA enable failed")
    }
  }

  const logout = async () => {
    await fetch(`${API_URL}/auth/logout`, {
      method: "POST",
      credentials: "include",
    })

    setUser(null)
    setMfaRequired(false)
    router.push("/")
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        signup,
        logout,
        verifyMFA,
        setupMFA,
        enableMFA,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within AuthProvider")
  }
  return context
}
