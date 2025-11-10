"use client";

import { useAuth } from "@/lib/auth-context";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Plus, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiGet } from "@/lib/api";
import { useToast } from "@/components/toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3002";

interface Assignment {
  id: string;
  title: string;
  description: string;
  type: string;
  dueDate: string;
  subject?: {
    name: string;
    code: string;
  };
  submission?: {
    id: string;
    status: string;
    grade?: number;
    submittedAt?: string;
    feedback?: string;
  } | null;
  submissions?: Array<{
    id: string;
    status: string;
  }>;
}

export default function AssignmentsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { addToast } = useToast();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("assignments");

  useEffect(() => {
    const fetchAssignments = async () => {
      if (!user) return;

      try {
        setLoading(true);
        const response = await apiGet<Assignment[]>(`${API_URL}/assignments`, {
          componentName: "AssignmentsPage",
        });

        if (response.success && response.data) {
          setAssignments(response.data);
        } else {
          addToast({
            type: "error",
            message: response.error || "Failed to load assignments",
          });
        }
      } catch (error: any) {
        addToast({
          type: "error",
          message: error.message || "Failed to load assignments",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchAssignments();
  }, [user, addToast]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = date.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return `Overdue by ${Math.abs(diffDays)} days`;
    if (diffDays === 0) return "Due today";
    if (diffDays === 1) return "Due tomorrow";
    return `Due in ${diffDays} days`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-orange-600" />
      </div>
    );
  }

  if (user?.role === "STUDENT") {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">My Assignments</h1>
          <p className="text-slate-600">View and submit assignments</p>
        </div>

        <Tabs defaultValue="assignments" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="assignments">Assignments</TabsTrigger>
            <TabsTrigger value="submissions">My Submissions</TabsTrigger>
          </TabsList>

          <TabsContent value="assignments" className="mt-6">
            {assignments.length === 0 ? (
              <Card className="p-12 text-center bg-white">
                <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  No assignments yet
                </h3>
                <p className="text-slate-600">
                  You don't have any assignments at the moment.
                </p>
              </Card>
            ) : (
              <div className="space-y-4">
                {assignments.map((assignment) => (
                  <Card
                    key={assignment.id}
                    className="p-6 hover:shadow-lg transition-shadow bg-white"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex gap-4">
                        <div className="w-12 h-12 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0">
                          <FileText className="w-6 h-6 text-orange-600" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-slate-900">
                            {assignment.title}
                          </h3>
                          <p className="text-slate-600 mt-1">
                            {assignment.subject?.name ||
                              assignment.subject?.code ||
                              "No subject"}
                          </p>
                          <div className="flex gap-4 mt-3 text-sm">
                            <span className="text-slate-600">
                              📅 {formatDate(assignment.dueDate)}
                            </span>
                            <span
                              className={
                                assignment.submission?.status === "EVALUATED"
                                  ? "text-green-600"
                                  : assignment.submission?.status === "PENDING"
                                  ? "text-yellow-600"
                                  : "text-slate-600"
                              }
                            >
                              {assignment.submission?.status === "EVALUATED"
                                ? `✓ Evaluated (${assignment.submission.grade}%)`
                                : assignment.submission?.status === "PENDING"
                                ? "⏳ Pending evaluation"
                                : "📝 Not submitted"}
                            </span>
                          </div>
                        </div>
                      </div>
                      <Button
                        onClick={() =>
                          router.push(`/dashboard/assignments/${assignment.id}`)
                        }
                        className="bg-orange-600 hover:bg-orange-700"
                      >
                        {assignment.submission ? "View" : "Submit"}
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="submissions" className="mt-6">
            {assignments.filter(a => a.submission).length === 0 ? (
              <Card className="p-12 text-center bg-white">
                <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  No submissions yet
                </h3>
                <p className="text-slate-600">
                  You haven't submitted any assignments yet.
                </p>
              </Card>
            ) : (
              <div className="space-y-4">
                {assignments
                  .filter(a => a.submission)
                  .map((assignment) => (
                    <Card
                      key={assignment.id}
                      className="p-6 hover:shadow-lg transition-shadow bg-white"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex gap-4">
                          <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                            <FileText className="w-6 h-6 text-blue-600" />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-slate-900">
                              {assignment.title}
                            </h3>
                            <p className="text-slate-600 mt-1">
                              {assignment.subject?.name ||
                                assignment.subject?.code ||
                                "No subject"}
                            </p>
                            <div className="flex gap-4 mt-3 text-sm">
                              <span className="text-slate-600">
                                📅 Submitted: {assignment.submission!.submittedAt ? new Date(assignment.submission!.submittedAt).toLocaleDateString() : 'N/A'}
                              </span>
                              <span
                                className={
                                  assignment.submission!.status === "EVALUATED"
                                    ? "text-green-600"
                                    : "text-yellow-600"
                                }
                              >
                                {assignment.submission!.status === "EVALUATED"
                                  ? `✓ Graded: ${assignment.submission!.grade}%`
                                  : "⏳ Pending evaluation"}
                              </span>
                              {assignment.submission!.feedback && (
                                <span className="text-slate-600">
                                  💬 {assignment.submission!.feedback}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <Button
                          onClick={() =>
                            router.push(`/dashboard/assignments/${assignment.id}`)
                          }
                          variant="outline"
                        >
                          View
                        </Button>
                      </div>
                    </Card>
                  ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    );
  }

  if (user?.role === "TEACHER") {
    const pendingCount = (assignment: Assignment) => {
      return (
        assignment.submissions?.filter((s) => s.status === "PENDING").length ||
        0
      );
    };

    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              My Assignments
            </h1>
            <p className="text-slate-600">Create and manage assignments</p>
          </div>
          <Button
            className="bg-orange-600 hover:bg-orange-700 gap-2"
            onClick={() => router.push("/dashboard/assignments/create")}
          >
            <Plus className="w-4 h-4" /> New Assignment
          </Button>
        </div>

        {assignments.length === 0 ? (
          <Card className="p-12 text-center bg-white">
            <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">
              No assignments yet
            </h3>
            <p className="text-slate-600 mb-4">
              Create your first assignment to get started.
            </p>
            <Button
              className="bg-orange-600 hover:bg-orange-700 gap-2"
              onClick={() => router.push("/dashboard/assignments/create")}
            >
              <Plus className="w-4 h-4" /> Create Assignment
            </Button>
          </Card>
        ) : (
          <div className="space-y-4">
            {assignments.map((assignment) => {
              const totalSubmissions = assignment.submissions?.length || 0;
              const pending = pendingCount(assignment);

              return (
                <Card key={assignment.id} className="p-6 bg-white">
                  <div className="flex items-start justify-between">
                    <div className="flex gap-4 flex-1">
                      <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                        <FileText className="w-6 h-6 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-slate-900">
                          {assignment.title}
                        </h3>
                        <p className="text-slate-600 mt-1">
                          {assignment.subject?.name ||
                            assignment.subject?.code ||
                            "No subject"}{" "}
                          • {formatDate(assignment.dueDate)}
                        </p>
                        <div className="flex gap-6 mt-3">
                          <div>
                            <p className="text-sm text-slate-600">
                              Total Submissions
                            </p>
                            <p className="font-bold text-lg">
                              {totalSubmissions}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-slate-600">
                              Pending Evaluation
                            </p>
                            <p className="font-bold text-lg text-red-600">
                              {pending}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() =>
                        router.push(`/dashboard/assignments/${assignment.id}`)
                      }
                    >
                      Manage
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return null;
}
