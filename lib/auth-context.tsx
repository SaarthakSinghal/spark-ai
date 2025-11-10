"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { logger } from "./logger"
import { apiGet, apiPost, getCsrfToken, clearCsrfToken } from "./api"
import { useToast } from "@/components/toast"
import * as toastModule from "@/components/toast"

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

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3002"

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [mfaRequired, setMfaRequired] = useState(false)
  const router = useRouter()
  const { addToast } = useToast()

  // Check if user is already authenticated
  useEffect(() => {
    const checkAuth = async () => {
      logger.info("Checking authentication status", undefined, "AuthProvider")

      try {
        const response = await apiGet(`${API_URL}/auth/me`, {
          componentName: "AuthProvider-checkAuth",
        })

        if (response.success && response.data) {
          logger.info("User is authenticated", response.data, "AuthProvider")
          setUser(response.data)
          // Fetch CSRF token after authentication
          await getCsrfToken()
          addToast(toastModule.createToast.success("Authenticated", "Welcome back!"))
        } else {
          logger.info("User is not authenticated", response.error, "AuthProvider")
          setUser(null)
        }
      } catch (err: any) {
        logger.error("Auth check failed", err, "AuthProvider")
        addToast(toastModule.createToast.error("Authentication Error", err.message || "Failed to check authentication status"))
        setUser(null)
      } finally {
        setIsLoading(false)
        logger.debug("Auth check completed", undefined, "AuthProvider")
      }
    }

    checkAuth()
  }, [])

  const login = async (email: string, password: string) => {
    logger.info("Attempting login", { email }, "AuthProvider-login")
    addToast(toastModule.createToast.info("Signing In", "Please wait..."))

    try {
      const response = await apiPost(`${API_URL}/auth/login`, { email, password }, {
        componentName: "AuthProvider-login",
      })

      if (!response.success) {
        const errorMsg = response.error || "Login failed"
        logger.error("Login failed", errorMsg, "AuthProvider-login")
        addToast(toastModule.createToast.error("Login Failed", errorMsg))
        throw new Error(errorMsg)
      }

      const data = response.data
      logger.info("Login successful", data, "AuthProvider-login")

      if (data.mfaRequired) {
        logger.info("MFA required for user", data.userId, "AuthProvider-login")
        setMfaRequired(true)
        addToast(toastModule.createToast.info("MFA Required", "Please enter your authentication code"))
        return
      }

      setUser(data.user)
      // Fetch CSRF token after successful login
      await getCsrfToken()
      addToast(toastModule.createToast.success("Login Successful", `Welcome back!`))
      logger.info("Redirecting to dashboard", undefined, "AuthProvider-login")
      router.push("/dashboard")
    } catch (err: any) {
      logger.error("Login error", err, "AuthProvider-login")
      addToast(toastModule.createToast.error("Login Error", err.message || "An unexpected error occurred"))
      throw err
    }
  }

  const signup = async (email: string, username: string, password: string, fullName: string, role: string) => {
    logger.info("Attempting signup", { email, username, role }, "AuthProvider-signup")
    addToast(toastModule.createToast.info("Creating Account", "Please wait..."))

    try {
      console.log("going to post the data");
      const response = await apiPost(`${API_URL}/auth/signup`, { email, username, password, fullName, role }, {
        componentName: "AuthProvider-signup",
      })

      console.log("got the response");
      if (!response.success) {
        const errorMsg = response.error || "Signup failed"
        logger.error("Signup failed", errorMsg, "AuthProvider-signup")
        addToast(toastModule.createToast.error("Signup Failed", errorMsg))
        throw new Error(errorMsg)
      }

      const data = response.data
      logger.info("Signup successful", data, "AuthProvider-signup")

      if (data.mfaRequired) {
        logger.info("MFA required after signup", data.userId, "AuthProvider-signup")
        setMfaRequired(true)
        addToast(toastModule.createToast.info("MFA Setup Required", "Please set up two-factor authentication"))
        return
      }

      setUser(data.user)
      // Fetch CSRF token after successful signup
      await getCsrfToken()
      addToast(toastModule.createToast.success("Account Created", "Welcome to Spark LMS!"))
      router.push("/dashboard")
    } catch (err: any) {
      logger.error("Signup error", err, "AuthProvider-signup")
      addToast(toastModule.createToast.error("Signup Error", err.message || "An unexpected error occurred"))
      throw err
    }
  }

  const verifyMFA = async (token: string) => {
    logger.info("Verifying MFA token", undefined, "AuthProvider-verifyMFA")
    addToast(toastModule.createToast.info("Verifying", "Checking your authentication code..."))

    try {
      const response = await apiPost(`${API_URL}/auth/mfa/verify`, { token }, {
        componentName: "AuthProvider-verifyMFA",
      })

      if (!response.success) {
        const errorMsg = response.error || "MFA verification failed"
        logger.error("MFA verification failed", errorMsg, "AuthProvider-verifyMFA")
        addToast(toastModule.createToast.error("Verification Failed", errorMsg))
        throw new Error(errorMsg)
      }

      setMfaRequired(false)
      logger.info("MFA verified successfully", response.data, "AuthProvider-verifyMFA")

      // Re-fetch user after MFA verification
      const userResponse = await apiGet(`${API_URL}/auth/me`, {
        componentName: "AuthProvider-verifyMFA",
      })

      if (userResponse.success && userResponse.data) {
        setUser(userResponse.data)
        // Fetch CSRF token after MFA verification
        await getCsrfToken()
        addToast(toastModule.createToast.success("Verification Successful", "Welcome!"))
        logger.info("User fetched after MFA", userResponse.data, "AuthProvider-verifyMFA")
        router.push("/dashboard")
      } else {
        logger.error("Failed to fetch user after MFA", userResponse.error, "AuthProvider-verifyMFA")
        addToast(toastModule.createToast.error("Error", "Failed to complete authentication"))
      }
    } catch (err: any) {
      logger.error("MFA verification error", err, "AuthProvider-verifyMFA")
      addToast(toastModule.createToast.error("Verification Error", err.message || "An unexpected error occurred"))
      throw err
    }
  }

  const setupMFA = async () => {
    logger.info("Setting up MFA", undefined, "AuthProvider-setupMFA")

    try {
      const response = await apiPost(`${API_URL}/auth/mfa/setup`, {}, {
        componentName: "AuthProvider-setupMFA",
      })

      if (!response.success) {
        const errorMsg = response.error || "MFA setup failed"
        logger.error("MFA setup failed", errorMsg, "AuthProvider-setupMFA")
        addToast(toastModule.createToast.error("Setup Failed", errorMsg))
        throw new Error(errorMsg)
      }

      const data = response.data
      logger.info("MFA setup successful", { hasQrCode: !!data.qrCode }, "AuthProvider-setupMFA")
      addToast(toastModule.createToast.success("MFA Setup", "Scan the QR code with your authenticator app"))
      return data
    } catch (err: any) {
      logger.error("MFA setup error", err, "AuthProvider-setupMFA")
      addToast(toastModule.createToast.error("Setup Error", err.message || "An unexpected error occurred"))
      throw err
    }
  }

  const enableMFA = async (token: string) => {
    logger.info("Enabling MFA", undefined, "AuthProvider-enableMFA")

    try {
      const response = await apiPost(`${API_URL}/auth/mfa/enable`, { token }, {
        componentName: "AuthProvider-enableMFA",
      })

      if (!response.success) {
        const errorMsg = response.error || "MFA enable failed"
        logger.error("MFA enable failed", errorMsg, "AuthProvider-enableMFA")
        addToast(toastModule.createToast.error("Enable Failed", errorMsg))
        throw new Error(errorMsg)
      }

      logger.info("MFA enabled successfully", response.data, "AuthProvider-enableMFA")
      addToast(toastModule.createToast.success("MFA Enabled", "Two-factor authentication is now active"))
    } catch (err: any) {
      logger.error("MFA enable error", err, "AuthProvider-enableMFA")
      addToast(toastModule.createToast.error("Enable Error", err.message || "An unexpected error occurred"))
      throw err
    }
  }

  const logout = async () => {
    logger.info("Logging out", undefined, "AuthProvider-logout")

    try {
      const response = await apiPost(`${API_URL}/auth/logout`, {}, {
        componentName: "AuthProvider-logout",
      })

      if (!response.success) {
        logger.warn("Logout request failed, but continuing", response.error, "AuthProvider-logout")
      } else {
        logger.info("Logout successful", response.data, "AuthProvider-logout")
      }

      setUser(null)
      setMfaRequired(false)
      // Clear CSRF token on logout
      clearCsrfToken()
      addToast(toastModule.createToast.success("Logged Out", "See you soon!"))
      router.push("/")
    } catch (err: any) {
      logger.error("Logout error", err, "AuthProvider-logout")
      // Still clear user data even if API call fails
      setUser(null)
      setMfaRequired(false)
      clearCsrfToken()
      addToast(toastModule.createToast.warning("Logged Out", "You have been signed out"))
      router.push("/")
    }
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
