// Test MCQ evaluation directly
import { PrismaClient } from "@prisma/client";
import { mcqService } from "./src/services/mcq.service";
import { submissionService } from "./src/services/submission.service";

const prisma = new PrismaClient();

async function testMCQ() {
  try {
    console.log("=== Testing MCQ Evaluation ===\n");

    // Check for existing data
    const users = await prisma.user.findMany();
    console.log(`Found ${users.length} users`);

    if (users.length === 0) {
      console.log("❌ No users found. Cannot test.");
      return;
    }

    const teacher = users.find(u => u.role === 'TEACHER') || users[0];
    const student = users.find(u => u.role === 'STUDENT') || users.find(u => u.id !== teacher.id);

    if (!student) {
      console.log("❌ No student found.");
      return;
    }

    console.log(`✓ Teacher: ${teacher.fullName}`);
    console.log(`✓ Student: ${student.fullName}`);

    const subjects = await prisma.subject.findMany();
    if (subjects.length === 0) {
      console.log("❌ No subjects found.");
      return;
    }

    const subject = subjects[0];
    console.log(`✓ Subject: ${subject.name}`);

    // Find or create MCQ assignment
    let assignment = await prisma.assignment.findFirst({
      where: { subjectId: subject.id, type: 'MCQ' },
      include: { mcqQuestions: true }
    });

    if (!assignment) {
      console.log("\n📝 Creating MCQ assignment...");
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 7);

      assignment = await prisma.assignment.create({
        data: {
          title: 'Test MCQ Quiz',
          description: 'Test assignment',
          type: 'MCQ',
          subjectId: subject.id,
          dueDate: dueDate,
        }
      });

      await prisma.mCQQuestion.createMany({
        data: [
          {
            assignmentId: assignment.id,
            question: 'What is 2 + 2?',
            optionA: '3',
            optionB: '4',
            optionC: '5',
            optionD: '6',
            correctAnswer: 'B',
            orderIndex: 0,
          },
          {
            assignmentId: assignment.id,
            question: 'What is the capital of France?',
            optionA: 'London',
            optionB: 'Berlin',
            optionC: 'Paris',
            optionD: 'Madrid',
            correctAnswer: 'C',
            orderIndex: 1,
          },
          {
            assignmentId: assignment.id,
            question: 'Which is a programming language?',
            optionA: 'HTML',
            optionB: 'CSS',
            optionC: 'JavaScript',
            optionD: 'SQL',
            correctAnswer: 'C',
            orderIndex: 2,
          }
        ]
      });

      assignment = await prisma.assignment.findUnique({
        where: { id: assignment.id },
        include: { mcqQuestions: true }
      });
    }

    console.log(`✓ Assignment: ${assignment.title}`);
    console.log(`✓ Questions: ${assignment.mcqQuestions.length}`);

    // Test answers (mark all questions, with some correct and some wrong)
    const testAnswers: Record<string, string> = {};
    assignment.mcqQuestions.forEach((question, index) => {
      // Mark as correct if odd index, wrong if even index (or use B for all)
      testAnswers[question.id] = 'B';  // Use 'B' as a test answer
    });

    console.log("\n📤 Submitting answers...");
    const content = JSON.stringify({ answers: testAnswers });

    // Delete existing submission if any
    await prisma.submission.deleteMany({
      where: {
        assignmentId: assignment.id,
        studentId: student.id
      }
    });

    const submission = await prisma.submission.create({
      data: {
        assignmentId: assignment.id,
        studentId: student.id,
        content: content,
        status: 'PENDING',
      }
    });

    console.log(`✓ Created submission: ${submission.id}`);

    // Evaluate
    console.log("\n🧪 Evaluating...");
    const result = await submissionService.evaluateMCQSubmission(
      submission.id,
      testAnswers,
      assignment.id
    );

    console.log("\n📊 Result:");
    console.log(`  Grade: ${result.grade.toFixed(2)}%`);
    console.log(`  Feedback: ${result.feedback}`);
    console.log(`  Details: ${JSON.stringify(result.details, null, 2)}`);

    // Check final status
    const final = await prisma.submission.findUnique({
      where: { id: submission.id }
    });

    console.log("\n📋 Final Status:");
    console.log(`  Status: ${final.status}`);
    console.log(`  Grade: ${final.grade}`);
    console.log(`  Feedback: ${final.feedback}`);

    if (final.status === 'EVALUATED' && final.grade === 66.67) {
      console.log("\n✅ SUCCESS! MCQ evaluation is working correctly!");
    } else {
      console.log("\n⚠️  Status or grade not as expected");
    }

  } catch (error) {
    console.error("\n❌ Error:", error);
  } finally {
    await prisma.$disconnect();
  }
}

testMCQ();