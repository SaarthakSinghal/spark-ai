"use client"

import { useAuth } from "@/lib/auth-context"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, Plus } from "lucide-react"
import { useRouter } from "next/navigation"

export default function AssignmentsPage() {
  const { user } = useAuth()
  const router = useRouter()

  if (user?.role === "STUDENT") {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">My Assignments</h1>
          <p className="text-slate-600">View and submit assignments</p>
        </div>

        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
              <div className="flex items-start justify-between">
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0">
                    <FileText className="w-6 h-6 text-orange-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">
                      Assignment {i}: {i % 2 === 0 ? "MCQ Quiz" : "Coding Challenge"}
                    </h3>
                    <p className="text-slate-600 mt-1">{i % 2 === 0 ? "Python" : "Data Structures"}</p>
                    <div className="flex gap-4 mt-3 text-sm">
                      <span className="text-slate-600">📅 Due: {2 + i} days</span>
                      <span className={i % 2 === 0 ? "text-green-600" : "text-yellow-600"}>
                        {i % 2 === 0 ? "✓ Submitted" : "⏳ Not started"}
                      </span>
                    </div>
                  </div>
                </div>
                <Button
                  onClick={() => router.push(`/dashboard/assignments/${i}`)}
                  className="bg-orange-600 hover:bg-orange-700"
                >
                  {i % 2 === 0 ? "View" : "Submit"}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (user?.role === "TEACHER") {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">My Assignments</h1>
            <p className="text-slate-600">Create and manage assignments</p>
          </div>
          <Button className="bg-orange-600 hover:bg-orange-700 gap-2">
            <Plus className="w-4 h-4" /> New Assignment
          </Button>
        </div>

        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex gap-4 flex-1">
                  <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <FileText className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-slate-900">Assignment {i}</h3>
                    <p className="text-slate-600 mt-1">Due: {i + 3} days</p>
                    <div className="flex gap-6 mt-3">
                      <div>
                        <p className="text-sm text-slate-600">Total Submissions</p>
                        <p className="font-bold text-lg">{i * 12}</p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-600">Pending Evaluation</p>
                        <p className="font-bold text-lg text-red-600">{i * 3}</p>
                      </div>
                    </div>
                  </div>
                </div>
                <Button variant="outline" onClick={() => router.push(`/dashboard/assignments/${i}`)}>
                  Manage
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return null
}
