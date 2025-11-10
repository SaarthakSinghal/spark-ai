import { prisma } from "../lib/prisma";

export interface MCQEvaluationResult {
  correct: number
  total: number
  score: number
  answers: Array<{
    questionId: string
    userAnswer: string
    correctAnswer: string
    isCorrect: boolean
  }>
}

export const mcqService = {
  async evaluateMCQSubmission(assignmentId: string, userAnswers: Record<string, string>): Promise<MCQEvaluationResult> {
    console.log(`[MCQ-SERVICE] Evaluating MCQ submission for assignment ${assignmentId}`);

    // Fetch all MCQ questions for this assignment
    const questions = await prisma.mCQQuestion.findMany({
      where: { assignmentId },
    })

    console.log(`[MCQ-SERVICE] Fetched ${questions.length} questions`);

    let correctCount = 0
    const answers = []

    for (const question of questions) {
      const userAnswer = userAnswers[question.id] || ""
      const isCorrect = userAnswer === question.correctAnswer

      console.log(`[MCQ-SERVICE] Question ${question.id}: user answered "${userAnswer}", correct is "${question.correctAnswer}", isCorrect: ${isCorrect}`);

      if (isCorrect) correctCount++

      answers.push({
        questionId: question.id,
        userAnswer,
        correctAnswer: question.correctAnswer,
        isCorrect,
      })
    }

    const total = questions.length
    const score = (correctCount / total) * 100

    console.log(`[MCQ-SERVICE] Evaluation complete: ${correctCount}/${total} correct, score: ${score}`);

    return {
      correct: correctCount,
      total,
      score,
      answers,
    }
  },

  async createMCQAssignment(
    assignmentId: string,
    questions: Array<{
      question: string
      optionA: string
      optionB: string
      optionC: string
      optionD: string
      correctAnswer: string
    }>,
  ) {
    return Promise.all(
      questions.map((q, index) =>
        prisma.mCQQuestion.create({
          data: {
            assignmentId,
            question: q.question,
            optionA: q.optionA,
            optionB: q.optionB,
            optionC: q.optionC,
            optionD: q.optionD,
            correctAnswer: q.correctAnswer,
            orderIndex: index,
          },
        }),
      ),
    )
  },

  async getMCQQuestions(assignmentId: string) {
    return prisma.mCQQuestion.findMany({
      where: { assignmentId },
      orderBy: { orderIndex: "asc" },
      select: {
        id: true,
        question: true,
        optionA: true,
        optionB: true,
        optionC: true,
        optionD: true,
        // Don't return correctAnswer in student view
      },
    })
  },

  async getMCQQuestionsWithAnswers(assignmentId: string) {
    return prisma.mCQQuestion.findMany({
      where: { assignmentId },
      orderBy: { orderIndex: "asc" },
    })
  },
}
