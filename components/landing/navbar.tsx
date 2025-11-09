"use client"

import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { Menu, X } from "lucide-react"
import { useState } from "react"

export function Navbar() {
  const { isAuthenticated } = useAuth()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => router.push("/")}>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-600 to-red-600 flex items-center justify-center">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            <span className="font-bold text-xl text-slate-900">Spark</span>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-slate-600 hover:text-slate-900 transition">
              Features
            </a>
            <a href="#pricing" className="text-slate-600 hover:text-slate-900 transition">
              Pricing
            </a>
            <a href="#docs" className="text-slate-600 hover:text-slate-900 transition">
              Docs
            </a>
          </div>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center gap-4">
            {!isAuthenticated ? (
              <>
                <Button variant="ghost" onClick={() => router.push("/login")}>
                  Sign In
                </Button>
                <Button className="bg-orange-600 hover:bg-orange-700" onClick={() => router.push("/signup")}>
                  Get Started
                </Button>
              </>
            ) : (
              <Button onClick={() => router.push("/dashboard")}>Dashboard</Button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button className="md:hidden" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden pb-4 space-y-4 border-t border-slate-200 pt-4">
            <a href="#features" className="block text-slate-600 hover:text-slate-900">
              Features
            </a>
            <a href="#pricing" className="block text-slate-600 hover:text-slate-900">
              Pricing
            </a>
            <a href="#docs" className="block text-slate-600 hover:text-slate-900">
              Docs
            </a>
            {!isAuthenticated ? (
              <>
                <Button variant="ghost" className="w-full justify-start" onClick={() => router.push("/login")}>
                  Sign In
                </Button>
                <Button className="w-full bg-orange-600 hover:bg-orange-700" onClick={() => router.push("/signup")}>
                  Get Started
                </Button>
              </>
            ) : (
              <Button className="w-full" onClick={() => router.push("/dashboard")}>
                Dashboard
              </Button>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}
