"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export default function SubmissionsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">My Submissions</h1>
        <p className="text-slate-600">Track your submitted assignments</p>
      </div>

      <div className="space-y-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <Card key={i} className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Assignment {i}</h3>
                <p className="text-slate-600 mt-1">Submitted on {i} Nov, 2025</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm text-slate-600">Grade</p>
                  <p className="text-2xl font-bold text-orange-600">{85 + i}%</p>
                </div>
                {i % 2 === 0 ? (
                  <Badge className="bg-green-100 text-green-800">Evaluated</Badge>
                ) : (
                  <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
