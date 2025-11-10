import { Router } from "express";
import { prisma } from "../lib/prisma";
import { submissionService } from "../services/submission.service.js";
import { judge0Service } from "../services/judge0.service.js";
import {
  authMiddleware,
  roleMiddleware,
} from "../middleware/auth.middleware.js";
import { z } from "zod";

const router: Router = Router();

// All routes require authentication
router.use(authMiddleware);

const createSubmissionSchema = z.object({
  assignmentId: z.string(),
  content: z.string().min(1),
});

// Create submission (student only)
router.post("/", roleMiddleware(["STUDENT"]), async (req, res) => {
  try {
    const input = createSubmissionSchema.parse(req.body);
    const studentId = req.session.userId!;

    const submission = await submissionService.createSubmission(
      input.assignmentId,
      studentId,
      input.content
    );

    // Auto-evaluate if it's a code assignment
    if (submission.assignment.type === "CODE") {
      console.log(`[MCQ-EVAL] CODE assignment submission received for assignment ${input.assignmentId}, submission ID: ${submission.id}`);

      // Get assignment with test cases
      const assignment = await prisma.assignment.findUnique({
        where: { id: input.assignmentId },
        include: { codeTestCases: true },
      });

      console.log(`[MCQ-EVAL] Fetched assignment:`, { id: assignment?.id, testCases: assignment?.codeTestCases?.length });

      if (assignment && assignment.codeTestCases.length > 0) {
        try {
          // Parse the content to get language and code
          const parsedContent = JSON.parse(input.content);
          const { language, code } = parsedContent;

          console.log(`[MCQ-EVAL] Starting code evaluation for submission ${submission.id}`, { language, codeLength: code.length });

          // Trigger evaluation in background
          submissionService
            .evaluateCodeSubmission(
              submission.id,
              language,
              code,
              assignment.codeTestCases.map((tc) => ({
                input: tc.input,
                expectedOutput: tc.expectedOutput,
              }))
            )
            .then((result) => {
              console.log(`[MCQ-EVAL] ✅ Code evaluation completed for submission ${submission.id}:`, result);
            })
            .catch((err) => {
              console.error(`[MCQ-EVAL] ❌ Code evaluation failed for submission ${submission.id}:`, err);
            });

          // Return submission with pending status
          return res.status(201).json({
            ...submission,
            status: "PENDING",
            message: "Submission received. Code is being evaluated...",
          });
        } catch (err) {
          console.error(`[MCQ-EVAL] ❌ Error parsing code submission content:`, err);
        }
      }
    } else if (submission.assignment.type === "MCQ") {
      // Auto-evaluate if it's an MCQ assignment
      console.log(`[MCQ-EVAL] MCQ assignment submission received for assignment ${input.assignmentId}, submission ID: ${submission.id}`);

      try {
        // Parse the content to get answers
        const parsedContent = JSON.parse(input.content);
        const { answers } = parsedContent;

        console.log(`[MCQ-EVAL] Starting MCQ evaluation for submission ${submission.id}:`, answers);

        // Trigger evaluation in background
        submissionService
          .evaluateMCQSubmission(
            submission.id,
            answers,
            input.assignmentId
          )
          .then((result) => {
            console.log(`[MCQ-EVAL] ✅ MCQ evaluation completed for submission ${submission.id}:`, result);
          })
          .catch((err) => {
            console.error(`[MCQ-EVAL] ❌ MCQ evaluation failed for submission ${submission.id}:`, err);
          });

        console.log(`[MCQ-EVAL] Returning PENDING status for MCQ submission ${submission.id}`);

        // Return submission with pending status
        return res.status(201).json({
          ...submission,
          status: "PENDING",
          message: "Submission received. Quiz is being evaluated...",
        });
      } catch (err) {
        console.error(`[MCQ-EVAL] ❌ Error parsing MCQ submission content:`, err);
      }
    }

    // For non-code assignments or if evaluation fails
    res.status(201).json(submission);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Get submission by ID
router.get("/:id", async (req, res) => {
  try {
    const submission = await submissionService.getSubmission(req.params.id);

    if (!submission) {
      return res.status(404).json({ error: "Submission not found" });
    }

    // Check permissions
    const userId = req.session.userId!;
    const userRole = req.session.role!;

    if (userRole === "STUDENT" && submission.studentId !== userId) {
      return res
        .status(403)
        .json({ error: "You don't have permission to view this submission" });
    }

    res.json(submission);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get submission status by assignment (for students to check their submission)
router.get("/status/:assignmentId", roleMiddleware(["STUDENT"]), async (req, res) => {
  try {
    const userId = req.session.userId!;

    const submission = await prisma.submission.findUnique({
      where: {
        assignmentId_studentId: {
          assignmentId: req.params.assignmentId,
          studentId: userId,
        },
      },
      include: {
        assignment: {
          select: {
            id: true,
            title: true,
            type: true,
          },
        },
      },
    });

    if (!submission) {
      return res.json({
        hasSubmission: false,
        message: "No submission yet",
      });
    }

    res.json({
      hasSubmission: true,
      id: submission.id,
      status: submission.status,
      grade: submission.grade,
      feedback: submission.feedback,
      submittedAt: submission.submittedAt,
      assignment: submission.assignment,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get student submissions for an assignment
router.get(
  "/assignment/:assignmentId/student/:studentId",
  roleMiddleware(["TEACHER", "ADMIN"]),
  async (req, res) => {
    try {
      const submissions = await submissionService.getStudentSubmissions(
        req.params.assignmentId,
        req.params.studentId
      );

      res.json(submissions);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
);

// Run code without saving (for testing)
router.post(
  "/run-code",
  roleMiddleware(["STUDENT", "TEACHER", "ADMIN"]),
  async (req, res) => {
    try {
      const schema = z.object({
        language: z.string(),
        code: z.string().min(1),
        testCases: z.array(
          z.object({
            input: z.string(),
            expectedOutput: z.string(),
          })
        ),
      });

      const input = schema.parse(req.body);
      const languageId =
        judge0Service.languageIds[
          input.language as keyof typeof judge0Service.languageIds
        ];

      if (!languageId) {
        return res.status(400).json({ error: "Unsupported language" });
      }

      const result = await judge0Service.evaluateCode(
        languageId,
        input.code,
        input.testCases
      );

      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
);

// List all submissions (teacher/admin)
router.get("/", roleMiddleware(["TEACHER", "ADMIN"]), async (req, res) => {
  try {
    const assignmentId = req.query.assignmentId as string | undefined;
    const studentId = req.query.studentId as string | undefined;

    let submissions;

    if (assignmentId && studentId) {
      submissions = await submissionService.getStudentSubmissions(
        assignmentId,
        studentId
      );
    } else if (assignmentId) {
      // Get all submissions for an assignment
      submissions = await prisma.submission.findMany({
        where: { assignmentId },
        include: {
          student: {
            select: {
              id: true,
              email: true,
              fullName: true,
            },
          },
          assignment: true,
        },
        orderBy: { submittedAt: "desc" },
      });
    } else {
      // Get all submissions (admin only)
      submissions = await prisma.submission.findMany({
        include: {
          student: {
            select: {
              id: true,
              email: true,
              fullName: true,
            },
          },
          assignment: true,
        },
        orderBy: { submittedAt: "desc" },
      });
    }

    res.json(submissions);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
