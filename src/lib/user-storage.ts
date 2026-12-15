import type { ExtractedCourse } from "@/lib/types";

export interface ReminderConfig {
  id: string;
  courseId: string;
  courseName: string;
  dayOfWeek: number;
  startTime: string;
  room?: string | null;
  minutesBefore: number[];
  isActive: boolean;
  attendanceReminder: boolean;
}

export interface LearningActivity {
  id: string;
  type: "quiz" | "flashcards" | "summary" | "study_plan" | "material" | "schedule";
  title: string;
  detail: string;
  courseName?: string;
  score?: number;
  totalQuestions?: number;
  cardsCount?: number;
  durationMinutes?: number;
  createdAt: string;
}

export interface UserStudyStats {
  totalStudyMinutes: number;
  dailyGoalMinutes: number;
  quizScores: { courseName?: string; score: number; total: number; date: string }[];
  flashcardsReviewed: number;
  flashcardsMastered: number;
  weeklyMinutes: Record<string, number>; // key: YYYY-MM-DD
}

const DEFAULT_STUDY_STATS: UserStudyStats = {
  totalStudyMinutes: 0,
  dailyGoalMinutes: 60,
  quizScores: [],
  flashcardsReviewed: 0,
  flashcardsMastered: 0,
  weeklyMinutes: {},
};

export function getUserStorageKey(baseKey: string, userId?: string | null): string {
  const scope = userId && userId.trim() !== "" ? userId.trim() : "anonymous";
  return `${baseKey}:${scope}`;
}

export function loadUserJson<T>(
  baseKey: string,
  userId: string | null | undefined,
  fallback: T
): T {
  if (typeof window === "undefined") return fallback;
  try {
    const scopedKey = getUserStorageKey(baseKey, userId);
    const raw = localStorage.getItem(scopedKey);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function saveUserJson<T>(
  baseKey: string,
  userId: string | null | undefined,
  value: T
): void {
  if (typeof window === "undefined") return;
  try {
    const scopedKey = getUserStorageKey(baseKey, userId);
    localStorage.setItem(scopedKey, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export type UserAIProvider =
  | "gemini"
  | "openai"
  | "anthropic"
  | "groq"
  | "openrouter";

export interface UserAIConfig {
  provider: UserAIProvider;
  apiKey: string;
  model: string;
}

export const AI_PROVIDER_OPTIONS: {
  id: UserAIProvider;
  name: string;
  description: string;
  placeholder: string;
  defaultModel: string;
  models: { id: string; label: string }[];
}[] = [
  {
    id: "gemini",
    name: "Google Gemini",
    description: "Gemini 3.5 / 3.1 Flash-Lite — cepat & mendukung ekstraksi gambar KRS",
    placeholder: "AIza... atau AQ...",
    defaultModel: "gemini-3.5-flash-lite",
    models: [
      { id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash-Lite (Cepat)" },
      { id: "gemini-3.1-flash-lite", label: "Gemini 3.1 Flash-Lite" },
      { id: "gemini-3.8-flash", label: "Gemini 3.8 Flash" },
    ],
  },
  {
    id: "openai",
    name: "ChatGPT (OpenAI)",
    description: "GPT-4o / GPT-4o Mini — mendukung chat & ekstraksi gambar KRS",
    placeholder: "sk-...",
    defaultModel: "gpt-4o-mini",
    models: [
      { id: "gpt-4o-mini", label: "GPT-4o Mini" },
      { id: "gpt-4o", label: "GPT-4o" },
      { id: "gpt-4.1-mini", label: "GPT-4.1 Mini" },
    ],
  },
  {
    id: "anthropic",
    name: "Claude (Anthropic)",
    description: "Claude 3.5 / 3.7 — mendukung chat & ekstraksi gambar KRS",
    placeholder: "sk-ant-...",
    defaultModel: "claude-3-5-sonnet-latest",
    models: [
      { id: "claude-3-5-sonnet-latest", label: "Claude 3.5 Sonnet" },
      { id: "claude-3-5-haiku-latest", label: "Claude 3.5 Haiku" },
      { id: "claude-3-7-sonnet-latest", label: "Claude 3.7 Sonnet" },
    ],
  },
  {
    id: "groq",
    name: "Groq",
    description: "Inferensi cepat Llama 3.3 / Mixtral (teks)",
    placeholder: "gsk_...",
    defaultModel: "llama-3.3-70b-versatile",
    models: [
      { id: "llama-3.3-70b-versatile", label: "Llama 3.3 70B Versatile" },
      { id: "llama-3.1-8b-instant", label: "Llama 3.1 8B Instant" },
    ],
  },
  {
    id: "openrouter",
    name: "OpenRouter",
    description: "Akses berbagai model (Gemini, GPT, Claude) dengan satu key",
    placeholder: "sk-or-...",
    defaultModel: "google/gemini-2.0-flash-001",
    models: [
      { id: "google/gemini-2.0-flash-001", label: "Gemini 2.0 Flash" },
      { id: "openai/gpt-4o-mini", label: "GPT-4o Mini" },
      { id: "anthropic/claude-3.5-sonnet", label: "Claude 3.5 Sonnet" },
    ],
  },
];

export const STORAGE_KEYS = {
  COURSES: "eduflow-courses",
  REMINDERS: "eduflow-reminders",
  CONVERSATIONS: "eduflow-ai-conversations",
  MATERIALS: "eduflow-ai-materials",
  ACTIVITIES: "eduflow-learning-activities",
  STUDY_STATS: "eduflow-study-stats",
  ONBOARDING_DONE: "eduflow-onboarding-done",
  AI_CONFIG: "eduflow-ai-config",
} as const;

export function loadUserCourses(userId?: string | null): ExtractedCourse[] {
  return loadUserJson<ExtractedCourse[]>(STORAGE_KEYS.COURSES, userId, []);
}

export function saveUserCourses(
  userId: string | null | undefined,
  courses: ExtractedCourse[]
): void {
  saveUserJson(STORAGE_KEYS.COURSES, userId, courses);
}

export function loadUserReminders(userId?: string | null): ReminderConfig[] {
  return loadUserJson<ReminderConfig[]>(STORAGE_KEYS.REMINDERS, userId, []);
}

export function saveUserReminders(
  userId: string | null | undefined,
  reminders: ReminderConfig[]
): void {
  saveUserJson(STORAGE_KEYS.REMINDERS, userId, reminders);
}

export function loadUserActivities(userId?: string | null): LearningActivity[] {
  return loadUserJson<LearningActivity[]>(STORAGE_KEYS.ACTIVITIES, userId, []);
}

export function appendUserActivity(
  userId: string | null | undefined,
  activity: LearningActivity
): void {
  const existing = loadUserActivities(userId);
  const updated = [activity, ...existing].slice(0, 50);
  saveUserJson(STORAGE_KEYS.ACTIVITIES, userId, updated);
}

export function loadUserStudyStats(userId?: string | null): UserStudyStats {
  return loadUserJson<UserStudyStats>(
    STORAGE_KEYS.STUDY_STATS,
    userId,
    DEFAULT_STUDY_STATS
  );
}

export function updateUserStudyStats(
  userId: string | null | undefined,
  updater: (prev: UserStudyStats) => UserStudyStats
): UserStudyStats {
  const current = loadUserStudyStats(userId);
  const next = updater(current);
  saveUserJson(STORAGE_KEYS.STUDY_STATS, userId, next);
  return next;
}

export function isOnboardingDone(userId?: string | null): boolean {
  return loadUserJson<boolean>(STORAGE_KEYS.ONBOARDING_DONE, userId, false);
}

export function setOnboardingDone(
  userId: string | null | undefined,
  done = true
): void {
  saveUserJson(STORAGE_KEYS.ONBOARDING_DONE, userId, done);
}

export function loadUserAIConfig(
  userId?: string | null
): UserAIConfig | null {
  const cfg = loadUserJson<UserAIConfig | null>(
    STORAGE_KEYS.AI_CONFIG,
    userId,
    null
  );
  if (!cfg || !cfg.apiKey?.trim()) return null;
  return cfg;
}

export function saveUserAIConfig(
  userId: string | null | undefined,
  config: UserAIConfig
): void {
  saveUserJson(STORAGE_KEYS.AI_CONFIG, userId, {
    provider: config.provider,
    apiKey: config.apiKey.trim(),
    model: config.model.trim(),
  });
}

export function clearUserAIConfig(userId: string | null | undefined): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(getUserStorageKey(STORAGE_KEYS.AI_CONFIG, userId));
  } catch {
    // Ignore
  }
}
