import fs from "node:fs";
import path from "node:path";
import { Pool } from "pg";
import { createSeedState } from "./seed";
import type {
  DatabaseState,
  PaperSubmission,
  QuestionPaper,
  Quiz,
  QuizAttempt,
  StoredFile,
  StudyNote,
  User,
} from "./types";

export type StorageMode = "postgres" | "file" | "memory";

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "chemistry-club.json");

declare global {
  var __ccPool: Pool | undefined;
  var __ccPgInitialized: boolean | undefined;
  var __ccMemoryState: DatabaseState | undefined;
}

function getConnectionString(): string | undefined {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    undefined
  );
}

export function getStorageMode(): StorageMode {
  if (getConnectionString()) return "postgres";
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const testFile = path.join(DATA_DIR, ".write-test");
    fs.writeFileSync(testFile, "ok");
    fs.unlinkSync(testFile);
    return "file";
  } catch {
    return "memory";
  }
}

function getPgPool(): Pool {
  if (!globalThis.__ccPool) {
    const connectionString = getConnectionString();
    globalThis.__ccPool = new Pool({
      connectionString,
      ssl:
        connectionString &&
        !connectionString.includes("localhost") &&
        !connectionString.includes("127.0.0.1")
          ? { rejectUnauthorized: false }
          : undefined,
      max: 5,
    });
  }
  return globalThis.__ccPool;
}

async function ensurePgReady(): Promise<Pool> {
  const pool = getPgPool();
  if (globalThis.__ccPgInitialized) return pool;

  await pool.query(`
    CREATE TABLE IF NOT EXISTS cc_users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      role TEXT NOT NULL,
      batch TEXT,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS cc_notes (
      id TEXT PRIMARY KEY,
      data JSONB NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS cc_papers (
      id TEXT PRIMARY KEY,
      data JSONB NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS cc_quizzes (
      id TEXT PRIMARY KEY,
      data JSONB NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS cc_attempts (
      id TEXT PRIMARY KEY,
      data JSONB NOT NULL,
      submitted_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS cc_paper_submissions (
      id TEXT PRIMARY KEY,
      data JSONB NOT NULL,
      submitted_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS cc_files (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size INTEGER NOT NULL,
      data_base64 TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  const countRes = await pool.query("SELECT COUNT(*)::int AS cnt FROM cc_users");
  if ((countRes.rows[0]?.cnt ?? 0) === 0) {
    const seed = createSeedState();
    for (const u of seed.users) {
      await pool.query(
        `INSERT INTO cc_users (id, name, email, role, batch, password_hash, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (id) DO NOTHING`,
        [u.id, u.name, u.email.toLowerCase(), u.role, u.batch ?? null, u.passwordHash, u.createdAt]
      );
    }
    for (const n of seed.notes) {
      await pool.query(
        `INSERT INTO cc_notes (id, data, created_at) VALUES ($1, $2::jsonb, $3) ON CONFLICT (id) DO NOTHING`,
        [n.id, JSON.stringify(n), n.createdAt]
      );
    }
    for (const p of seed.papers) {
      await pool.query(
        `INSERT INTO cc_papers (id, data, created_at) VALUES ($1, $2::jsonb, $3) ON CONFLICT (id) DO NOTHING`,
        [p.id, JSON.stringify(p), p.createdAt]
      );
    }
    for (const q of seed.quizzes) {
      await pool.query(
        `INSERT INTO cc_quizzes (id, data, created_at) VALUES ($1, $2::jsonb, $3) ON CONFLICT (id) DO NOTHING`,
        [q.id, JSON.stringify(q), q.createdAt]
      );
    }
    for (const a of seed.attempts) {
      await pool.query(
        `INSERT INTO cc_attempts (id, data, submitted_at) VALUES ($1, $2::jsonb, $3) ON CONFLICT (id) DO NOTHING`,
        [a.id, JSON.stringify(a), a.submittedAt]
      );
    }
  }

  globalThis.__ccPgInitialized = true;
  return pool;
}

function readLocalState(): DatabaseState {
  const mode = getStorageMode();
  if (mode === "file") {
    if (!fs.existsSync(DATA_FILE)) {
      const seed = createSeedState();
      fs.writeFileSync(DATA_FILE, JSON.stringify(seed, null, 2), "utf8");
      return seed;
    }
    try {
      const raw = fs.readFileSync(DATA_FILE, "utf8");
      return JSON.parse(raw) as DatabaseState;
    } catch {
      const seed = createSeedState();
      fs.writeFileSync(DATA_FILE, JSON.stringify(seed, null, 2), "utf8");
      return seed;
    }
  }
  if (!globalThis.__ccMemoryState) {
    globalThis.__ccMemoryState = createSeedState();
  }
  return globalThis.__ccMemoryState;
}

function writeLocalState(state: DatabaseState): void {
  const mode = getStorageMode();
  if (mode === "file") {
    fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), "utf8");
  } else {
    globalThis.__ccMemoryState = state;
  }
}

function mapPgUser(row: Record<string, unknown>): User {
  return {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    role: row.role === "teacher" ? "teacher" : "student",
    batch: row.batch ? String(row.batch) : undefined,
    passwordHash: String(row.password_hash),
    createdAt: String(row.created_at),
  };
}

export const db = {
  async getUsers(): Promise<User[]> {
    if (getConnectionString()) {
      const pool = await ensurePgReady();
      const res = await pool.query("SELECT * FROM cc_users ORDER BY created_at DESC");
      return res.rows.map(mapPgUser);
    }
    return readLocalState().users;
  },

  async findUserByEmail(email: string): Promise<User | undefined> {
    const normalized = email.trim().toLowerCase();
    if (getConnectionString()) {
      const pool = await ensurePgReady();
      const res = await pool.query("SELECT * FROM cc_users WHERE LOWER(email) = $1 LIMIT 1", [normalized]);
      return res.rows[0] ? mapPgUser(res.rows[0]) : undefined;
    }
    return readLocalState().users.find((u) => u.email.toLowerCase() === normalized);
  },

  async findUserById(id: string): Promise<User | undefined> {
    if (getConnectionString()) {
      const pool = await ensurePgReady();
      const res = await pool.query("SELECT * FROM cc_users WHERE id = $1 LIMIT 1", [id]);
      return res.rows[0] ? mapPgUser(res.rows[0]) : undefined;
    }
    return readLocalState().users.find((u) => u.id === id);
  },

  async createUser(user: User): Promise<User> {
    const normalizedUser = { ...user, email: user.email.trim().toLowerCase() };
    if (getConnectionString()) {
      const pool = await ensurePgReady();
      await pool.query(
        `INSERT INTO cc_users (id, name, email, role, batch, password_hash, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          normalizedUser.id,
          normalizedUser.name,
          normalizedUser.email,
          normalizedUser.role,
          normalizedUser.batch ?? null,
          normalizedUser.passwordHash,
          normalizedUser.createdAt,
        ]
      );
      return normalizedUser;
    }
    const state = readLocalState();
    state.users.unshift(normalizedUser);
    writeLocalState(state);
    return normalizedUser;
  },

  async getNotes(): Promise<StudyNote[]> {
    if (getConnectionString()) {
      const pool = await ensurePgReady();
      const res = await pool.query("SELECT data FROM cc_notes ORDER BY created_at DESC");
      return res.rows.map((r) => r.data as StudyNote);
    }
    return [...readLocalState().notes].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async upsertNote(note: StudyNote): Promise<StudyNote> {
    if (getConnectionString()) {
      const pool = await ensurePgReady();
      await pool.query(
        `INSERT INTO cc_notes (id, data, created_at) VALUES ($1, $2::jsonb, $3)
         ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data`,
        [note.id, JSON.stringify(note), note.createdAt]
      );
      return note;
    }
    const state = readLocalState();
    const idx = state.notes.findIndex((n) => n.id === note.id);
    if (idx >= 0) state.notes[idx] = note;
    else state.notes.unshift(note);
    writeLocalState(state);
    return note;
  },

  async deleteNote(id: string): Promise<void> {
    if (getConnectionString()) {
      const pool = await ensurePgReady();
      await pool.query("DELETE FROM cc_notes WHERE id = $1", [id]);
      return;
    }
    const state = readLocalState();
    state.notes = state.notes.filter((n) => n.id !== id);
    writeLocalState(state);
  },

  async getPapers(): Promise<QuestionPaper[]> {
    if (getConnectionString()) {
      const pool = await ensurePgReady();
      const res = await pool.query("SELECT data FROM cc_papers ORDER BY created_at DESC");
      return res.rows.map((r) => r.data as QuestionPaper);
    }
    return [...readLocalState().papers].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async upsertPaper(paper: QuestionPaper): Promise<QuestionPaper> {
    if (getConnectionString()) {
      const pool = await ensurePgReady();
      await pool.query(
        `INSERT INTO cc_papers (id, data, created_at) VALUES ($1, $2::jsonb, $3)
         ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data`,
        [paper.id, JSON.stringify(paper), paper.createdAt]
      );
      return paper;
    }
    const state = readLocalState();
    const idx = state.papers.findIndex((p) => p.id === paper.id);
    if (idx >= 0) state.papers[idx] = paper;
    else state.papers.unshift(paper);
    writeLocalState(state);
    return paper;
  },

  async deletePaper(id: string): Promise<void> {
    if (getConnectionString()) {
      const pool = await ensurePgReady();
      await pool.query("DELETE FROM cc_papers WHERE id = $1", [id]);
      return;
    }
    const state = readLocalState();
    state.papers = state.papers.filter((p) => p.id !== id);
    writeLocalState(state);
  },

  async getQuizzes(): Promise<Quiz[]> {
    if (getConnectionString()) {
      const pool = await ensurePgReady();
      const res = await pool.query("SELECT data FROM cc_quizzes ORDER BY created_at DESC");
      return res.rows.map((r) => r.data as Quiz);
    }
    return [...readLocalState().quizzes].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async getQuizById(id: string): Promise<Quiz | undefined> {
    if (getConnectionString()) {
      const pool = await ensurePgReady();
      const res = await pool.query("SELECT data FROM cc_quizzes WHERE id = $1 LIMIT 1", [id]);
      return res.rows[0]?.data as Quiz | undefined;
    }
    return readLocalState().quizzes.find((q) => q.id === id);
  },

  async upsertQuiz(quiz: Quiz): Promise<Quiz> {
    if (getConnectionString()) {
      const pool = await ensurePgReady();
      await pool.query(
        `INSERT INTO cc_quizzes (id, data, created_at) VALUES ($1, $2::jsonb, $3)
         ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data`,
        [quiz.id, JSON.stringify(quiz), quiz.createdAt]
      );
      return quiz;
    }
    const state = readLocalState();
    const idx = state.quizzes.findIndex((q) => q.id === quiz.id);
    if (idx >= 0) state.quizzes[idx] = quiz;
    else state.quizzes.unshift(quiz);
    writeLocalState(state);
    return quiz;
  },

  async deleteQuiz(id: string): Promise<void> {
    if (getConnectionString()) {
      const pool = await ensurePgReady();
      await pool.query("DELETE FROM cc_quizzes WHERE id = $1", [id]);
      return;
    }
    const state = readLocalState();
    state.quizzes = state.quizzes.filter((q) => q.id !== id);
    writeLocalState(state);
  },

  async getAttempts(): Promise<QuizAttempt[]> {
    if (getConnectionString()) {
      const pool = await ensurePgReady();
      const res = await pool.query("SELECT data FROM cc_attempts ORDER BY submitted_at DESC");
      return res.rows.map((r) => r.data as QuizAttempt);
    }
    return [...readLocalState().attempts].sort((a, b) =>
      b.submittedAt.localeCompare(a.submittedAt)
    );
  },

  async getAttemptById(id: string): Promise<QuizAttempt | undefined> {
    if (getConnectionString()) {
      const pool = await ensurePgReady();
      const res = await pool.query("SELECT data FROM cc_attempts WHERE id = $1 LIMIT 1", [id]);
      return res.rows[0]?.data as QuizAttempt | undefined;
    }
    return readLocalState().attempts.find((a) => a.id === id);
  },

  async upsertAttempt(attempt: QuizAttempt): Promise<QuizAttempt> {
    if (getConnectionString()) {
      const pool = await ensurePgReady();
      await pool.query(
        `INSERT INTO cc_attempts (id, data, submitted_at) VALUES ($1, $2::jsonb, $3)
         ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data`,
        [attempt.id, JSON.stringify(attempt), attempt.submittedAt]
      );
      return attempt;
    }
    const state = readLocalState();
    const idx = state.attempts.findIndex((a) => a.id === attempt.id);
    if (idx >= 0) state.attempts[idx] = attempt;
    else state.attempts.unshift(attempt);
    writeLocalState(state);
    return attempt;
  },

  async getPaperSubmissions(): Promise<PaperSubmission[]> {
    if (getConnectionString()) {
      const pool = await ensurePgReady();
      const res = await pool.query(
        "SELECT data FROM cc_paper_submissions ORDER BY submitted_at DESC"
      );
      return res.rows.map((r) => r.data as PaperSubmission);
    }
    return [...readLocalState().paperSubmissions].sort((a, b) =>
      b.submittedAt.localeCompare(a.submittedAt)
    );
  },

  async upsertPaperSubmission(sub: PaperSubmission): Promise<PaperSubmission> {
    if (getConnectionString()) {
      const pool = await ensurePgReady();
      await pool.query(
        `INSERT INTO cc_paper_submissions (id, data, submitted_at) VALUES ($1, $2::jsonb, $3)
         ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data`,
        [sub.id, JSON.stringify(sub), sub.submittedAt]
      );
      return sub;
    }
    const state = readLocalState();
    const idx = state.paperSubmissions.findIndex((s) => s.id === sub.id);
    if (idx >= 0) state.paperSubmissions[idx] = sub;
    else state.paperSubmissions.unshift(sub);
    writeLocalState(state);
    return sub;
  },

  async saveFile(file: StoredFile): Promise<StoredFile> {
    if (getConnectionString()) {
      const pool = await ensurePgReady();
      await pool.query(
        `INSERT INTO cc_files (id, name, mime_type, size, data_base64, created_at)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (id) DO UPDATE SET data_base64 = EXCLUDED.data_base64`,
        [file.id, file.name, file.mimeType, file.size, file.dataBase64, file.createdAt]
      );
      return file;
    }
    const state = readLocalState();
    state.files.unshift(file);
    writeLocalState(state);
    return file;
  },

  async getFileById(id: string): Promise<StoredFile | undefined> {
    if (getConnectionString()) {
      const pool = await ensurePgReady();
      const res = await pool.query("SELECT * FROM cc_files WHERE id = $1 LIMIT 1", [id]);
      const row = res.rows[0];
      if (!row) return undefined;
      return {
        id: String(row.id),
        name: String(row.name),
        mimeType: String(row.mime_type),
        size: Number(row.size),
        dataBase64: String(row.data_base64),
        createdAt: String(row.created_at),
      };
    }
    return readLocalState().files.find((f) => f.id === id);
  },
};
