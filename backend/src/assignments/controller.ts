import type { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { z } from "zod";

const createAssignmentSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  type: z.enum(["CODE", "MCQ", "DOCUMENT"]),
  subjectId: z.string().min(1),
  dueDate: z.string().transform((str) => new Date(str)),
  testCases: z
    .array(
      z.object({
        input: z.string(),
        expectedOutput: z.string(),
        description: z.string().optional(),
      })
    )
    .optional(),
  mcqQuestions: z
    .array(
      z.object({
        question: z.string(),
        optionA: z.string(),
        optionB: z.string(),
        optionC: z.string(),
        optionD: z.string(),
        correctAnswer: z.enum(["A", "B", "C", "D"]),
        orderIndex: z.number(),
      })
    )
    .optional(),
});

export const assignmentController = {
  async createAssignment(req: Request, res: Response) {
    try {
      const input = createAssignmentSchema.parse(req.body);
      const userId = req.session.userId;

      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      // Verify user is a teacher for this subject
      const teacherSection = await prisma.teacherSection.findFirst({
        where: {
          teacherId: userId,
          subjectId: input.subjectId,
        },
      });

      if (!teacherSection) {
        return res.status(403).json({
          error:
            "You don't have permission to create assignments for this subject",
        });
      }

      // Create assignment with transaction
      const assignment = await prisma.$transaction(async (tx) => {
        const newAssignment = await tx.assignment.create({
          data: {
            title: input.title,
            description: input.description,
            type: input.type,
            subjectId: input.subjectId,
            dueDate: input.dueDate,
          },
        });

        // Create test cases if provided
        if (input.testCases && input.testCases.length > 0) {
          await tx.codeTestCase.createMany({
            data: input.testCases.map((tc, index) => ({
              assignmentId: newAssignment.id,
              input: tc.input,
              expectedOutput: tc.expectedOutput,
              description: tc.description,
            })),
          });
        }

        // Create MCQ questions if provided
        if (input.mcqQuestions && input.mcqQuestions.length > 0) {
          await tx.mCQQuestion.createMany({
            data: input.mcqQuestions.map((q) => ({
              assignmentId: newAssignment.id,
              question: q.question,
              optionA: q.optionA,
              optionB: q.optionB,
              optionC: q.optionC,
              optionD: q.optionD,
              correctAnswer: q.correctAnswer,
              orderIndex: q.orderIndex,
            })),
          });
        }

        return newAssignment;
      });

      // Fetch complete assignment with relations
      const completeAssignment = await prisma.assignment.findUnique({
        where: { id: assignment.id },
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
          codeTestCases: true,
          mcqQuestions: true,
        },
      });

      res.status(201).json(completeAssignment);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  },

  async listAssignments(req: Request, res: Response) {
    try {
      const userId = req.session.userId;
      const userRole = req.session.role;

      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      let assignments;

      if (userRole === "STUDENT") {
        // Get student's section
        const student = await prisma.student.findFirst({
          where: { userId },
          include: {
            section: {
              include: {
                subjects: {
                  include: {
                    assignments: {
                      include: {
                        subject: true,
                        submissions: {
                          where: { studentId: userId },
                        },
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

        // Flatten assignments from all subjects
        assignments = student.section.subjects.flatMap((subject) =>
          subject.assignments.map((assignment) => ({
            ...assignment,
            submission: assignment.submissions[0] || null,
          }))
        );
      } else if (userRole === "TEACHER") {
        // Get teacher's subjects
        const teacherSections = await prisma.teacherSection.findMany({
          where: { teacherId: userId },
          include: {
            subject: {
              include: {
                assignments: {
                  include: {
                    subject: true,
                    submissions: true,
                  },
                },
              },
            },
          },
        });

        assignments = teacherSections.flatMap((ts) => ts.subject.assignments);
      } else {
        // Admin/Coordinator - get all assignments
        assignments = await prisma.assignment.findMany({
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
            submissions: true,
          },
        });
      }

      res.json(assignments);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },

  async getAssignment(req: Request, res: Response) {
    try {
      const assignment = await prisma.assignment.findUnique({
        where: { id: req.params.id },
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
          codeTestCases: true,
          mcqQuestions: {
            orderBy: { orderIndex: "asc" },
          },
          submissions: {
            include: {
              student: {
                select: {
                  id: true,
                  email: true,
                  fullName: true,
                },
              },
            },
          },
        },
      });

      if (!assignment) {
        return res.status(404).json({ error: "Assignment not found" });
      }

      res.json(assignment);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },

  async updateAssignment(req: Request, res: Response) {
    try {
      const input = createAssignmentSchema.partial().parse(req.body);
      const userId = req.session.userId;

      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      // Verify ownership
      const assignment = await prisma.assignment.findUnique({
        where: { id: req.params.id },
        include: {
          subject: {
            include: {
              teacherSections: {
                where: { teacherId: userId },
              },
            },
          },
        },
      });

      if (!assignment) {
        return res.status(404).json({ error: "Assignment not found" });
      }

      if (
        assignment.subject.teacherSections.length === 0 &&
        req.session.role !== "ADMIN"
      ) {
        return res.status(403).json({
          error: "You don't have permission to update this assignment",
        });
      }

      const updated = await prisma.assignment.update({
        where: { id: req.params.id },
        data: {
          ...(input.title && { title: input.title }),
          ...(input.description && { description: input.description }),
          ...(input.dueDate && { dueDate: input.dueDate }),
        },
        include: {
          subject: true,
          codeTestCases: true,
          mcqQuestions: true,
        },
      });

      res.json(updated);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  },

  async deleteAssignment(req: Request, res: Response) {
    try {
      const userId = req.session.userId;

      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      // Verify ownership
      const assignment = await prisma.assignment.findUnique({
        where: { id: req.params.id },
        include: {
          subject: {
            include: {
              teacherSections: {
                where: { teacherId: userId },
              },
            },
          },
        },
      });

      if (!assignment) {
        return res.status(404).json({ error: "Assignment not found" });
      }

      if (
        assignment.subject.teacherSections.length === 0 &&
        req.session.role !== "ADMIN"
      ) {
        return res.status(403).json({
          error: "You don't have permission to delete this assignment",
        });
      }

      await prisma.assignment.delete({
        where: { id: req.params.id },
      });

      res.json({ success: true });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  },

  async getAssignmentTestCases(req: Request, res: Response) {
    try {
      const assignment = await prisma.assignment.findUnique({
        where: { id: req.params.id },
        include: {
          codeTestCases: true,
          mcqQuestions: true,
        },
      });

      if (!assignment) {
        return res.status(404).json({ error: "Assignment not found" });
      }

      // Return only test cases for code assignments
      if (assignment.type !== "CODE") {
        return res.status(400).json({ error: "This is not a code assignment" });
      }

      res.json({
        testCases: assignment.codeTestCases,
        type: assignment.type,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },
};
