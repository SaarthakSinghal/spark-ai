# API Contracts

## Authentication

### POST /auth/signup
\`\`\`json
Request:
{
  "email": "user@example.com",
  "username": "username",
  "password": "securepassword",
  "fullName": "Full Name",
  "role": "STUDENT"
}

Response (201):
{
  "success": true,
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "role": "STUDENT"
  }
}

Response (400):
{
  "error": "Email or username already exists"
}
\`\`\`

### POST /auth/login
\`\`\`json
Request:
{
  "email": "user@example.com",
  "password": "securepassword"
}

Response (200):
{
  "success": true,
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "role": "STUDENT"
  }
}

Response (401):
{
  "error": "Invalid credentials"
}
\`\`\`

### POST /auth/mfa/verify
\`\`\`json
Request:
{
  "token": "123456"
}

Response (200):
{
  "success": true,
  "message": "MFA verified"
}

Response (401):
{
  "error": "Invalid MFA token"
}
\`\`\`

## Courses

### GET /courses
\`\`\`json
Response (200):
[
  {
    "id": "course-id",
    "code": "CS101",
    "name": "Introduction to Computer Science",
    "description": "...",
    "coordinatorId": "user-id"
  }
]
\`\`\`

### POST /courses
Requires: ADMIN or COORDINATOR role
\`\`\`json
Request:
{
  "code": "CS101",
  "name": "Introduction to Computer Science",
  "description": "..."
}

Response (201):
{
  "id": "course-id",
  "code": "CS101",
  "name": "Introduction to Computer Science"
}

Response (403):
{
  "error": "Forbidden"
}
\`\`\`

## Evaluation

### POST /evaluate/code/:submissionId
Requires: TEACHER or ADMIN role
\`\`\`json
Request:
{
  "language": "Python",
  "code": "def hello():\\n  return 'Hello'",
  "testCases": [
    {
      "input": "",
      "expectedOutput": "Hello"
    }
  ]
}

Response (200):
{
  "grade": 100,
  "feedback": "All tests passed",
  "details": {
    "passed": true,
    "score": 100,
    "totalTests": 1,
    "passedTests": 1,
    "output": "..."
  }
}

Response (400):
{
  "error": "Evaluation failed"
}
\`\`\`

### POST /evaluate/mcq/:submissionId
\`\`\`json
Request:
{
  "userAnswers": {
    "question-1": "A",
    "question-2": "C"
  },
  "assignmentId": "assignment-id"
}

Response (200):
{
  "grade": 100,
  "feedback": "Correct: 2/2. Score: 100%",
  "details": {
    "correct": 2,
    "total": 2,
    "score": 100,
    "answers": [...]
  }
}
\`\`\`
