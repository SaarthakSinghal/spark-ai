import { Router } from "express";
import { submissionService } from "../services/submission.service.js";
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
      const { PrismaClient } = await import("@prisma/client");
      const prisma = new PrismaClient();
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
      const { PrismaClient } = await import("@prisma/client");
      const prisma = new PrismaClient();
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
