"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BookOpen, Plus } from "lucide-react"
import { useRouter } from "next/navigation"

export default function CoursesPage() {
  const router = useRouter()

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Courses</h1>
          <p className="text-slate-600">Manage your courses and sections</p>
        </div>
        <Button className="bg-orange-600 hover:bg-orange-700 gap-2">
          <Plus className="w-4 h-4" /> New Course
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Card
            key={i}
            className="p-6 hover:shadow-lg transition-shadow cursor-pointer"
            onClick={() => router.push(`/dashboard/courses/${i}`)}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-lg bg-orange-100 flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-orange-600" />
              </div>
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Course {i}</h3>
            <p className="text-slate-600 text-sm mb-4">{i % 2 === 0 ? "Advanced Programming" : "Data Structures"}</p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Sections:</span>
                <span className="font-medium">{i * 2}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Students:</span>
                <span className="font-medium">{i * 15}</span>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
