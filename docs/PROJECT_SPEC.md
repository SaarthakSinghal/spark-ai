# Spark LMS - Project Specification

## Overview

Spark LMS is a production-grade Learning Management System with AI-assisted evaluation capabilities. It enables educators to create assignments, manage submissions, and evaluate student work using automated code execution and intelligent MCQ grading.

## System Architecture

### Frontend
- Next.js 16 with React 19
- TypeScript for type safety
- Tailwind CSS styling
- Client-side auth context with session management

### Backend
- Express 5 with Node.js
- TypeScript
- Prisma ORM with PostgreSQL
- Custom auth system (argon2, sessions, MFA)
- Judge0 integration for code evaluation

### Services
- **Judge0**: Code compilation and execution
- **PostgreSQL**: Primary database
- **Redis**: Session storage (optional)

## Key Features

### Authentication
- Email/password signup and login
- Role-based access control (Admin, Coordinator, Teacher, Student)
- Multi-factor authentication (TOTP)
- Session-based authentication
- CSRF protection

### Course Management
- Coordinators create and manage courses
- Sections and subject assignment
- Teacher-subject mapping (1:1 per subject per section)

### Assignment Management
- Three types: Code, MCQ, Document
- Custom test cases for code assignments
- MCQ with multiple choice questions
- Due date enforcement

### Evaluation
- Automatic code execution via Judge0
- Support for 8+ programming languages
- Instant MCQ grading with answer key
- Submission status tracking

### Dashboards
- Role-specific dashboards with relevant metrics
- Assignment views and submission tracking
- Student grade tracking
- Teacher evaluation queue
- Coordinator overview

## Database Schema

### Core Tables
- Users (with roles)
- Courses
- Sections
- Subjects
- TeacherSection (subject assignment)
- Student (enrollment)
- Assignments
- Submissions
- MCQQuestion
- CodeTestCase

## API Endpoints

### Authentication
- POST /auth/signup
- POST /auth/login
- POST /auth/logout
- POST /auth/mfa/setup
- POST /auth/mfa/enable
- POST /auth/mfa/verify
- GET /auth/me

### Courses
- GET /courses
- POST /courses
- GET /courses/:id
- PUT /courses/:id
- DELETE /courses/:id

### Evaluation
- POST /evaluate/code/:submissionId
- POST /evaluate/mcq/:submissionId
- GET /evaluate/mcq/:assignmentId/questions
- POST /evaluate/mcq/:assignmentId/questions

## Testing

### Backend
- Jest with ts-jest
- Supertest for API testing
- Mocked Prisma for unit tests
- Test coverage target: 85%+

### Frontend
- Jest with React Testing Library
- Component testing
- Context testing
- Test coverage target: 80%+

## Deployment

### Environments
- Development: Local with Docker Compose
- Staging: Render/Railway (optional)
- Production: Vercel (frontend) + Render/Railway (backend)

### Infrastructure
- PostgreSQL managed database
- Docker containers for services
- Judge0 self-hosted or external API
- GitHub Actions CI/CD

## Performance Targets

- Page load: < 2s
- API response: < 500ms
- Code evaluation: < 10s
- Concurrent users: 1000+

## Security

- Argon2id password hashing
- HTTPS only in production
- CSRF protection on all mutations
- Rate limiting (100 req/15min per IP)
- Row-level security (optional with RLS)
- Regular security audits

## Future Enhancements

- [ ] Real-time collaboration
- [ ] Advanced analytics and reporting
- [ ] OAuth integration
- [ ] API documentation (Swagger)
- [ ] Mobile app
- [ ] Video submission support
- [ ] Plagiarism detection
- [ ] AI-powered feedback
\`\`\`
