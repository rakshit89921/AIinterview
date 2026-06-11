# InterviewAI — Backend API

Production-ready Node.js/Express backend for the InterviewAI platform. Provides JWT authentication, AI-powered interview sessions, answer evaluation, and resume analysis via OpenAI.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 20+ |
| Framework | Express.js 5 |
| Language | TypeScript 6 |
| Database | PostgreSQL |
| ORM | Prisma |
| AI | OpenAI API (GPT-4o) |
| Auth | JWT + bcrypt |
| Validation | Zod |
| File Upload | Multer + pdf-parse |
| Security | Helmet, CORS, express-rate-limit |

---

## Project Structure

```
backend/
├── prisma/
│   └── schema.prisma          # Database schema with all models
├── src/
│   ├── ai/
│   │   ├── ai.service.ts      # AI service (public API)
│   │   ├── openai.client.ts   # OpenAI client, retry logic, response parsing
│   │   └── prompts.ts         # All AI prompt templates
│   ├── config/
│   │   └── index.ts           # Config re-export
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── evaluation.controller.ts
│   │   ├── interview.controller.ts
│   │   └── resume.controller.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts      # JWT authentication middleware
│   │   ├── error.middleware.ts     # Global error handler + AppError + asyncHandler
│   │   └── validation.middleware.ts # Zod body/query validation helpers
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── interview.routes.ts
│   │   └── resume.routes.ts
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── evaluation.service.ts
│   │   ├── interview.service.ts
│   │   └── resume.service.ts
│   ├── utils/
│   │   ├── config.ts    # Zod-validated env config
│   │   ├── logger.ts    # Console logger utility
│   │   └── prisma.ts    # Prisma client singleton
│   ├── app.ts           # Express app setup (middleware, routes)
│   └── server.ts        # HTTP server, graceful shutdown
├── .env                 # Local environment variables (never commit)
├── .env.example         # Template for env vars
├── render.yaml          # Render deployment config
└── package.json
```

---

## Quick Start (Local Development)

### Prerequisites

- Node.js 20+
- PostgreSQL 14+
- OpenAI API key

### 1. Clone and install

```bash
cd backend
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` and fill in:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/interviewai"
JWT_SECRET="your-secret-at-least-32-chars"
OPENAI_API_KEY="sk-your-key-here"
```

### 3. Set up database

```bash
# Create database and run migrations
npm run db:push

# Or for production-style migrations
npm run db:migrate

# Generate Prisma client
npm run db:generate
```

### 4. Start development server

```bash
npm run dev
```

Server starts on `http://localhost:5000`

---

## API Reference

### Base URL
`http://localhost:5000/api`

### Authentication
All protected routes require: `Authorization: Bearer <token>`

---

### Auth Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | ❌ | Create account |
| POST | `/auth/login` | ❌ | Login and get JWT |
| GET | `/auth/me` | ✅ | Get current user |

#### POST `/auth/register`
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": { "id": "uuid", "name": "John Doe", "email": "john@example.com" },
    "token": "eyJ..."
  }
}
```

---

### Interview Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/interviews` | ✅ | Start new AI interview session |
| POST | `/interviews/custom` | ✅ | Start session with resume questions |
| GET | `/interviews` | ✅ | Get user's interview history |
| GET | `/interviews/analytics` | ✅ | Get performance analytics |
| GET | `/interviews/:id` | ✅ | Get specific session |
| POST | `/interviews/:id/answers` | ✅ | Submit an answer |
| POST | `/interviews/:id/evaluate` | ✅ | Evaluate all answers with AI |

#### POST `/interviews` — Start Interview
```json
{
  "role": "Frontend Developer",
  "difficulty": "Medium",
  "mode": "standard"
}
```

Available roles: `Frontend Developer`, `Backend Developer`, `Full Stack Developer`, `Data Scientist`, `DevOps Engineer`

Available difficulties: `Easy`, `Medium`, `Hard`

Available modes: `standard`, `behavioral`, `company_specific`

**Response:** Interview session with 5 AI-generated questions.

#### POST `/interviews/:id/answers` — Submit Answer
```json
{
  "questionId": "uuid",
  "content": "My answer to the question..."
}
```

#### POST `/interviews/:id/evaluate` — Evaluate Session

All questions must have answers before evaluating.

**Response:** Full session with per-question AI evaluations including:
- `technicalScore` (1-10)
- `communicationScore` (1-10)
- `depthScore` (1-10)
- `strengths[]`
- `weaknesses[]`
- `improvedAnswer`
- `improvementPlan[]`
- `overallScore` on the session

---

### Resume Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/resume/upload` | ✅ | Upload PDF resume, get personalized questions |

#### POST `/resume/upload`

Multipart form data:
- Field: `resume`
- Type: `application/pdf`
- Max size: 5MB

**Response:**
```json
{
  "success": true,
  "data": {
    "extractedText": "preview...",
    "personalizedQuestions": [
      {
        "question": "...",
        "why_this_question": "...",
        "category": "practical"
      }
    ]
  }
}
```

---

## Rate Limits

| Scope | Limit |
|-------|-------|
| General API | 100 req / 15 min |
| Auth endpoints | 10 req / 15 min |
| AI endpoints (resume) | 20 req / 15 min |

---

## Error Format

All errors return:
```json
{
  "success": false,
  "error": "Human-readable error message"
}
```

---

## Database Schema

```
User ──< InterviewSession ──< Question ──< Answer ──< Evaluation
```

All foreign key relationships have `onDelete: Cascade`.

---

## Deployment to Render

### Option 1: Using render.yaml (Recommended)

1. Push your repo to GitHub
2. Go to [render.com](https://render.com) → New → Blueprint
3. Connect your GitHub repository
4. Render reads `render.yaml` and provisions everything automatically
5. Set secrets in the Render dashboard:
   - `OPENAI_API_KEY` → your OpenAI key
   - `CORS_ORIGIN` → your frontend URL (e.g. `https://interviewai.vercel.app`)

### Option 2: Manual Setup

1. Create a **PostgreSQL** database on Render (free tier available)
2. Create a **Web Service** with:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install && npx prisma generate && npm run build`
   - **Start Command:** `npx prisma migrate deploy && node dist/server.js`
3. Add environment variables from `.env.example`

### Production Checklist

- [ ] `NODE_ENV=production`
- [ ] Strong `JWT_SECRET` (64+ random chars)
- [ ] `CORS_ORIGIN` set to exact frontend domain
- [ ] `OPENAI_API_KEY` set
- [ ] `DATABASE_URL` pointing to production DB
- [ ] Prisma migrations applied: `npx prisma migrate deploy`

---

## Scripts

```bash
npm run dev          # Start dev server with hot reload
npm run build        # Compile TypeScript to /dist
npm run start        # Start production server
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema to DB (dev only)
npm run db:migrate   # Create + run migration
npm run db:studio    # Open Prisma Studio (visual DB browser)
npm run db:seed      # Seed database with sample data
```

---

## Security Features

- 🔐 **JWT** authentication with expiry
- 🔒 **bcrypt** password hashing (cost factor 12)
- 🛡️ **Helmet** HTTP security headers
- 🌐 **CORS** restricted to allowed origins
- 🚦 **Rate limiting** on all routes, stricter on auth
- ✅ **Zod** validation on all request bodies
- 🤖 **AI injection protection** — JSON is parsed and validated before storing
- 🏭 **Production error handling** — stack traces hidden in production

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No | Server port (default: 5000) |
| `NODE_ENV` | No | `development` / `production` / `test` |
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `JWT_SECRET` | ✅ | Secret for signing JWTs (32+ chars) |
| `JWT_EXPIRES_IN` | No | Token expiry (default: `7d`) |
| `OPENAI_API_KEY` | ✅ | OpenAI API key |
| `OPENAI_MODEL` | No | Model to use (default: `gpt-4o`) |
| `CORS_ORIGIN` | No | Allowed frontend origin (default: `http://localhost:3000`) |
| `MAX_FILE_SIZE` | No | Max upload size in bytes (default: 5MB) |
