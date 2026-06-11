# 🧠 InterviewAI — AI-Powered Mock Interview Platform

A production-ready SaaS-style AI mock interview platform where users select a job role, answer AI-generated questions, receive detailed evaluation, and get a personalized improvement plan.

![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Express](https://img.shields.io/badge/Express-4-green?logo=express)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?logo=postgresql)
![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4o-412991?logo=openai)

---

## ✨ Features

- **AI-Generated Questions** — Tailored to role, difficulty, and company
- **Real-Time Evaluation** — Technical, communication, and depth scoring
- **Multiple Interview Modes** — Standard, Behavioral (STAR), Company-Specific
- **Resume Analysis** — Upload PDF for personalized questions
- **Performance Analytics** — Charts, trends, and score tracking
- **PDF Reports** — Download detailed interview reports
- **Dark/Light Mode** — Premium UI with smooth animations
- **JWT Authentication** — Secure signup/login with bcrypt

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, TypeScript, TailwindCSS, Framer Motion |
| Backend | Express.js, TypeScript, Prisma ORM |
| Database | PostgreSQL (Neon/Supabase) |
| AI | OpenAI GPT-4o |
| Auth | JWT + bcrypt |
| Charts | Recharts |
| PDF | jspdf + html2canvas |

---

## 📁 Project Structure

```
InterviewAI/
├── frontend/          # Next.js 14 App Router
│   ├── src/
│   │   ├── app/       # Pages & layouts
│   │   ├── components/# UI components
│   │   ├── contexts/  # React contexts
│   │   ├── lib/       # API client, utilities
│   │   └── types/     # TypeScript interfaces
│   └── ...
├── backend/           # Express TypeScript API
│   ├── src/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── middleware/
│   │   ├── ai/        # OpenAI integration
│   │   ├── routes/
│   │   └── utils/
│   ├── prisma/        # Database schema
│   └── ...
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database (local or [Neon](https://neon.tech))
- OpenAI API key

### 1. Clone and Install

```bash
git clone https://github.com/yourusername/InterviewAI.git
cd InterviewAI

# Install backend
cd backend
npm install

# Install frontend
cd ../frontend
npm install
```

### 2. Environment Setup

**Backend** — Create `backend/.env`:

```env
PORT=5000
NODE_ENV=development
DATABASE_URL="postgresql://username:password@localhost:5432/interviewai?schema=public"
JWT_SECRET="your-super-secret-jwt-key-min-10-chars"
JWT_EXPIRES_IN="7d"
OPENAI_API_KEY="sk-your-openai-api-key"
OPENAI_MODEL="gpt-4o"
CORS_ORIGIN="http://localhost:3000"
MAX_FILE_SIZE=5242880
```

**Frontend** — Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 3. Database Setup

```bash
cd backend
npx prisma generate
npx prisma db push
```

### 4. Run Development Servers

```bash
# Terminal 1 — Backend
cd backend
npm run dev

# Terminal 2 — Frontend
cd frontend
npm run dev
```

Visit **http://localhost:3000** 🎉

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| POST | `/api/interviews` | Create interview session |
| GET | `/api/interviews` | List user sessions |
| GET | `/api/interviews/:id` | Get session details |
| POST | `/api/interviews/:id/answers` | Save answer |
| POST | `/api/interviews/:id/evaluate` | Evaluate all answers |
| GET | `/api/interviews/analytics` | Get analytics data |
| POST | `/api/resume/upload` | Upload & analyze resume |

---

## 🌐 Deployment

### Frontend → Vercel

```bash
cd frontend
npx vercel
```

Set environment variable: `NEXT_PUBLIC_API_URL=https://your-backend.onrender.com/api`

### Backend → Render

1. Create a new Web Service on [Render](https://render.com)
2. Set build command: `npm install && npx prisma generate && npm run build`
3. Set start command: `npm start`
4. Add all environment variables from `.env`

### Database → Neon

1. Create a database on [Neon](https://neon.tech)
2. Copy the connection string to `DATABASE_URL`
3. Run `npx prisma db push`

---

## 📄 License

MIT License. Built with ❤️ for developers.
