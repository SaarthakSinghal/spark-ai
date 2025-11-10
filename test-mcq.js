// Simple test script to verify MCQ evaluation
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testMCQ() {
  try {
    console.log('=== Testing MCQ Evaluation ===\n');

    // 1. Check for existing data
    const users = await prisma.user.findMany();
    console.log(`Found ${users.length} users in database`);

    if (users.length === 0) {
      console.log('No users found. Please create test data first.');
      return;
    }

    // Find a teacher
    const teacher = users.find(u => u.role === 'TEACHER') || users[0];
    console.log(`Using teacher: ${teacher.fullName} (${teacher.email})`);

    // 2. Check for subjects
    const subjects = await prisma.subject.findMany({
      include: { section: { include: { course: true } } }
    });

    if (subjects.length === 0) {
      console.log('No subjects found. Please create test data first.');
      return;
    }

    const subject = subjects[0];
    console.log(`Using subject: ${subject.name} (${subject.code})`);

    // 3. Create MCQ Assignment
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 7);

    const assignment = await prisma.assignment.create({
      data: {
        title: 'Test MCQ Quiz',
        description: 'A test MCQ assignment to verify evaluation',
        type: 'MCQ',
        subjectId: subject.id,
        dueDate: dueDate,
      }
    });
    console.log(`\nCreated MCQ assignment: ${assignment.title} (${assignment.id})`);

    // 4. Add MCQ Questions
    const questions = [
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
    ];

    await prisma.mCQQuestion.createMany({ data: questions });
    console.log(`Added ${questions.length} MCQ questions`);

    // 5. Find a student
    const student = users.find(u => u.role === 'STUDENT') || users.find(u => u.role !== 'TEACHER');
    if (!student) {
      console.log('No student found. Please create a student user.');
      return;
    }
    console.log(`\nUsing student: ${student.fullName} (${student.email})`);

    // 6. Submit MCQ Answers
    const answers = {
      [questions[0].id]: 'B',  // Correct
      [questions[1].id]: 'C',  // Correct
      [questions[2].id]: 'A',  // Wrong
    };

    console.log(`\nSubmitting answers:`);
    Object.entries(answers).forEach(([qId, ans]) => {
      console.log(`  Question ${qId}: ${ans}`);
    });

    const content = JSON.stringify({ answers });
    console.log(`Content: ${content}`);

    // Create submission
    const submission = await prisma.submission.create({
      data: {
        assignmentId: assignment.id,
        studentId: student.id,
        content: content,
        status: 'PENDING',
      }
    });

    console.log(`\nCreated submission: ${submission.id}`);
    console.log(`Status: ${submission.status}`);

    // 7. Trigger evaluation (this is what the route does)
    const { submissionService } = require('./backend/src/services/submission.service.js');

    console.log('\n=== Starting MCQ Evaluation ===');
    const result = await submissionService.evaluateMCQSubmission(
      submission.id,
      answers,
      assignment.id
    );

    console.log('\n=== Evaluation Result ===');
    console.log(`Grade: ${result.grade}`);
    console.log(`Feedback: ${result.feedback}`);
    console.log(`Details:`, JSON.stringify(result.details, null, 2));

    // 8. Check final submission status
    const finalSubmission = await prisma.submission.findUnique({
      where: { id: submission.id }
    });

    console.log('\n=== Final Submission Status ===');
    console.log(`Status: ${finalSubmission.status}`);
    console.log(`Grade: ${finalSubmission.grade}`);
    console.log(`Feedback: ${finalSubmission.feedback}`);

    console.log('\n=== Test Complete ===');
    console.log(`Expected score: 66.67% (2/3 correct)`);

  } catch (error) {
    console.error('Test failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testMCQ();