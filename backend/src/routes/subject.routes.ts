import { Router } from "express";
import { prisma } from "../lib/prisma";
import {
  authMiddleware,
  roleMiddleware,
} from "../middleware/auth.middleware.js";

const router: Router = Router();

// All routes require authentication
router.use(authMiddleware);

// Get teacher's subjects
router.get("/", roleMiddleware(["TEACHER"]), async (req, res) => {
  try {
    const userId = req.session.userId!;

    const subjects = await prisma.teacherSection.findMany({
      where: {
        teacherId: userId,
      },
      include: {
        subject: {
          include: {
            section: {
              include: {
                course: true,
              },
            },
          },
        },
      },
    });

    // Transform to simplify the response
    const formattedSubjects = subjects.map((ts) => ({
      id: ts.subject.id,
      code: ts.subject.code,
      name: ts.subject.name,
      sectionCode: ts.subject.section.code,
      courseName: ts.subject.section.course.name,
    }));

    res.json(formattedSubjects);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get student's subjects
router.get("/student", roleMiddleware(["STUDENT"]), async (req, res) => {
  try {
    const userId = req.session.userId!;

    const student = await prisma.student.findFirst({
      where: { userId },
      include: {
        section: {
          include: {
            subjects: {
              include: {
                section: {
                  include: {
                    course: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!student) {
      return res.json([]);
    }

    // Transform to simplify the response
    const formattedSubjects = student.section.subjects.map((subject) => ({
      id: subject.id,
      code: subject.code,
      name: subject.name,
      sectionCode: subject.section.code,
      courseName: subject.section.course.name,
    }));

    res.json(formattedSubjects);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
