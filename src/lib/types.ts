import type { LucideIcon } from "lucide-react";

// ============================================================================
// Navigasi & UI Umum
// ============================================================================

export type NavigationSection =
  | "dashboard"
  | "schedule"
  | "ai-assistant"
  | "reminders"
  | "progress"
  | "settings";

export interface NavigationItem {
  id: NavigationSection;
  label: string;
  href: string;
  icon: LucideIcon;
  description: string;
  badge?: string | number;
  disabled?: boolean;
}

// ============================================================================
// Pengguna & Profil
// ============================================================================

export type UserRole = "admin" | "user";

export interface User {
  id: string;
  email: string;
  fullName: string;
  role?: UserRole;
  avatarUrl?: string | null;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  id: string;
  userId: string;
  fullName: string;
  role?: UserRole;
  displayName?: string | null;
  avatarUrl?: string | null;
  university?: string | null;
  faculty?: string | null;
  major?: string | null;
  semester?: number | null;
  studentIdNumber?: string | null;
  academicYear?: string | null;
  bio?: string | null;
  timezone: string;
  language: "id" | "en";
  dailyStudyGoalMinutes: number;
  preferredTheme: ThemePresetId;
  onboardingCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// Tema & Tampilan Jadwal
// ============================================================================

export type ThemeMode = "light" | "dark" | "system";

export type ThemePresetId =
  | "minimalist"
  | "professional"
  | "pastel"
  | "dark-academia"
  | "colorful"
  | "monochrome"
  | "modern-university";

export interface ScheduleColorOption {
  id: string;
  name: string;
  hex: string;
  bgLight: string;
  bgDark: string;
  borderLight: string;
  borderDark: string;
  textLight: string;
  textDark: string;
}

export interface ThemeConfig {
  id: ThemePresetId;
  name: string;
  description: string;
  recommendedMode: ThemeMode;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  surfaceColor: string;
  borderRadius: "none" | "sm" | "md" | "lg" | "xl" | "full";
  cardElevation: "flat" | "subtle" | "elevated" | "glass";
  previewColors: [string, string, string, string];
}

export interface ScheduleTheme {
  presetId: ThemePresetId;
  mode: ThemeMode;
  accentColor: string;
  compactView: boolean;
  showWeekend: boolean;
  showRoom: boolean;
  showLecturer: boolean;
  colorByCourse: boolean;
  gridOpacity: number;
}

// ============================================================================
// Mata Kuliah & Jadwal
// ============================================================================

export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Senin, 6 = Minggu

export type CourseType =
  | "lecture"
  | "practicum"
  | "seminar"
  | "tutorial"
  | "lab"
  | "other";

export interface ScheduleSession {
  id: string;
  courseId: string;
  scheduleId: string;
  dayOfWeek: DayOfWeek;
  startTime: string; // Format "HH:mm" (24 jam)
  endTime: string; // Format "HH:mm" (24 jam)
  room?: string | null;
  building?: string | null;
  meetingLink?: string | null;
  isOnline: boolean;
  sessionType: CourseType;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Course {
  id: string;
  userId: string;
  scheduleId: string;
  code: string;
  name: string;
  credits: number; // SKS
  lecturer?: string | null;
  lecturerEmail?: string | null;
  color: string; // Hex color dari SCHEDULE_COLORS
  description?: string | null;
  semester?: string | null;
  sessions: ScheduleSession[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Schedule {
  id: string;
  userId: string;
  title: string;
  semesterLabel: string;
  academicYear: string;
  startDate?: string | null;
  endDate?: string | null;
  isActive: boolean;
  theme?: ScheduleTheme | null;
  courses?: Course[];
  createdAt: string;
  updatedAt: string;
}

export interface ExtractedCourse {
  tempId: string;
  code?: string | null;
  name: string;
  credits?: number | null;
  lecturer?: string | null;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  room?: string | null;
  sessionType: CourseType;
  confidence: number; // 0 - 1
  needsReview: boolean;
  rawText?: string | null;
}

export interface ScheduleExtractionResult {
  id: string;
  sourceFileName: string;
  sourceFileType: string;
  status: "success" | "partial" | "failed";
  courses: ExtractedCourse[];
  warnings: string[];
  extractedAt: string;
  processingTimeMs: number;
}

// ============================================================================
// Pengingat & Preferensi Notifikasi
// ============================================================================

export type ReminderType =
  | "class"
  | "assignment"
  | "exam"
  | "study"
  | "custom";

export type ReminderStatus =
  | "pending"
  | "sent"
  | "snoozed"
  | "completed"
  | "dismissed";

export type ReminderPriority = "low" | "medium" | "high" | "urgent";

export type NotificationChannel = "in_app" | "push" | "email";

export interface Reminder {
  id: string;
  userId: string;
  courseId?: string | null;
  sessionId?: string | null;
  title: string;
  description?: string | null;
  type: ReminderType;
  priority: ReminderPriority;
  status: ReminderStatus;
  dueAt: string;
  remindBeforeMinutes: number;
  remindAt: string;
  isRecurring: boolean;
  recurrenceRule?: string | null;
  channels: NotificationChannel[];
  snoozedUntil?: string | null;
  completedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationPreference {
  id: string;
  userId: string;
  enableInApp: boolean;
  enablePush: boolean;
  enableEmail: boolean;
  defaultReminderMinutes: number;
  classReminderMinutes: number[];
  assignmentReminderMinutes: number[];
  examReminderMinutes: number[];
  quietHoursEnabled: boolean;
  quietHoursStart: string; // "HH:mm"
  quietHoursEnd: string; // "HH:mm"
  dailyDigestEnabled: boolean;
  dailyDigestTime: string; // "HH:mm"
  soundEnabled: boolean;
  updatedAt: string;
}

// ============================================================================
// Materi Pembelajaran & RAG Chunks
// ============================================================================

export type MaterialType =
  | "pdf"
  | "document"
  | "presentation"
  | "image"
  | "text"
  | "link";

export type MaterialProcessingStatus =
  | "uploading"
  | "processing"
  | "indexed"
  | "failed";

export interface MaterialChunk {
  id: string;
  materialId: string;
  chunkIndex: number;
  content: string;
  tokenCount: number;
  pageNumber?: number | null;
  sectionTitle?: string | null;
  embeddingId?: string | null;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface LearningMaterial {
  id: string;
  userId: string;
  courseId?: string | null;
  title: string;
  description?: string | null;
  fileName: string;
  fileUrl: string;
  fileSizeBytes: number;
  mimeType: string;
  materialType: MaterialType;
  status: MaterialProcessingStatus;
  pageCount?: number | null;
  wordCount?: number | null;
  summary?: string | null;
  tags: string[];
  chunks?: MaterialChunk[];
  errorMessage?: string | null;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// Asisten AI & Percakapan
// ============================================================================

export type MessageRole = "user" | "assistant" | "system";

export interface MessageCitation {
  materialId: string;
  materialTitle: string;
  chunkId: string;
  pageNumber?: number | null;
  excerpt: string;
  similarityScore: number;
}

export interface AIMessage {
  id: string;
  conversationId: string;
  role: MessageRole;
  content: string;
  citations?: MessageCitation[];
  tokensUsed?: number | null;
  model?: string | null;
  isError?: boolean;
  createdAt: string;
}

export interface AIConversation {
  id: string;
  userId: string;
  courseId?: string | null;
  title: string;
  summary?: string | null;
  materialIds: string[];
  messages: AIMessage[];
  isPinned: boolean;
  lastMessageAt: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// Rencana Belajar & Sesi Fokus
// ============================================================================

export type StudyPlanStatus =
  | "draft"
  | "active"
  | "paused"
  | "completed"
  | "archived";

export type StudySessionStatus =
  | "scheduled"
  | "in_progress"
  | "completed"
  | "skipped";

export interface StudySession {
  id: string;
  studyPlanId: string;
  userId: string;
  courseId?: string | null;
  materialId?: string | null;
  title: string;
  topic?: string | null;
  scheduledDate: string;
  startTime?: string | null;
  durationMinutes: number;
  actualDurationMinutes?: number | null;
  status: StudySessionStatus;
  focusScore?: number | null; // 1 - 100
  notes?: string | null;
  completedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StudyPlan {
  id: string;
  userId: string;
  courseId?: string | null;
  title: string;
  goal: string;
  targetDate: string;
  weeklyTargetHours: number;
  status: StudyPlanStatus;
  progressPercentage: number;
  sessions: StudySession[];
  aiGenerated: boolean;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// Flashcard & Kuis
// ============================================================================

export type DifficultyLevel = "easy" | "medium" | "hard";

export interface Flashcard {
  id: string;
  deckId: string;
  front: string;
  back: string;
  hint?: string | null;
  explanation?: string | null;
  difficulty: DifficultyLevel;
  repetitions: number;
  easeFactor: number;
  intervalDays: number;
  nextReviewAt: string;
  lastReviewedAt?: string | null;
  mastered: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FlashcardDeck {
  id: string;
  userId: string;
  courseId?: string | null;
  materialId?: string | null;
  title: string;
  description?: string | null;
  cardCount: number;
  masteredCount: number;
  cards?: Flashcard[];
  lastStudiedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export type QuizQuestionType =
  | "multiple_choice"
  | "true_false"
  | "short_answer";

export interface QuizQuestion {
  id: string;
  quizId: string;
  orderIndex: number;
  type: QuizQuestionType;
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation?: string | null;
  difficulty: DifficultyLevel;
  points: number;
}

export interface Quiz {
  id: string;
  userId: string;
  courseId?: string | null;
  materialId?: string | null;
  title: string;
  description?: string | null;
  difficulty: DifficultyLevel;
  timeLimitMinutes?: number | null;
  passingScore: number;
  questions: QuizQuestion[];
  aiGenerated: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface QuizAnswerRecord {
  questionId: string;
  userAnswer: string;
  isCorrect: boolean;
  pointsEarned: number;
  timeSpentSeconds?: number;
}

export interface QuizResult {
  id: string;
  quizId: string;
  userId: string;
  score: number;
  maxScore: number;
  percentage: number;
  passed: boolean;
  correctCount: number;
  totalQuestions: number;
  timeSpentSeconds: number;
  answers: QuizAnswerRecord[];
  feedback?: string | null;
  completedAt: string;
}

// ============================================================================
// Progres Belajar & Analitik
// ============================================================================

export interface CourseProgressSummary {
  courseId: string;
  courseCode: string;
  courseName: string;
  color: string;
  studyMinutes: number;
  completedSessions: number;
  totalSessions: number;
  averageQuizScore: number | null;
  flashcardsMastered: number;
  totalFlashcards: number;
  materialsCount: number;
  progressPercentage: number;
}

export interface DailyStudyMetric {
  date: string; // YYYY-MM-DD
  studyMinutes: number;
  sessionsCompleted: number;
  flashcardsReviewed: number;
  quizzesCompleted: number;
}

export interface LearningProgress {
  userId: string;
  periodLabel: string;
  totalStudyMinutes: number;
  weeklyStudyMinutes: number;
  dailyGoalMinutes: number;
  currentStreakDays: number;
  longestStreakDays: number;
  completedStudySessions: number;
  totalRemindersCompleted: number;
  averageQuizScore: number;
  totalQuizzesTaken: number;
  flashcardsMastered: number;
  totalFlashcards: number;
  materialsUploaded: number;
  courseBreakdown: CourseProgressSummary[];
  dailyMetrics: DailyStudyMetric[];
  lastUpdatedAt: string;
}

// ============================================================================
// Zustand App State
// ============================================================================

export interface AppState {
  // User state
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;

  // Theme state
  mode: ThemeMode;
  accentColor: string;
  themePreset: ThemePresetId;

  // Navigation state
  sidebarCollapsed: boolean;
  activeSection: NavigationSection;
  mobileMenuOpen: boolean;

  // Schedule state
  courses: Course[];
  activeSchedule: Schedule | null;

  // Notification state
  unreadCount: number;

  // User actions
  setUser: (user: User | null) => void;
  setProfile: (profile: UserProfile | null) => void;
  setLoading: (loading: boolean) => void;
  clearAuth: () => void;

  // Theme actions
  setMode: (mode: ThemeMode) => void;
  setAccentColor: (color: string) => void;
  setThemePreset: (preset: ThemePresetId) => void;

  // Navigation actions
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
  setActiveSection: (section: NavigationSection) => void;
  setMobileMenuOpen: (open: boolean) => void;
  toggleMobileMenu: () => void;

  // Schedule actions
  setCourses: (courses: Course[]) => void;
  addCourse: (course: Course) => void;
  updateCourse: (courseId: string, updates: Partial<Course>) => void;
  removeCourse: (courseId: string) => void;
  setActiveSchedule: (schedule: Schedule | null) => void;

  // Notification actions
  setUnreadCount: (count: number) => void;
  incrementUnreadCount: (by?: number) => void;
  decrementUnreadCount: (by?: number) => void;
  resetUnreadCount: () => void;

  // Reset
  resetAppState: () => void;
}
