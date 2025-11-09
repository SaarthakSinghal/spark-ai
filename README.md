# Spark AI - Intelligent Learning Management System

An AI-powered Learning Management System (LMS) with advanced features for course management, assignment evaluation, and student tracking.

## Features

- **AI-Powered Code Evaluation**: Automated assessment of programming assignments with test case validation
- **Multi-Modal Assignment Support**: Support for code assignments, MCQs, and document submissions
- **Multi-Factor Authentication (MFA)**: Secure user authentication with TOTP-based 2FA
- **Role-Based Access Control**: Support for students, teachers, and course coordinators
- **Course Management**: Organize courses, sections, and subjects with hierarchical structure
- **Assignment Creation & Distribution**: Create and distribute various types of assignments
- **Real-time Submission Tracking**: Track submission status and grades
- **Session Management**: Secure session handling with CSRF protection
- **Rate Limiting**: API rate limiting to prevent abuse

## Tech Stack

### Frontend
- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- Vercel Analytics

### Backend
- Express.js
- Prisma ORM
- SQLite Database
- Express Session
- CSRF Protection
- Rate Limiting

### AI & Evaluation
- Automated code execution
- Test case validation
- Multi-language support

## Getting Started

### Prerequisites
- Node.js 18+
- pnpm (recommended)

### Installation

1. **Install dependencies**
```bash
# Install root dependencies
pnpm install

# Install backend dependencies
cd backend
pnpm install
```

2. **Set up the database**
```bash
cd backend
npx prisma migrate dev --name init
```

3. **Run the development servers**

Terminal 1 - Backend:
```bash
cd backend
pnpm dev
```

Terminal 2 - Frontend:
```bash
pnpm dev
```

The frontend will be available at `http://localhost:3001` (port 3000 is occupied by the backend)
The backend API will be available at `http://localhost:3002`

## API Endpoints

### Authentication
- `POST /auth/signup` - Register a new user
- `POST /auth/login` - User login
- `POST /auth/verify-mfa` - Verify MFA token
- `POST /auth/logout` - User logout
- `GET /auth/csrf-token` - Get CSRF token
- `GET /auth/me` - Get current user

### MFA
- `POST /auth/setup-mfa` - Generate MFA secret
- `POST /auth/enable-mfa` - Enable MFA for user

### Courses
- `GET /courses` - Get all courses
- `POST /courses` - Create a new course
- `GET /courses/:id` - Get course by ID
- `PUT /courses/:id` - Update course
- `DELETE /courses/:id` - Delete course

### Assignments
- `GET /assignments` - Get assignments
- `POST /assignments` - Create assignment
- `GET /assignments/:id` - Get assignment by ID
- `PUT /assignments/:id` - Update assignment
- `DELETE /assignments/:id` - Delete assignment

### Submissions
- `POST /submissions` - Submit assignment
- `GET /submissions/:id` - Get submission by ID
- `GET /submissions/student/:studentId` - Get student submissions

### Evaluation
- `POST /evaluate/code` - Evaluate code submission
- `POST /evaluate/mcq` - Evaluate MCQ submission
- `GET /evaluate/results/:submissionId` - Get evaluation results

## Database Schema

The application uses the following main models:
- **User**: User accounts with authentication data
- **Course**: Course information
- **Section**: Course sections
- **Subject**: Subjects within sections
- **Assignment**: Assignments for subjects
- **Submission**: Student submissions
- **Student**: Student enrollment data
- **TeacherSection**: Teacher assignments
- **MCQQuestion**: Multiple choice questions for assignments
- **CodeTestCase**: Test cases for code evaluations

## System Architecture

### User Roles
- **Student**: Enroll in sections, submit assignments, view grades
- **Teacher**: Create assignments, evaluate submissions, manage subjects
- **Coordinator**: Manage courses, sections, and overall course structure

### AI Evaluation System
- **Code Assignments**: Automatic execution and validation against test cases
- **MCQ Assignments**: Automated grading based on correct answers
- **Document Submissions**: Manual review and feedback system

## Security Features

- Password hashing with Argon2
- CSRF protection
- Rate limiting (100 requests per 15 minutes)
- Session-based authentication
- MFA support with TOTP
- CORS configuration
- Input validation with Zod

## License

MIT
