"use client"

import { Book, Code, MessageSquare, FileText } from "lucide-react"
import { Card } from "@/components/ui/card"

export function DocsSection() {
  const resources = [
    {
      icon: Book,
      title: "Getting Started",
      description: "Learn the basics and get up and running in minutes with our quick start guide.",
    },
    {
      icon: Code,
      title: "API Reference",
      description: "Complete API documentation with examples and integration guides.",
    },
    {
      icon: FileText,
      title: "Best Practices",
      description: "Pro tips and best practices for maximizing your platform's potential.",
    },
    {
      icon: MessageSquare,
      title: "Support",
      description: "Get help from our team and community of educators worldwide.",
    },
  ]

  return (
    <section id="docs" className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-slate-50 to-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-4">Documentation & Resources</h2>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Everything you need to know to make the most out of Spark LMS.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {resources.map((resource, idx) => {
            const Icon = resource.icon
            return (
              <Card
                key={idx}
                className="p-6 hover:shadow-lg transition-all duration-300 hover:border-orange-200 cursor-pointer group"
              >
                <div className="flex flex-col items-center text-center">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-orange-100 to-red-100 flex items-center justify-center mb-4 group-hover:from-orange-200 group-hover:to-red-200 transition-colors">
                    <Icon className="w-6 h-6 text-orange-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">{resource.title}</h3>
                  <p className="text-slate-600">{resource.description}</p>
                </div>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}
