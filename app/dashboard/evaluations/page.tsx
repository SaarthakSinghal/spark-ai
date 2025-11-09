"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

export default function EvaluationsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Pending Evaluations</h1>
        <p className="text-slate-600">Review and grade student submissions</p>
      </div>

      <div className="space-y-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Student {i} Submission</h3>
                <p className="text-slate-600">Assignment: Coding Challenge {i}</p>
              </div>
              <Badge className="bg-red-100 text-red-800">Awaiting Review</Badge>
            </div>
            <div className="flex items-center justify-between pt-4 border-t">
              <div className="flex gap-6">
                <div>
                  <p className="text-sm text-slate-600">Submission Type</p>
                  <p className="font-medium">{i % 2 === 0 ? "Code" : "MCQ"}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Submitted</p>
                  <p className="font-medium">2 hours ago</p>
                </div>
              </div>
              <Button className="bg-orange-600 hover:bg-orange-700">Review & Grade</Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
