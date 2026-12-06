export type UserRole = "teacher" | "student";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  batch?: string;
  passwordHash: string;
  createdAt: string;
}

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  batch?: string;
  createdAt: string;
}

export type ChemistryBranch =
  | "Organic Chemistry"
  | "Inorganic Chemistry"
  | "Physical Chemistry"
  | "General Chemistry";

export interface StudyNote {
  id: string;
  title: string;
  branch: ChemistryBranch;
  batch: string;
  description: string;
  content: string;
  fileName?: string;
  fileUrl?: string; // External URL or /api/files/<id>
  createdBy: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}

export interface QuestionPaper {
  id: string;
  title: string;
  branch: ChemistryBranch;
  batch: string;
  examType: string; // e.g., "PYQ 2025", "Mock Test", "Board Sample Paper"
  maxMarks: number;
  description: string;
  fileName?: string;
  fileUrl?: string;
  solutionFileName?: string;
  solutionFileUrl?: string;
  solutionPublished: boolean;
  createdBy: string;
  createdByName: string;
  createdAt: string;
}

export type QuestionType = "mcq" | "short";

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  prompt: string;
  options: string[]; // empty for short answer
  correctAnswer: string; // exact option text for mcq, or model answer for short
  explanation: string;
  marks: number;
}

export interface Quiz {
  id: string;
  title: string;
  branch: ChemistryBranch;
  batch: string;
  description: string;
  durationMinutes: number;
  showAnswersImmediately: boolean;
  published: boolean;
  questions: QuizQuestion[];
  createdBy: string;
  createdByName: string;
  createdAt: string;
}

export interface QuestionEvaluation {
  questionId: string;
  studentAnswer: string;
  isCorrect: boolean;
  marksAwarded: number;
  maxMarks: number;
  teacherRightAnswer?: string;
  teacherExplanation?: string;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  quizTitle: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentBatch: string;
  answers: Record<string, string>;
  evaluations: QuestionEvaluation[];
  score: number;
  totalMarks: number;
  percentage: number;
  status: "submitted" | "reviewed";
  answersReleased: boolean;
  teacherFeedback: string;
  submittedAt: string;
  reviewedAt?: string;
}

export interface PaperSubmission {
  id: string;
  paperId: string;
  paperTitle: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentBatch: string;
  answerText: string;
  fileName?: string;
  fileUrl?: string;
  marksAwarded?: number;
  maxMarks: number;
  status: "submitted" | "reviewed";
  teacherFeedback: string;
  officialAnswerNotes: string;
  submittedAt: string;
  reviewedAt?: string;
}

export interface StoredFile {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  dataBase64: string;
  createdAt: string;
}

export interface DatabaseState {
  users: User[];
  notes: StudyNote[];
  papers: QuestionPaper[];
  quizzes: Quiz[];
  attempts: QuizAttempt[];
  paperSubmissions: PaperSubmission[];
  files: StoredFile[];
}
