"use client"

import { useAuth } from "@/lib/auth-context"
import { Card } from "@/components/ui/card"
import { BarChart3, BookOpen, FileText, CheckCircle2 } from "lucide-react"

export default function DashboardPage() {
  const { user } = useAuth()

  const getRoleDashboard = () => {
    switch (user?.role) {
      case "STUDENT":
        return (
          <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 mb-2">Student Dashboard</h1>
              <p className="text-slate-600">Track your assignments and progress</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 text-sm">Active Assignments</p>
                    <p className="text-3xl font-bold mt-2">5</p>
                  </div>
                  <FileText className="w-10 h-10 text-orange-600 opacity-20" />
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 text-sm">Submitted</p>
                    <p className="text-3xl font-bold mt-2">12</p>
                  </div>
                  <CheckCircle2 className="w-10 h-10 text-green-600 opacity-20" />
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 text-sm">Evaluated</p>
                    <p className="text-3xl font-bold mt-2">10</p>
                  </div>
                  <BarChart3 className="w-10 h-10 text-blue-600 opacity-20" />
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 text-sm">Average Grade</p>
                    <p className="text-3xl font-bold mt-2">87%</p>
                  </div>
                  <BookOpen className="w-10 h-10 text-purple-600 opacity-20" />
                </div>
              </Card>
            </div>

            <Card className="p-6">
              <h2 className="text-lg font-semibold mb-4">Recent Assignments</h2>
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                    <div>
                      <p className="font-medium">Assignment {i}</p>
                      <p className="text-sm text-slate-600">Due in 2 days</p>
                    </div>
                    <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-medium">
                      Pending
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )

      case "TEACHER":
        return (
          <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 mb-2">Teacher Dashboard</h1>
              <p className="text-slate-600">Manage your courses and evaluate submissions</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 text-sm">My Courses</p>
                    <p className="text-3xl font-bold mt-2">3</p>
                  </div>
                  <BookOpen className="w-10 h-10 text-orange-600 opacity-20" />
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 text-sm">Pending Evaluations</p>
                    <p className="text-3xl font-bold mt-2">8</p>
                  </div>
                  <CheckCircle2 className="w-10 h-10 text-red-600 opacity-20" />
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 text-sm">Total Students</p>
                    <p className="text-3xl font-bold mt-2">47</p>
                  </div>
                  <BarChart3 className="w-10 h-10 text-blue-600 opacity-20" />
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 text-sm">Assignments Created</p>
                    <p className="text-3xl font-bold mt-2">24</p>
                  </div>
                  <FileText className="w-10 h-10 text-purple-600 opacity-20" />
                </div>
              </Card>
            </div>

            <Card className="p-6">
              <h2 className="text-lg font-semibold mb-4">Pending Evaluations</h2>
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                    <div>
                      <p className="font-medium">Student Submission {i}</p>
                      <p className="text-sm text-slate-600">Code submission</p>
                    </div>
                    <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm font-medium">
                      Awaiting Evaluation
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )

      case "COORDINATOR":
        return (
          <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 mb-2">Coordinator Dashboard</h1>
              <p className="text-slate-600">Manage courses, sections, and teachers</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 text-sm">Courses</p>
                    <p className="text-3xl font-bold mt-2">6</p>
                  </div>
                  <BookOpen className="w-10 h-10 text-orange-600 opacity-20" />
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 text-sm">Sections</p>
                    <p className="text-3xl font-bold mt-2">18</p>
                  </div>
                  <Users className="w-10 h-10 text-blue-600 opacity-20" />
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 text-sm">Teachers</p>
                    <p className="text-3xl font-bold mt-2">42</p>
                  </div>
                  <BarChart3 className="w-10 h-10 text-green-600 opacity-20" />
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 text-sm">Total Students</p>
                    <p className="text-3xl font-bold mt-2">285</p>
                  </div>
                  <FileText className="w-10 h-10 text-purple-600 opacity-20" />
                </div>
              </Card>
            </div>
          </div>
        )

      case "ADMIN":
        return (
          <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 mb-2">Admin Dashboard</h1>
              <p className="text-slate-600">System overview and management</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 text-sm">Total Users</p>
                    <p className="text-3xl font-bold mt-2">1,247</p>
                  </div>
                  <BarChart3 className="w-10 h-10 text-orange-600 opacity-20" />
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 text-sm">Active Courses</p>
                    <p className="text-3xl font-bold mt-2">45</p>
                  </div>
                  <BookOpen className="w-10 h-10 text-blue-600 opacity-20" />
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 text-sm">System Health</p>
                    <p className="text-3xl font-bold mt-2">99.8%</p>
                  </div>
                  <CheckCircle2 className="w-10 h-10 text-green-600 opacity-20" />
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 text-sm">API Calls (24h)</p>
                    <p className="text-3xl font-bold mt-2">152K</p>
                  </div>
                  <FileText className="w-10 h-10 text-purple-600 opacity-20" />
                </div>
              </Card>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return getRoleDashboard()
}

import { Users } from "lucide-react"
