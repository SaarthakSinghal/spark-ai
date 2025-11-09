"use client"

import { Code2, Lock, Zap, BarChart3 } from "lucide-react"
import { Card } from "@/components/ui/card"

export function InfoCards() {
  const features = [
    {
      icon: Code2,
      title: "AI-Powered Code Evaluation",
      description:
        "Automatic compilation, execution, and testing of student submissions with instant feedback across 8+ programming languages.",
    },
    {
      icon: Lock,
      title: "Enterprise Security",
      description:
        "End-to-end encryption, role-based access control, and compliance with educational standards. Your data is always protected.",
    },
    {
      icon: Zap,
      title: "Lightning Fast",
      description: "Instant auto-grading for MCQs and real-time evaluation results. Built for scale and performance.",
    },
    {
      icon: BarChart3,
      title: "Deep Analytics",
      description:
        "Comprehensive performance dashboards, student progress tracking, and actionable insights for better learning outcomes.",
    },
  ]

  return (
    <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-white to-slate-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-4">Built for Modern Education</h2>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Everything you need to create, evaluate, and analyze student assignments with intelligence and ease.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {features.map((feature, idx) => {
            const Icon = feature.icon
            return (
              <Card
                key={idx}
                className="p-8 hover:shadow-lg transition-all duration-300 hover:border-orange-200 cursor-pointer group"
              >
                <div className="flex items-start gap-6">
                  <div className="flex-shrink-0 w-14 h-14 rounded-lg bg-gradient-to-br from-orange-100 to-red-100 flex items-center justify-center group-hover:from-orange-200 group-hover:to-red-200 transition-colors">
                    <Icon className="w-7 h-7 text-orange-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-slate-900 mb-2">{feature.title}</h3>
                    <p className="text-slate-600 leading-relaxed">{feature.description}</p>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}
