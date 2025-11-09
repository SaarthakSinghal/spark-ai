# Evaluation System Guide

## Judge0 Integration

Judge0 is used for automatic code evaluation.

### Setup

1. Install Judge0 locally via Docker:
\`\`\`bash
docker run -d \
  -p 2358:2358 \
  --name judge0 \
  judge0/judge0:latest
\`\`\`

2. Update backend .env:
\`\`\`
JUDGE0_API_URL=http://localhost:2358
JUDGE0_API_KEY=your-api-key-if-needed
\`\`\`

### Supported Languages
- C (50)
- C++ (54)
- Java (62)
- Python (71)
- JavaScript (63)
- TypeScript (74)
- Go (60)
- Rust (73)

### Code Evaluation Flow
1. Teacher creates assignment with test cases
2. Student submits code
3. Backend sends to Judge0 with each test case
4. Results compiled and scored

## MCQ Auto-Grading

MCQ assignments are auto-graded by comparing student answers to answer key.

### API Endpoints

### Code Evaluation
- POST /evaluate/code/:submissionId
  - language: string (must match Judge0 supported languages)
  - code: string (source code)
  - testCases: Array<{input, expectedOutput}>
  - Returns: score (0-100), feedback, details

### MCQ Evaluation
- POST /evaluate/mcq/:submissionId
  - userAnswers: Record<questionId, answer>
  - assignmentId: string
  - Returns: score (0-100), feedback, answer breakdown

- GET /evaluate/mcq/:assignmentId/questions
  - Returns questions without correct answers (student view)

- POST /evaluate/mcq/:assignmentId/questions (Teacher only)
  - questions: Array of MCQ questions with correct answers
\`\`\`
