"use client";

import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiGet, apiPost } from "@/lib/api";
import { useToast } from "@/components/toast";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, ArrowLeft, Plus, Trash2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3002";

interface Subject {
  id: string;
  name: string;
  code: string;
}

interface TestCase {
  input: string;
  expectedOutput: string;
  description?: string;
}

interface MCQQuestion {
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: "A" | "B" | "C" | "D";
  orderIndex: number;
}

export default function CreateAssignmentPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [subjects, setSubjects] = useState<Subject[]>([]);

  // Form state
  const [type, setType] = useState<"CODE" | "MCQ" | "DOCUMENT">("CODE");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [dueDate, setDueDate] = useState("");

  // Test cases for CODE assignments
  const [testCases, setTestCases] = useState<TestCase[]>([
    { input: "", expectedOutput: "", description: "" },
  ]);

  // MCQ Questions for MCQ assignments
  const [mcqQuestions, setMcqQuestions] = useState<MCQQuestion[]>([
    {
      question: "",
      optionA: "",
      optionB: "",
      optionC: "",
      optionD: "",
      correctAnswer: "A",
      orderIndex: 0,
    },
  ]);

  useEffect(() => {
    if (!user) {
      router.push("/(auth)/login");
      return;
    }

    if (user.role !== "TEACHER") {
      addToast({
        type: "error",
        message: "Only teachers can create assignments",
      });
      router.push("/dashboard/assignments");
      return;
    }

    fetchSubjects();
  }, [user, router, addToast]);

  const fetchSubjects = async () => {
    try {
      setLoading(true);
      // Fetch teacher's subjects
      const response = await apiGet<Subject[]>(`${API_URL}/subjects`, {
        componentName: "CreateAssignmentPage",
      });

      if (response.success && response.data) {
        setSubjects(response.data);
        if (response.data.length > 0) {
          setSubjectId(response.data[0].id);
        }
      } else {
        addToast({
          type: "error",
          message: response.error || "Failed to load subjects",
        });
      }
    } catch (error: any) {
      addToast({
        type: "error",
        message: error.message || "Failed to load subjects",
      });
    } finally {
      setLoading(false);
    }
  };

  const addTestCase = () => {
    setTestCases([
      ...testCases,
      { input: "", expectedOutput: "", description: "" },
    ]);
  };

  const removeTestCase = (index: number) => {
    setTestCases(testCases.filter((_, i) => i !== index));
  };

  const updateTestCase = (index: number, field: keyof TestCase, value: string) => {
    const updated = [...testCases];
    updated[index] = { ...updated[index], [field]: value };
    setTestCases(updated);
  };

  const addMCQQuestion = () => {
    setMcqQuestions([
      ...mcqQuestions,
      {
        question: "",
        optionA: "",
        optionB: "",
        optionC: "",
        optionD: "",
        correctAnswer: "A",
        orderIndex: mcqQuestions.length,
      },
    ]);
  };

  const removeMCQQuestion = (index: number) => {
    setMcqQuestions(mcqQuestions.filter((_, i) => i !== index));
  };

  const updateMCQQuestion = (index: number, field: keyof MCQQuestion, value: any) => {
    const updated = [...mcqQuestions];
    updated[index] = { ...updated[index], [field]: value };
    setMcqQuestions(updated);
  };

  const handleSubmit = async () => {
    // Validation
    if (!title.trim()) {
      addToast({ type: "error", message: "Title is required" });
      return;
    }

    if (!description.trim()) {
      addToast({ type: "error", message: "Description is required" });
      return;
    }

    if (!subjectId) {
      addToast({ type: "error", message: "Subject is required" });
      return;
    }

    if (!dueDate) {
      addToast({ type: "error", message: "Due date is required" });
      return;
    }

    // Validate test cases for CODE assignments
    if (type === "CODE") {
      const validTestCases = testCases.filter(
        (tc) => tc.input.trim() && tc.expectedOutput.trim()
      );

      if (validTestCases.length === 0) {
        addToast({
          type: "error",
          message: "At least one test case with input and output is required",
        });
        return;
      }
    }

    // Validate MCQ questions
    if (type === "MCQ") {
      const validQuestions = mcqQuestions.filter(
        (q) =>
          q.question.trim() &&
          q.optionA.trim() &&
          q.optionB.trim() &&
          q.optionC.trim() &&
          q.optionD.trim()
      );

      if (validQuestions.length === 0) {
        addToast({
          type: "error",
          message: "At least one complete MCQ question is required",
        });
        return;
      }
    }

    try {
      setSubmitting(true);

      const payload: any = {
        title,
        description,
        type,
        subjectId,
        dueDate,
      };

      if (type === "CODE") {
        payload.testCases = testCases
          .filter((tc) => tc.input.trim() && tc.expectedOutput.trim())
          .map((tc, index) => ({
            input: tc.input,
            expectedOutput: tc.expectedOutput,
            description: tc.description,
            orderIndex: index,
          }));
      } else if (type === "MCQ") {
        payload.mcqQuestions = mcqQuestions.map((q, index) => ({
          question: q.question,
          optionA: q.optionA,
          optionB: q.optionB,
          optionC: q.optionC,
          optionD: q.optionD,
          correctAnswer: q.correctAnswer,
          orderIndex: index,
        }));
      }

      const response = await apiPost(`${API_URL}/assignments`, payload);

      if (response.success) {
        addToast({
          type: "success",
          message: "Assignment created successfully!",
        });
        router.push("/dashboard/assignments");
      } else {
        addToast({
          type: "error",
          message: response.error || "Failed to create assignment",
        });
      }
    } catch (error: any) {
      addToast({
        type: "error",
        message: error.message || "Failed to create assignment",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-orange-600" />
      </div>
    );
  }

  if (subjects.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Card className="p-12 text-center bg-white">
          <h3 className="text-lg font-semibold text-slate-900 mb-2">
            No subjects available
          </h3>
          <p className="text-slate-600 mb-4">
            You need to be assigned to a subject to create assignments.
          </p>
          <Button onClick={() => router.push("/dashboard/assignments")}>
            Back to Assignments
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => router.push("/dashboard/assignments")}
              className="text-slate-600 hover:text-slate-900"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <h1 className="text-2xl font-bold text-slate-900">
              Create New Assignment
            </h1>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <Card className="p-6 bg-white">
          <div className="space-y-6">
            {/* Basic Information */}
            <div>
              <h2 className="text-lg font-semibold text-slate-900 mb-4">
                Basic Information
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Assignment Title
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="e.g., Binary Search Implementation"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={6}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="Describe the assignment requirements..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Subject
                    </label>
                    <select
                      value={subjectId}
                      onChange={(e) => setSubjectId(e.target.value)}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    >
                      {subjects.map((subject) => (
                        <option key={subject.id} value={subject.id}>
                          {subject.name} ({subject.code})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Due Date
                    </label>
                    <input
                      type="datetime-local"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Assignment Type
                  </label>
                  <div className="grid grid-cols-3 gap-4">
                    {["CODE", "MCQ", "DOCUMENT"].map((assignmentType) => (
                      <button
                        key={assignmentType}
                        onClick={() => setType(assignmentType as any)}
                        className={`p-4 border rounded-lg text-left transition-colors ${
                          type === assignmentType
                            ? "border-orange-600 bg-orange-50"
                            : "border-slate-300 hover:border-slate-400"
                        }`}
                      >
                        <div className="font-medium">{assignmentType}</div>
                        <div className="text-sm text-slate-600 mt-1">
                          {assignmentType === "CODE" &&
                            "Students write and submit code"}
                          {assignmentType === "MCQ" &&
                            "Multiple choice questions"}
                          {assignmentType === "DOCUMENT" &&
                            "Upload documents"}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Type-specific content */}
            {type === "CODE" && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-slate-900">
                    Test Cases
                  </h2>
                  <Button onClick={addTestCase} variant="outline" size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Test Case
                  </Button>
                </div>
                <div className="space-y-4">
                  {testCases.map((testCase, index) => (
                    <div
                      key={index}
                      className="p-4 border border-slate-200 rounded-lg"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="font-medium text-slate-900">
                          Test Case {index + 1}
                        </h3>
                        {testCases.length > 1 && (
                          <Button
                            onClick={() => removeTestCase(index)}
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-sm text-slate-600 mb-1">
                            Description (optional)
                          </label>
                          <input
                            type="text"
                            value={testCase.description}
                            onChange={(e) =>
                              updateTestCase(index, "description", e.target.value)
                            }
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                            placeholder="e.g., Basic functionality test"
                          />
                        </div>
                        <div>
                          <label className="block text-sm text-slate-600 mb-1">
                            Input
                          </label>
                          <input
                            type="text"
                            value={testCase.input}
                            onChange={(e) =>
                              updateTestCase(index, "input", e.target.value)
                            }
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                            placeholder="e.g., 5"
                          />
                        </div>
                        <div>
                          <label className="block text-sm text-slate-600 mb-1">
                            Expected Output
                          </label>
                          <input
                            type="text"
                            value={testCase.expectedOutput}
                            onChange={(e) =>
                              updateTestCase(
                                index,
                                "expectedOutput",
                                e.target.value
                              )
                            }
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                            placeholder="e.g., Hello 5"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {type === "MCQ" && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-slate-900">
                    MCQ Questions
                  </h2>
                  <Button onClick={addMCQQuestion} variant="outline" size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Question
                  </Button>
                </div>
                <div className="space-y-6">
                  {mcqQuestions.map((question, index) => (
                    <div
                      key={index}
                      className="p-4 border border-slate-200 rounded-lg"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="font-medium text-slate-900">
                          Question {index + 1}
                        </h3>
                        {mcqQuestions.length > 1 && (
                          <Button
                            onClick={() => removeMCQQuestion(index)}
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-sm text-slate-600 mb-1">
                            Question
                          </label>
                          <textarea
                            value={question.question}
                            onChange={(e) =>
                              updateMCQQuestion(index, "question", e.target.value)
                            }
                            rows={2}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                            placeholder="Enter the question"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-sm text-slate-600 mb-1">
                              Option A
                            </label>
                            <input
                              type="text"
                              value={question.optionA}
                              onChange={(e) =>
                                updateMCQQuestion(index, "optionA", e.target.value)
                              }
                              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                              placeholder="Option A"
                            />
                          </div>
                          <div>
                            <label className="block text-sm text-slate-600 mb-1">
                              Option B
                            </label>
                            <input
                              type="text"
                              value={question.optionB}
                              onChange={(e) =>
                                updateMCQQuestion(index, "optionB", e.target.value)
                              }
                              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                              placeholder="Option B"
                            />
                          </div>
                          <div>
                            <label className="block text-sm text-slate-600 mb-1">
                              Option C
                            </label>
                            <input
                              type="text"
                              value={question.optionC}
                              onChange={(e) =>
                                updateMCQQuestion(index, "optionC", e.target.value)
                              }
                              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                              placeholder="Option C"
                            />
                          </div>
                          <div>
                            <label className="block text-sm text-slate-600 mb-1">
                              Option D
                            </label>
                            <input
                              type="text"
                              value={question.optionD}
                              onChange={(e) =>
                                updateMCQQuestion(index, "optionD", e.target.value)
                              }
                              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                              placeholder="Option D"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm text-slate-600 mb-1">
                            Correct Answer
                          </label>
                          <select
                            value={question.correctAnswer}
                            onChange={(e) =>
                              updateMCQQuestion(
                                index,
                                "correctAnswer",
                                e.target.value
                              )
                            }
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                          >
                            <option value="A">A</option>
                            <option value="B">B</option>
                            <option value="C">C</option>
                            <option value="D">D</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {type === "DOCUMENT" && (
              <div>
                <h2 className="text-lg font-semibold text-slate-900 mb-4">
                  Document Assignment
                </h2>
                <p className="text-slate-600">
                  Students will be able to upload their documents for this assignment.
                  No additional configuration is needed.
                </p>
              </div>
            )}

            {/* Submit Button */}
            <div className="flex justify-end gap-3 pt-6 border-t border-slate-200">
              <Button
                variant="outline"
                onClick={() => router.push("/dashboard/assignments")}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={submitting}
                className="bg-orange-600 hover:bg-orange-700 gap-2"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : null}
                Create Assignment
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
