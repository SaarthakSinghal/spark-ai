# Testing Guide

## Backend Testing

### Setup
\`\`\`bash
cd backend
npm install
\`\`\`

### Running Tests
\`\`\`bash
npm test              # Run all tests
npm run test:watch   # Run tests in watch mode
npm run test:coverage # Generate coverage report
\`\`\`

### Test Structure
- Auth service tests: \`src/__tests__/auth.service.test.ts\`
- Judge0 integration tests: \`src/__tests__/judge0.service.test.ts\`
- MCQ service tests: \`src/__tests__/mcq.service.test.ts\`

### Database Seeding
\`\`\`bash
npm run db:seed  # Seed test data
\`\`\`

Test credentials after seeding:
- Admin: admin@spark.com / Admin@123
- Coordinator: coordinator@spark.com / Coordinator@123
- Teacher: teacher1@spark.com / Teacher@123
- Student: student1@spark.com / Student@123

## Frontend Testing

### Setup
\`\`\`bash
npm install
\`\`\`

### Running Tests
\`\`\`bash
npm test              # Run all tests
npm run test:watch   # Run tests in watch mode
npm run test:coverage # Generate coverage report
\`\`\`

### Test Structure
- Auth context tests: \`__tests__/auth-context.test.tsx\`
- Component tests: \`__tests__/components/**/*.test.tsx\`

### Coverage Goals
- Auth: 90%+
- Services: 85%+
- Components: 80%+
- Overall: 85%+

## Integration Testing

For end-to-end testing:
1. Start backend: \`cd backend && npm run dev\`
2. Start frontend: \`npm run dev\`
3. Run tests against http://localhost:3000
\`\`\`
