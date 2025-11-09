"use client"

import type React from "react"

import { useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { useRouter } from "next/navigation"
import { ErrorBoundary } from "@/components/error-boundary"
import { logger } from "@/lib/logger"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    logger.info("Login form submitted", { email }, "LoginPage")

    try {
      await login(email, password)
      logger.info("Login successful, user will be redirected", undefined, "LoginPage")
    } catch (err: any) {
      logger.error("Login form error", err, "LoginPage")
    } finally {
      setLoading(false)
    }
  }

  return (
    <ErrorBoundary componentName="LoginPage">
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
        <Card className="w-full max-w-md">
          <div className="p-8">
            <h1 className="text-2xl font-bold mb-2">Sign In</h1>
            <p className="text-slate-600 mb-6">Welcome back to Spark LMS</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Password</label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>

              <Button className="w-full" disabled={loading}>
                {loading ? "Signing in..." : "Sign In"}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600">
              Don't have an account?{" "}
              <button onClick={() => router.push("/signup")} className="text-orange-600 hover:underline font-medium">
                Sign up
              </button>
            </p>
          </div>
        </Card>
      </div>
    </ErrorBoundary>
  )
}
