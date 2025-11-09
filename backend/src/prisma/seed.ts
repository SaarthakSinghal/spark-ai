import { PrismaClient, type UserRole } from "@prisma/client"
import { hashPassword } from "../auth/hash.js"

const prisma = new PrismaClient()

async function main() {
  console.log("Seeding database...")

  // Clear existing data
  await prisma.submission.deleteMany()
  await prisma.codeTestCase.deleteMany()
  await prisma.mcqQuestion.deleteMany()
  await prisma.assignment.deleteMany()
  await prisma.teacherSection.deleteMany()
  await prisma.student.deleteMany()
  await prisma.subject.deleteMany()
  await prisma.section.deleteMany()
  await prisma.course.deleteMany()
  await prisma.user.deleteMany()

  // Create admin user
  const admin = await prisma.user.create({
    data: {
      email: "admin@spark.com",
      username: "admin",
      passwordHash: await hashPassword("Admin@123"),
      fullName: "Admin User",
      role: "ADMIN" as UserRole,
    },
  })

  // Create coordinator user
  const coordinator = await prisma.user.create({
    data: {
      email: "coordinator@spark.com",
      username: "coordinator",
      passwordHash: await hashPassword("Coordinator@123"),
      fullName: "Coordinator User",
      role: "COORDINATOR" as UserRole,
    },
  })

  // Create teacher users
  const teacher1 = await prisma.user.create({
    data: {
      email: "teacher1@spark.com",
      username: "teacher1",
      passwordHash: await hashPassword("Teacher@123"),
      fullName: "Teacher One",
      role: "TEACHER" as UserRole,
    },
  })

  // Create student users
  const student1 = await prisma.user.create({
    data: {
      email: "student1@spark.com",
      username: "student1",
      passwordHash: await hashPassword("Student@123"),
      fullName: "Student One",
      role: "STUDENT" as UserRole,
    },
  })

  // Create course
  const course = await prisma.course.create({
    data: {
      code: "CS101",
      name: "Introduction to Computer Science",
      description: "Learn the basics of computer science",
      coordinatorId: coordinator.id,
    },
  })

  // Create section
  const section = await prisma.section.create({
    data: {
      code: "A",
      courseId: course.id,
    },
  })

  // Create subject
  const subject = await prisma.subject.create({
    data: {
      code: "PROG101",
      name: "Programming Fundamentals",
      sectionId: section.id,
    },
  })

  // Assign teacher to subject
  await prisma.teacherSection.create({
    data: {
      teacherId: teacher1.id,
      subjectId: subject.id,
    },
  })

  // Enroll student
  await prisma.student.create({
    data: {
      userId: student1.id,
      sectionId: section.id,
    },
  })

  // Create assignment
  const assignment = await prisma.assignment.create({
    data: {
      title: "Python Basics",
      description: "Write a simple Python program",
      type: "CODE",
      subjectId: subject.id,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    },
  })

  // Create test cases
  await prisma.codeTestCase.create({
    data: {
      assignmentId: assignment.id,
      input: "5",
      expectedOutput: "Hello 5",
      description: "Test with 5",
    },
  })

  console.log("Database seeded successfully!")
  console.log("\nTest accounts:")
  console.log("Admin: admin@spark.com / Admin@123")
  console.log("Coordinator: coordinator@spark.com / Coordinator@123")
  console.log("Teacher: teacher1@spark.com / Teacher@123")
  console.log("Student: student1@spark.com / Student@123")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
