import { mcqService } from "../services/mcq.service.js"
import jest from "jest"

jest.mock("@prisma/client")

describe("MCQ Service", () => {
  describe("evaluateMCQSubmission", () => {
    it("should evaluate MCQ submission correctly", async () => {
      const mockQuestions = [
        {
          id: "q1",
          assignmentId: "a1",
          question: "What is 2+2?",
          optionA: "3",
          optionB: "4",
          optionC: "5",
          optionD: "6",
          correctAnswer: "B",
          orderIndex: 0,
        },
        {
          id: "q2",
          assignmentId: "a1",
          question: "What is the capital of France?",
          optionA: "London",
          optionB: "Berlin",
          optionC: "Paris",
          optionD: "Madrid",
          correctAnswer: "C",
          orderIndex: 1,
        },
      ]
      ;(mcqService as any).prisma = {
        mcqQuestion: {
          findMany: jest.fn().mockResolvedValue(mockQuestions),
        },
      }

      const result = await mcqService.evaluateMCQSubmission("a1", {
        q1: "B",
        q2: "C",
      })

      expect(result.correct).toBe(2)
      expect(result.total).toBe(2)
      expect(result.score).toBe(100)
    })

    it("should calculate partial scores correctly", async () => {
      const mockQuestions = [
        {
          id: "q1",
          assignmentId: "a1",
          question: "Test 1",
          correctAnswer: "A",
          orderIndex: 0,
        },
        {
          id: "q2",
          assignmentId: "a1",
          question: "Test 2",
          correctAnswer: "B",
          orderIndex: 1,
        },
      ]
      ;(mcqService as any).prisma = {
        mcqQuestion: {
          findMany: jest.fn().mockResolvedValue(mockQuestions),
        },
      }

      const result = await mcqService.evaluateMCQSubmission("a1", {
        q1: "A",
        q2: "A", // Wrong answer
      })

      expect(result.correct).toBe(1)
      expect(result.total).toBe(2)
      expect(result.score).toBe(50)
    })
  })
})
