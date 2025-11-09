# Backend Setup Guide

## Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Docker (optional, for Judge0)

## Installation

1. Navigate to backend directory:
\`\`\`bash
cd backend
\`\`\`

2. Install dependencies:
\`\`\`bash
npm install
\`\`\`

3. Set up environment variables:
\`\`\`bash
cp .env.example .env
\`\`\`

4. Update .env with your actual database URL and secrets.

5. Initialize database:
\`\`\`bash
npx prisma migrate deploy
npx npm run db:seed
\`\`\`

6. Start development server:
\`\`\`bash
npm run dev
\`\`\`

## Database Schema

The schema includes:
- Users (Admin, Coordinator, Teacher, Student roles)
- Courses and Sections
- Subjects with Teacher assignments
- Assignments (CODE, MCQ, DOCUMENT types)
- Submissions with status tracking

## Authentication

Custom auth system with:
- Argon2id password hashing
- Session-based authentication
- MFA support (TOTP)
- Role-based access control
- CSRF protection
- Rate limiting

## API Endpoints

### Auth
- POST /auth/signup
- POST /auth/login
- POST /auth/logout
- POST /auth/mfa/setup
- POST /auth/mfa/enable
- POST /auth/mfa/verify
- GET /auth/me

### Courses
- GET /courses
- GET /courses/:id
- POST /courses
- PUT /courses/:id
- DELETE /courses/:id

See api_contracts.md for complete API documentation.
