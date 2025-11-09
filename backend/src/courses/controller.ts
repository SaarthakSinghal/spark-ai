import type { Request, Response } from "express"
import { PrismaClient } from "@prisma/client"
import { z } from "zod"

const prisma = new PrismaClient()

const createCourseSchema = z.object({
  code: z.string().min(1),
  name: z.string().min(1),
  description: z.string().optional(),
})

export const courseController = {
  async createCourse(req: Request, res: Response) {
    try {
      const input = createCourseSchema.parse(req.body)
      const userId = req.session.userId

      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" })
      }

      const course = await prisma.course.create({
        data: {
          code: input.code,
          name: input.name,
          description: input.description,
          coordinatorId: userId,
        },
      })

      res.status(201).json(course)
    } catch (err: any) {
      res.status(400).json({ error: err.message })
    }
  },

  async listCourses(req: Request, res: Response) {
    try {
      const courses = await prisma.course.findMany({
        include: { coordinator: true },
      })
      res.json(courses)
    } catch (err: any) {
      res.status(500).json({ error: err.message })
    }
  },

  async getCourse(req: Request, res: Response) {
    try {
      const course = await prisma.course.findUnique({
        where: { id: req.params.id },
        include: {
          coordinator: true,
          sections: {
            include: { subjects: true },
          },
        },
      })

      if (!course) {
        return res.status(404).json({ error: "Course not found" })
      }

      res.json(course)
    } catch (err: any) {
      res.status(500).json({ error: err.message })
    }
  },

  async updateCourse(req: Request, res: Response) {
    try {
      const input = createCourseSchema.parse(req.body)
      const course = await prisma.course.update({
        where: { id: req.params.id },
        data: input,
      })
      res.json(course)
    } catch (err: any) {
      res.status(400).json({ error: err.message })
    }
  },

  async deleteCourse(req: Request, res: Response) {
    try {
      await prisma.course.delete({
        where: { id: req.params.id },
      })
      res.json({ success: true })
    } catch (err: any) {
      res.status(400).json({ error: err.message })
    }
  },
}
