// Direct test of MCQ evaluation service
const { PrismaClient } = require('@prisma/client');
const mcqService = require('./backend/src/services/mcq.service.ts').mcqService;
const submissionService = require('./backend/src/services/submission.service.ts').submissionService;

const prisma = new PrismaClient();

async function testDirectMCQ() {
  try {
    console.log('=== Direct MCQ Evaluation Test ===\n');

    // 1. Check for existing data
    const users = await prisma.user.findMany();
    console.log(`Found ${users.length} users`);

    if (users.length === 0) {
      console.log('❌ No users found. Cannot test without users.');
      console.log('Please create test data first via the UI.');
      return;
    }

    // Find a teacher and student
    const teacher = users.find(u => u.role === 'TEACHER') || users[0];
    const student = users.find(u => u.role === 'STUDENT') || users.find(u => u.id !== teacher.id);

    if (!student) {
      console.log('❌ No student found. Cannot test without a student.');
      return;
    }

    console.log(`✓ Teacher: ${teacher.fullName}`);
    console.log(`✓ Student: ${student.fullName}`);

    // 2. Check for subjects
    const subjects = await prisma.subject.findMany({
      include: { section: { include: { course: true } } }
    });

    if (subjects.length === 0) {
      console.log('❌ No subjects found. Cannot test without subjects.');
      return;
    }

    const subject = subjects[0];
    console.log(`✓ Subject: ${subject.name} (${subject.code})`);

    // 3. Create or find MCQ Assignment
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 7);

    // Try to find an existing MCQ assignment
    let assignment = await prisma.assignment.findFirst({
      where: {
        subjectId: subject.id,
        type: 'MCQ'
      },
      include: {
        mcqQuestions: true
      }
    });

    if (!assignment) {
      console.log('\n📝 Creating new MCQ assignment...');
      assignment = await prisma.assignment.create({
        data: {
          title: 'Test MCQ Quiz - Direct Test',
          description: 'Direct test of MCQ evaluation system',
          type: 'MCQ',
          subjectId: subject.id,
          dueDate: dueDate,
        }
      });

      // Add test questions
      const questions = [
        {
          question: 'What is 2 + 2?',
          optionA: '3',
          optionB: '4',
          optionC: '5',
          optionD: '6',
          correctAnswer: 'B',
          orderIndex: 0,
        },
        {
          question: 'What is the capital of France?',
          optionA: 'London',
          optionB: 'Berlin',
          optionC: 'Paris',
          optionD: 'Madrid',
          correctAnswer: 'C',
          orderIndex: 1,
        },
        {
          question: 'Which is a programming language?',
          optionA: 'HTML',
          optionB: 'CSS',
          optionC: 'JavaScript',
          optionD: 'SQL',
          correctAnswer: 'C',
          orderIndex: 2,
        }
      ];

      await prisma.mCQQuestion.createMany({
        data: questions.map(q => ({ ...q, assignmentId: assignment.id }))
      });

      console.log(`✓ Created assignment: ${assignment.title}`);
      console.log(`✓ Added ${questions.length} MCQ questions`);

      // Refresh to include questions
      assignment = await prisma.assignment.findUnique({
        where: { id: assignment.id },
        include: { mcqQuestions: true }
      });
    } else {
      console.log(`✓ Using existing assignment: ${assignment.title}`);
      console.log(`✓ Has ${assignment.mcqQuestions.length} questions`);
    }

    // 4. Test MCQ Evaluation
    console.log('\n🧪 Testing MCQ Evaluation...');

    const testAnswers = {
      [assignment.mcqQuestions[0].id]: 'B',  // Correct
      [assignment.mcqQuestions[1].id]: 'C',  // Correct
      [assignment.mcqQuestions[2].id]: 'A',  // Wrong
    };

    console.log(`\nTest answers:`);
    assignment.mcqQuestions.forEach(q => {
      const userAns = testAnswers[q.id];
      const correct = userAns === q.correctAnswer ? '✓' : '✗';
      console.log(`  ${correct} ${q.question}: ${userAns} (correct: ${q.correctAnswer})`);
    });

    // Call evaluation service directly
    const result = await mcqService.evaluateMCQSubmission(
      assignment.id,
      testAnswers
    );

    console.log('\n📊 Evaluation Result:');
    console.log(`  Correct: ${result.correct}/${result.total}`);
    console.log(`  Score: ${result.score.toFixed(2)}%`);
    console.log(`  Details:`, JSON.stringify(result.answers, null, 2));

    // 5. Test Submission Creation
    console.log('\n📤 Testing Submission Creation...');

    // Delete existing submission if any
    await prisma.submission.deleteMany({
      where: {
        assignmentId: assignment.id,
        studentId: student.id
      }
    });

    const content = JSON.stringify({ answers: testAnswers });
    const submission = await prisma.submission.create({
      data: {
        assignmentId: assignment.id,
        studentId: student.id,
        content: content,
        status: 'PENDING',
      }
    });

    console.log(`✓ Created submission: ${submission.id}`);
    console.log(`  Status: ${submission.status}`);

    // 6. Test Full Evaluation Flow
    console.log('\n🔄 Testing Full Evaluation Flow...');

    const fullResult = await submissionService.evaluateMCQSubmission(
      submission.id,
      testAnswers,
      assignment.id
    );

    console.log(`\n✅ Full Evaluation Result:`);
    console.log(`  Grade: ${fullResult.grade}`);
    console.log(`  Feedback: ${fullResult.feedback}`);
    console.log(`  Details:`, JSON.stringify(fullResult.details, null, 2));

    // 7. Verify Submission Update
    const finalSubmission = await prisma.submission.findUnique({
      where: { id: submission.id }
    });

    console.log('\n📋 Final Submission Status:');
    console.log(`  Status: ${finalSubmission.status}`);
    console.log(`  Grade: ${finalSubmission.grade}`);
    console.log(`  Feedback: ${finalSubmission.feedback}`);

    if (finalSubmission.status === 'EVALUATED') {
      console.log('\n✅ SUCCESS: MCQ evaluation is working correctly!');
      console.log(`   The submission status changed from PENDING to EVALUATED`);
      console.log(`   Expected score: 66.67% (2/3 correct)`);
      console.log(`   Actual score: ${finalSubmission.grade.toFixed(2)}%`);
    } else {
      console.log('\n❌ FAILURE: Submission status is still PENDING');
    }

  } catch (error) {
    console.error('\n❌ Test failed with error:', error);
    console.error(error.stack);
  } finally {
    await prisma.$disconnect();
  }
}

testDirectMCQ();