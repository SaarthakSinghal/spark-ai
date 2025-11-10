import { Router, type Request, type Response } from "express"
import { submissionService } from "../services/submission.service.js"
import { mcqService } from "../services/mcq.service.js"
import { authMiddleware, roleMiddleware } from "../middleware/auth.middleware.js"
import { z } from "zod"

const router: Router = Router()

// Evaluate code submission (teacher only)
router.post(
  "/code/:submissionId",
  authMiddleware,
  roleMiddleware(["TEACHER", "ADMIN"]),
  async (req: Request, res: Response) => {
    try {
      const { language, code, testCases } = z
        .object({
          language: z.string(),
          code: z.string(),
          testCases: z.array(z.object({ input: z.string(), expectedOutput: z.string() })),
        })
        .parse(req.body)

      const result = await submissionService.evaluateCodeSubmission(req.params.submissionId, language, code, testCases)

      res.json(result)
    } catch (err: any) {
      res.status(400).json({ error: err.message })
    }
  },
)

// Evaluate MCQ submission (teacher or auto)
router.post("/mcq/:submissionId", authMiddleware, async (req: Request, res: Response) => {
  try {
    const { userAnswers, assignmentId } = z
      .object({
        userAnswers: z.record(z.string()),
        assignmentId: z.string(),
      })
      .parse(req.body)

    const result = await submissionService.evaluateMCQSubmission(req.params.submissionId, userAnswers, assignmentId)

    res.json(result)
  } catch (err: any) {
    res.status(400).json({ error: err.message })
  }
})

// Get MCQ questions (for students without answers)
router.get("/mcq/:assignmentId/questions", authMiddleware, async (req: Request, res: Response) => {
  try {
    const questions = await mcqService.getMCQQuestions(req.params.assignmentId)
    res.json(questions)
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

// Create MCQ questions (teacher only)
router.post(
  "/mcq/:assignmentId/questions",
  authMiddleware,
  roleMiddleware(["TEACHER", "ADMIN"]),
  async (req: Request, res: Response) => {
    try {
      const { questions } = z
        .object({
          questions: z.array(
            z.object({
              question: z.string(),
              optionA: z.string(),
              optionB: z.string(),
              optionC: z.string(),
              optionD: z.string(),
              correctAnswer: z.enum(["A", "B", "C", "D"]),
            }),
          ),
        })
        .parse(req.body)

      const created = await mcqService.createMCQAssignment(req.params.assignmentId, questions)
      res.status(201).json(created)
    } catch (err: any) {
      res.status(400).json({ error: err.message })
    }
  },
)

export default router
