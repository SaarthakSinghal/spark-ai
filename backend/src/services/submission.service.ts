import { PrismaClient, type SubmissionStatus } from "@prisma/client"
import { judge0Service } from "./judge0.service.js"
import { mcqService } from "./mcq.service.js"

const prisma = new PrismaClient()

export const submissionService = {
  async createSubmission(assignmentId: string, studentId: string, content: string) {
    return prisma.submission.create({
      data: {
        assignmentId,
        studentId,
        content,
        status: "PENDING",
      },
    })
  },

  async evaluateCodeSubmission(
    submissionId: string,
    language: string,
    code: string,
    testCases: Array<{ input: string; expectedOutput: string }>,
  ) {
    const languageId = judge0Service.languageIds[language as keyof typeof judge0Service.languageIds]
    if (!languageId) {
      throw new Error(`Unsupported language: ${language}`)
    }

    try {
      const result = await judge0Service.evaluateCode(languageId, code, testCases)

      const grade = result.score
      const feedback = `Passed ${result.passedTests}/${result.totalTests} test cases. Score: ${grade.toFixed(2)}%`

      await prisma.submission.update({
        where: { id: submissionId },
        data: {
          status: "EVALUATED" as SubmissionStatus,
          grade,
          feedback,
        },
      })

      return { grade, feedback, details: result }
    } catch (err: any) {
      const feedback = `Evaluation error: ${err.message}`
      await prisma.submission.update({
        where: { id: submissionId },
        data: {
          status: "EVALUATED" as SubmissionStatus,
          grade: 0,
          feedback,
        },
      })
      throw err
    }
  },

  async evaluateMCQSubmission(submissionId: string, userAnswers: Record<string, string>, assignmentId: string) {
    try {
      const result = await mcqService.evaluateMCQSubmission(assignmentId, userAnswers)

      const feedback = `Correct: ${result.correct}/${result.total}. Score: ${result.score.toFixed(2)}%`

      await prisma.submission.update({
        where: { id: submissionId },
        data: {
          status: "EVALUATED" as SubmissionStatus,
          grade: result.score,
          feedback,
        },
      })

      return { grade: result.score, feedback, details: result }
    } catch (err: any) {
      const feedback = `Evaluation error: ${err.message}`
      await prisma.submission.update({
        where: { id: submissionId },
        data: {
          status: "EVALUATED" as SubmissionStatus,
          grade: 0,
          feedback,
        },
      })
      throw err
    }
  },

  async getSubmission(submissionId: string) {
    return prisma.submission.findUnique({
      where: { id: submissionId },
    })
  },

  async getStudentSubmissions(assignmentId: string, studentId: string) {
    return prisma.submission.findMany({
      where: { assignmentId, studentId },
    })
  },
}
