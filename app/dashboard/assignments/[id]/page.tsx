"use client";

import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { apiGet, apiPost } from "@/lib/api";
import { useToast } from "@/components/toast";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, Play, Send, CheckCircle2, XCircle, Clock, FileText } from "lucide-react";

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
}

interface CodeTestCase {
  id: string;
  input: string;
  expectedOutput: string;
  description?: string;
}

interface MCQQuestion {
  id: string;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: string;
  orderIndex: number;
}

interface TestResult {
  testCase: string;
  passed: boolean;
  output: string;
  expected: string;
  error?: string;
}

interface MCQAnswer {
  [questionId: string]: string;
}

export default function AssignmentSubmissionPage({ params }: { params: Promise<{ id: string }> }) {
  const { user } = useAuth();
  const router = useRouter();
  const { addToast } = useToast();
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [testCases, setTestCases] = useState<CodeTestCase[]>([]);
  const [mcqQuestions, setMcqQuestions] = useState<MCQQuestion[]>([]);
  const [mcqAnswers, setMcqAnswers] = useState<MCQAnswer>({});
  const [code, setCode] = useState(""); // Default Python template
  const [language, setLanguage] = useState("Python");
  const [output, setOutput] = useState<TestResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [submissionStatus, setSubmissionStatus] = useState<any>(null);
  const [polling, setPolling] = useState(false);

  // Unwrap params promise
  const resolvedParams = React.use(params);

  const languages = [
    { id: "Python", ext: ".py" },
    { id: "JavaScript", ext: ".js" },
    { id: "TypeScript", ext: ".ts" },
    { id: "Java", ext: ".java" },
    { id: "C++", ext: ".cpp" },
    { id: "C", ext: ".c" },
    { id: "Go", ext: ".go" },
    { id: "Rust", ext: ".rs" },
  ];

  useEffect(() => {
    if (!user) {
      router.push("/(auth)/login");
      return;
    }

    if (user.role !== "STUDENT") {
      addToast({
        type: "error",
        message: "Only students can submit assignments",
      });
      router.push("/dashboard/assignments");
      return;
    }

    fetchAssignment();
  }, [user, router, addToast, resolvedParams?.id]);

  // Poll for submission status
  useEffect(() => {
    if (!resolvedParams?.id || user?.role !== "STUDENT") return;

    fetchSubmissionStatus();

    // Poll every 2 seconds if submission is pending
    let interval: NodeJS.Timeout;
    if (submissionStatus?.status === "PENDING") {
      interval = setInterval(() => {
        fetchSubmissionStatus();
      }, 2000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [resolvedParams?.id, submissionStatus?.status]);

  const fetchSubmissionStatus = async () => {
    try {
      const response = await apiGet<any>(`${API_URL}/submissions/status/${resolvedParams.id}`, {
        componentName: "AssignmentSubmissionPage",
      });

      if (response.success && response.data) {
        setSubmissionStatus(response.data);
        if (response.data.id) {
          setSubmissionId(response.data.id);
        }
      }
    } catch (error) {
      console.error("Failed to fetch submission status:", error);
    }
  };

  const fetchAssignment = async () => {
    try {
      setLoading(true);
      const response = await apiGet<Assignment>(`${API_URL}/assignments/${resolvedParams.id}`, {
        componentName: "AssignmentSubmissionPage",
      });

      if (response.success && response.data) {
        setAssignment(response.data);

        if (response.data.type === "CODE") {
          const testCasesResponse = await apiGet<{ testCases: CodeTestCase[] }>(
            `${API_URL}/assignments/${resolvedParams.id}/test-cases`,
            { componentName: "AssignmentSubmissionPage" }
          );

          if (testCasesResponse.success && testCasesResponse.data) {
            setTestCases(testCasesResponse.data.testCases);
          }

          // Set default Python code template
          setCode(getDefaultCode("Python"));
        } else if (response.data.type === "MCQ") {
          // Load MCQ questions
          const assignmentDetails = await apiGet<any>(`${API_URL}/assignments/${resolvedParams.id}`, {
            componentName: "AssignmentSubmissionPage",
          });

          if (assignmentDetails.success && assignmentDetails.data) {
            setMcqQuestions(assignmentDetails.data.mcqQuestions || []);
          }
        }
      } else {
        addToast({
          type: "error",
          message: response.error || "Failed to load assignment",
        });
        router.push("/dashboard/assignments");
      }
    } catch (error: any) {
      addToast({
        type: "error",
        message: error.message || "Failed to load assignment",
      });
      router.push("/dashboard/assignments");
    } finally {
      setLoading(false);
    }
  };

  const getDefaultCode = (lang: string): string => {
    const templates: Record<string, string> = {
      Python: `def solution():
    # Write your code here
    pass

# Example usage
if __name__ == "__main__":
    result = solution()
    print(result)`,
      JavaScript: `function solution() {
    // Write your code here
    return null;
}

// Example usage
console.log(solution());`,
      TypeScript: `function solution(): any {
    // Write your code here
    return null;
}

// Example usage
console.log(solution());`,
      Java: `import java.util.*;

class Main {
    public static void main(String[] args) {
        // Write your code here
    }

    public static Object solution() {
        return null;
    }
}`,
      "C++": `#include <bits/stdc++.h>
using namespace std;

int main() {
    // Write your code here
    return 0;
}

int solution() {
    return 0;
}`,
      C: `#include <stdio.h>

int main() {
    // Write your code here
    return 0;
}

int solution() {
    return 0;
}`,
      Go: `package main

import "fmt"

func main() {
    // Write your code here
}

func solution() interface{} {
    return nil
}`,
      Rust: `fn main() {
    // Write your code here
}

fn solution() -> i32 {
    0
}`
    };
    return templates[lang] || templates["Python"];
  };

  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage);
    setCode(getDefaultCode(newLanguage));
    setOutput([]);
  };

  const handleMCQAnswerChange = (questionId: string, answer: string) => {
    setMcqAnswers({
      ...mcqAnswers,
      [questionId]: answer,
    });
  };

  const handleRunCode = async () => {
    if (!code.trim()) {
      addToast({
        type: "error",
        message: "Please write some code first",
      });
      return;
    }

    try {
      setRunning(true);
      setOutput([]);

      console.log(code)
      const response = await apiPost(`${API_URL}/submissions/run-code`, {
        language,
        code,
        testCases: testCases.map(tc => ({
          input: tc.input,
          expectedOutput: tc.expectedOutput,
        })),
      });

      if (response.success) {
        const results = JSON.parse(response.data.output);
        setOutput(results);
      } else {
        addToast({
          type: "error",
          message: response.error || "Failed to run code",
        });
      }
    } catch (error: any) {
      addToast({
        type: "error",
        message: error.message || "Failed to run code",
      });
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    // Validation based on assignment type
    if (assignment?.type === "CODE") {
      if (!code.trim()) {
        addToast({
          type: "error",
          message: "Please write some code first",
        });
        return;
      }
    } else if (assignment?.type === "MCQ") {
      // Check if all questions are answered
      if (mcqQuestions.length > 0) {
        const unanswered = mcqQuestions.filter(q => !mcqAnswers[q.id]);
        if (unanswered.length > 0) {
          addToast({
            type: "error",
            message: `Please answer all questions. ${unanswered.length} remaining.`,
          });
          return;
        }
      }
    } else if (assignment?.type === "DOCUMENT") {
      addToast({
        type: "error",
        message: "Document upload feature coming soon!",
      });
      return;
    }

    try {
      setSubmitting(true);

      let content: any;
      let successMessage = "Submission successful!";

      if (assignment?.type === "CODE") {
        content = JSON.stringify({ language, code });
        successMessage = "Submission successful! Your code is being evaluated.";
      } else if (assignment?.type === "MCQ") {
        content = JSON.stringify({ answers: mcqAnswers });
        successMessage = "Quiz submitted successfully!";
      }

      const response = await apiPost(`${API_URL}/submissions`, {
        assignmentId: resolvedParams.id,
        content,
      });

      if (response.success && response.data) {
        setSubmissionId(response.data.id);
        addToast({
          type: "success",
          message: successMessage,
        });
        fetchSubmissionStatus();
      } else {
        addToast({
          type: "error",
          message: response.error || "Failed to submit",
        });
      }
    } catch (error: any) {
      addToast({
        type: "error",
        message: error.message || "Failed to submit",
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

  if (!assignment) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                onClick={() => router.push("/dashboard/assignments")}
                className="text-slate-600 hover:text-slate-900"
              >
                ← Back
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  {assignment.title}
                </h1>
                <p className="text-sm text-slate-600">
                  {assignment.subject?.name} • Due: {new Date(assignment.dueDate).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Submission Status Banner */}
      {submissionStatus && submissionStatus.hasSubmission && (
        <div className="bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 py-3">
            <div className={`flex items-center gap-3 p-3 rounded-lg ${
              submissionStatus.status === "EVALUATED" && submissionStatus.grade === 100
                ? "bg-green-50 border border-green-200"
                : submissionStatus.status === "EVALUATED"
                ? "bg-blue-50 border border-blue-200"
                : "bg-yellow-50 border border-yellow-200"
            }`}>
              {submissionStatus.status === "PENDING" && (
                <>
                  <Loader2 className="w-5 h-5 animate-spin text-yellow-600" />
                  <div>
                    <p className="font-medium text-yellow-800">
                      {assignment.type === "CODE" && "Code is being evaluated..."}
                      {assignment.type === "MCQ" && "Quiz is being evaluated..."}
                      {assignment.type === "DOCUMENT" && "Document is being processed..."}
                      {assignment.type === "CODE" && "Your code is being tested against test cases. This may take a few moments."}{assignment.type === "MCQ" && "Your answers are being graded. This may take a few moments."}{assignment.type === "DOCUMENT" && "Your document is being processed. This may take a few moments."}
                    </p>
                  </div>
                </>
              )}
              {submissionStatus.status === "EVALUATED" && (
                <>
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="font-medium text-green-800">
                      Submission Evaluated - Score: {submissionStatus.grade}%
                    </p>
                    <p className="text-sm text-green-700">
                      {submissionStatus.feedback}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content - Dynamic Layout Based on Assignment Type */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-200px)]">
          {/* Left Panel - Description */}
          <Card className="p-6 bg-white overflow-y-auto">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Description</h2>
            <div className="prose prose-slate max-w-none">
              <p className="text-slate-700 whitespace-pre-wrap">
                {assignment.description}
              </p>

              {/* Show test cases for CODE assignments */}
              {assignment.type === "CODE" && testCases.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-lg font-semibold text-slate-900 mb-3">
                    Test Cases
                  </h3>
                  <div className="space-y-4">
                    {testCases.map((tc, index) => (
                      <div key={tc.id} className="bg-slate-50 rounded-lg p-4">
                        <div className="text-sm font-medium text-slate-700 mb-2">
                          Example {index + 1}
                        </div>
                        {tc.description && (
                          <p className="text-sm text-slate-600 mb-2">
                            {tc.description}
                          </p>
                        )}
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <div className="font-medium text-slate-600 mb-1">Input:</div>
                            <pre className="bg-slate-100 p-2 rounded font-mono text-xs">
                              {tc.input}
                            </pre>
                          </div>
                          <div>
                            <div className="font-medium text-slate-600 mb-1">Output:</div>
                            <pre className="bg-slate-100 p-2 rounded font-mono text-xs">
                              {tc.expectedOutput}
                            </pre>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Show MCQ Questions for MCQ assignments */}
              {assignment.type === "MCQ" && (
                <div className="mt-6">
                  <h3 className="text-lg font-semibold text-slate-900 mb-3">
                    Questions
                  </h3>
                  <p className="text-sm text-slate-600 mb-4">
                    Answer all questions below. All questions are required.
                  </p>
                </div>
              )}
            </div>
          </Card>

          {/* Right Panel - Dynamic based on assignment type */}
          {assignment.type === "CODE" && (
            // Code Editor Panel
            <div className="flex flex-col gap-4 h-full">
              <Card className="p-4 bg-white flex-1 flex flex-col">
                {/* Language Selector */}
                <div className="flex items-center justify-between mb-4">
                  <select
                    value={language}
                    onChange={(e) => handleLanguageChange(e.target.value)}
                    className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    {languages.map((lang) => (
                      <option key={lang.id} value={lang.id}>
                        {lang.id}
                      </option>
                    ))}
                  </select>

                  <div className="flex gap-2">
                    <Button
                      onClick={handleRunCode}
                      disabled={running || submitting}
                      variant="outline"
                      className="gap-2"
                    >
                      {running ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Play className="w-4 h-4" />
                      )}
                      Run
                    </Button>
                    <Button
                      onClick={handleSubmit}
                      disabled={running || submitting}
                      className="gap-2 bg-orange-600 hover:bg-orange-700"
                    >
                      {submitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                      Submit
                    </Button>
                  </div>
                </div>

                {/* Code Editor */}
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="flex-1 w-full p-4 font-mono text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none bg-slate-900 text-slate-100"
                  style={{ minHeight: "300px" }}
                  placeholder={`Write your ${language} code here...`}
                />
              </Card>

              {/* Output Section for Code */}
              <Card className="p-4 bg-white flex-1 overflow-y-auto">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Output</h3>

                {output.length === 0 ? (
                  <div className="text-slate-500 text-center py-12">
                    <p>Run your code to see the output</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {output.map((result, index) => (
                      <div
                        key={index}
                        className={`p-3 rounded-lg border ${
                          result.passed
                            ? "bg-green-50 border-green-200"
                            : "bg-red-50 border-red-200"
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          {result.passed ? (
                            <CheckCircle2 className="w-5 h-5 text-green-600" />
                          ) : (
                            <XCircle className="w-5 h-5 text-red-600" />
                          )}
                          <span className="font-medium text-sm">
                            Test Case {index + 1}:{" "}
                            {result.passed ? "Passed" : "Failed"}
                          </span>
                        </div>

                        {result.error && (
                          <div className="mt-2 text-sm text-red-600 bg-red-100 p-2 rounded font-mono">
                            {result.error}
                          </div>
                        )}

                        <div className="grid grid-cols-2 gap-3 mt-2 text-sm">
                          <div>
                            <div className="font-medium text-slate-600 mb-1">Expected:</div>
                            <pre className="bg-slate-100 p-2 rounded font-mono text-xs">
                              {result.expected}
                            </pre>
                          </div>
                          <div>
                            <div className="font-medium text-slate-600 mb-1">Got:</div>
                            <pre className="bg-slate-100 p-2 rounded font-mono text-xs">
                              {result.output || "(empty)"}
                            </pre>
                          </div>
                        </div>
                      </div>
                    ))}

                    <div className="mt-4 p-3 bg-slate-100 rounded-lg">
                      <div className="flex items-center gap-2">
                        {output.every(r => r.passed) ? (
                          <CheckCircle2 className="w-5 h-5 text-green-600" />
                        ) : (
                          <Clock className="w-5 h-5 text-yellow-600" />
                        )}
                        <span className="font-semibold">
                          {output.filter(r => r.passed).length} / {output.length} test cases passed
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </Card>
            </div>
          )}

          {assignment.type === "MCQ" && (
            // MCQ Questions Panel
            <Card className="p-6 bg-white overflow-y-auto">
              <div className="space-y-6">
                {mcqQuestions.length === 0 ? (
                  <div className="text-center py-12 text-slate-500">
                    <p>No questions available</p>
                  </div>
                ) : (
                  mcqQuestions.map((question, index) => (
                    <div key={question.id} className="border-b border-slate-200 pb-6 last:border-b-0">
                      <div className="mb-4">
                        <h3 className="text-lg font-semibold text-slate-900 mb-2">
                          Question {index + 1}
                        </h3>
                        <p className="text-slate-700">{question.question}</p>
                      </div>

                      <div className="space-y-3">
                        {["A", "B", "C", "D"].map((option) => (
                          <label
                            key={option}
                            className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-colors ${
                              mcqAnswers[question.id] === option
                                ? "border-orange-600 bg-orange-50"
                                : "border-slate-200 hover:border-slate-300"
                            }`}
                          >
                            <input
                              type="radio"
                              name={`question-${question.id}`}
                              value={option}
                              checked={mcqAnswers[question.id] === option}
                              onChange={(e) => handleMCQAnswerChange(question.id, e.target.value)}
                              className="w-4 h-4 text-orange-600 focus:ring-orange-500"
                            />
                            <div className="flex-1">
                              <span className="font-medium text-slate-700 mr-2">
                                {option}.
                              </span>
                              <span className="text-slate-700">
                                {option === "A" && question.optionA}
                                {option === "B" && question.optionB}
                                {option === "C" && question.optionC}
                                {option === "D" && question.optionD}
                              </span>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))
                )}

                {/* Submit Button for MCQ */}
                <div className="pt-6 border-t border-slate-200">
                  <Button
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="w-full gap-2 bg-orange-600 hover:bg-orange-700 h-12 text-lg"
                  >
                    {submitting ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Send className="w-5 h-5" />
                    )}
                    Submit Quiz
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {assignment.type === "DOCUMENT" && (
            // Document Upload Panel
            <Card className="p-6 bg-white flex items-center justify-center">
              <div className="text-center">
                <div className="w-24 h-24 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-12 h-12 text-slate-400" />
                </div>
                <h3 className="text-xl font-semibold text-slate-900 mb-2">
                  Document Assignment
                </h3>
                <p className="text-slate-600 mb-6 max-w-md">
                  Upload your document for this assignment. Supported formats: PDF, DOC, DOCX
                </p>
                <div className="border-2 border-dashed border-slate-300 rounded-lg p-12 hover:border-orange-500 transition-colors">
                  <FileText className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <p className="text-slate-600 mb-4">
                    Drag and drop your file here, or click to browse
                  </p>
                  <input
                    type="file"
                    className="hidden"
                    id="document-upload"
                    accept=".pdf,.doc,.docx"
                  />
                  <Button
                    onClick={() => document.getElementById("document-upload")?.click()}
                    variant="outline"
                  >
                    Choose File
                  </Button>
                </div>
                <p className="text-sm text-slate-500 mt-4">
                  Maximum file size: 10MB
                </p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )};
