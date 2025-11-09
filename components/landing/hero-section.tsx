"use client"

import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"

export function HeroSection() {
  const router = useRouter()

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 pt-20 pb-12 overflow-hidden">
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-orange-50 via-white to-slate-50 -z-10" />

      {/* Decorative squiggle */}
      <div className="absolute top-40 right-0 w-96 h-96 bg-gradient-to-l from-orange-200/30 to-transparent rounded-full blur-3xl -z-10" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-7xl w-full items-center">
        {/* Left: Content */}
        <div className="space-y-8">
          <div>
            <h1 className="text-5xl sm:text-6xl font-bold text-slate-900 leading-tight mb-4">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600">
                The platform for
              </span>{" "}
              modern learning
            </h1>
            <p className="text-xl text-slate-600 leading-relaxed max-w-lg">
              Intelligent assignment evaluation with AI-powered code execution and auto-grading. Built for coordinators,
              teachers, and students who demand excellence.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <Button
              size="lg"
              className="bg-orange-600 hover:bg-orange-700 text-white h-12 px-8 rounded-lg font-semibold flex items-center gap-2 group"
              onClick={() => router.push("/signup")}
            >
              Get Started
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-12 px-8 rounded-lg font-semibold bg-transparent"
              onClick={() => router.push("/login")}
            >
              Sign In
            </Button>
          </div>

          <div className="flex items-center gap-8 pt-8 border-t border-slate-200">
            <div>
              <div className="text-3xl font-bold text-slate-900">5000+</div>
              <p className="text-sm text-slate-600">Active Users</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-slate-900">98%</div>
              <p className="text-sm text-slate-600">Satisfaction</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-slate-900">24/7</div>
              <p className="text-sm text-slate-600">Support</p>
            </div>
          </div>
        </div>

        {/* Right: Floating UI Mockup */}
        <div className="relative h-96 lg:h-full flex items-center justify-center">
          <div className="relative w-full max-w-sm">
            {/* Card 1: Main mockup */}
            <div className="bg-white rounded-2xl shadow-2xl p-6 space-y-6 backdrop-blur-sm border border-slate-100 transform hover:scale-105 transition-transform duration-300">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900">Assignment Progress</h3>
                <div className="flex gap-1">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400" />
                  <div className="w-3 h-3 rounded-full bg-green-400" />
                </div>
              </div>

              {/* Progress bars mockup */}
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-600">Code Challenges</span>
                    <span className="font-semibold text-orange-600">78%</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-orange-400 to-orange-600 h-2 rounded-full"
                      style={{ width: "78%" }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-600">MCQ Tests</span>
                    <span className="font-semibold text-blue-600">92%</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-blue-400 to-blue-600 h-2 rounded-full"
                      style={{ width: "92%" }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-600">Projects</span>
                    <span className="font-semibold text-purple-600">65%</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-purple-400 to-purple-600 h-2 rounded-full"
                      style={{ width: "65%" }}
                    />
                  </div>
                </div>
              </div>

              {/* Spending summary */}
              <div className="pt-4 border-t border-slate-200">
                <p className="text-sm text-slate-600 mb-3">Completion Status</p>
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-3 text-center">
                    <div className="text-sm font-semibold text-orange-900">34/50</div>
                    <div className="text-xs text-orange-700">Submitted</div>
                  </div>
                  <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-3 text-center">
                    <div className="text-sm font-semibold text-green-900">28/50</div>
                    <div className="text-xs text-green-700">Evaluated</div>
                  </div>
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-3 text-center">
                    <div className="text-sm font-semibold text-blue-900">5</div>
                    <div className="text-xs text-blue-700">In Review</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating decoration cards */}
            <div className="absolute -top-12 -right-12 w-40 h-40 bg-gradient-to-br from-orange-200 to-red-200 rounded-2xl blur-2xl opacity-20 animate-pulse" />
            <div className="absolute -bottom-12 -left-12 w-40 h-40 bg-gradient-to-br from-blue-200 to-purple-200 rounded-2xl blur-2xl opacity-20 animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  )
}
