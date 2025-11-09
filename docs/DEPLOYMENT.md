# Deployment Guide

## Prerequisites

- Docker & Docker Compose
- Node.js 20+
- PostgreSQL 14+
- Vercel account (for frontend)
- Render/Railway account (for backend)

## Local Development with Docker

### Setup
\`\`\`bash
# Clone repository
git clone <repo-url>
cd spark-lms

# Create environment file
cp backend/.env.example backend/.env
# Update backend/.env with your settings

# Start all services
cd infra
docker-compose up -d

# Run migrations
docker-compose exec backend npm run db:migrate

# Seed database
docker-compose exec backend npm run db:seed
\`\`\`

### Services
- Frontend: http://localhost:3000
- Backend: http://localhost:3001
- Judge0: http://localhost:2358
- PostgreSQL: localhost:5432

### Stopping Services
\`\`\`bash
docker-compose down
\`\`\`

## Production Deployment

### Frontend (Vercel)

1. **Push to GitHub**
\`\`\`bash
git push origin main
\`\`\`

2. **Deploy to Vercel**
\`\`\`bash
vercel deploy --prod
\`\`\`

3. **Environment Variables**
   - NEXT_PUBLIC_API_URL: https://api.yourdomain.com

### Backend (Render/Railway)

1. **Render Deployment**
   - Connect GitHub repository
   - Select \`backend\` directory
   - Set Node environment
   - Add environment variables:
     - DATABASE_URL
     - SESSION_SECRET
     - JUDGE0_API_URL
     - NODE_ENV=production

2. **Database Setup**
   - Use managed PostgreSQL (Render/Railway provides)
   - Or use external provider (Supabase, Neon)

3. **Run Migrations**
\`\`\`bash
npm run db:migrate
npm run db:seed  # Optional: seed initial data
\`\`\`

### Judge0 Deployment

Option 1: Self-hosted (Docker)
\`\`\`bash
docker run -d \\
  -p 2358:2358 \\
  --name judge0 \\
  judge0/judge0:latest
\`\`\`

Option 2: Use external Judge0 API
- Visit https://api.judge0.com
- Get API key
- Set JUDGE0_API_URL in backend env

## CI/CD Pipeline

GitHub Actions automatically:
1. Runs tests on push to main/develop
2. Builds both frontend and backend
3. Deploys frontend to Vercel
4. Deploys backend to Render/Railway

### Required Secrets (GitHub Settings)
- VERCEL_TOKEN
- VERCEL_ORG_ID
- VERCEL_PROJECT_ID
- DEPLOY_WEBHOOK (for backend deployment)

## Monitoring

### Backend Health
\`\`\`bash
curl https://api.yourdomain.com/health
\`\`\`

### Database Backups
Set up automatic backups with your database provider

### Logs
- Frontend: Vercel dashboard
- Backend: Render/Railway dashboard
- Database: Provider's monitoring

## Security Checklist

- [ ] Change all default passwords
- [ ] Enable HTTPS
- [ ] Set up CORS properly
- [ ] Enable database encryption
- [ ] Configure firewall rules
- [ ] Set strong SESSION_SECRET
- [ ] Enable rate limiting
- [ ] Set up monitoring/alerts
- [ ] Regular security updates
- [ ] Database backups enabled

## Troubleshooting

### Backend won't start
\`\`\`bash
# Check logs
docker-compose logs backend

# Verify database connection
docker-compose exec backend npm run db:migrate
\`\`\`

### Judge0 timeout
- Increase RUN_TIMEOUT in docker-compose.yml
- Check memory limits
- Monitor server resources

### Frontend deployment fails
- Check build logs in Vercel dashboard
- Verify environment variables
- Ensure API_URL is correct
\`\`\`
