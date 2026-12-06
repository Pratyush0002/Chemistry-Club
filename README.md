# Chemistry Club — By Anuj Sir

An integrated Next.js + Tailwind CSS learning platform for **Chemistry Club (By Anuj Sir)** featuring:
- **Study Material Section**: Notes, Interactive Quizzes, and Question Papers.
- **Teacher Dashboard (`/teacher`)**: Upload Notes/Quizzes/Papers, analyze class & question accuracy, check student quiz & paper submissions, provide verified Right Answers & feedback, and release results.
- **Student Dashboard (`/student`)**: Access all uploaded Study Materials after login, attempt timed quizzes, submit paper answer sheets, and view checked scores, right answers, and teacher feedback.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.
Without `DATABASE_URL`, local data persists automatically in `.data/chemistry-club.json`.

## Deploying on Vercel

1. Push this repository to GitHub/GitLab/Bitbucket and import it in [Vercel](https://vercel.com/new).
2. In your Vercel project dashboard, go to **Storage -> Create Database -> Neon (Postgres)** (or Supabase Postgres) and connect it to the project. Vercel automatically injects `DATABASE_URL` / `POSTGRES_URL`, and Chemistry Club auto-creates all tables and seeds the initial Teacher & sample materials on first request.
3. Add these Environment Variables in **Vercel Project Settings -> Environment Variables**:
   - `JWT_SECRET` (any long random secret string)
   - `TEACHER_EMAIL` (default: `anuj@chemistryclub.in`)
   - `TEACHER_PASSWORD` (set your secure password)
   - `TEACHER_ACCESS_CODE` (code required to register extra teachers, default: `ANUJ-SIR-CLUB`)
4. Click **Deploy**.
