import {
  Bell,
  Bot,
  Calendar,
  LayoutDashboard,
  Settings,
  TrendingUp,
} from "lucide-react";
import type {
  DayOfWeek,
  NavigationItem,
  ScheduleColorOption,
  ThemeConfig,
  ThemePresetId,
} from "@/lib/types";

// ============================================================================
// Informasi Aplikasi
// ============================================================================

export const APP_NAME = "EduFlow AI";
export const APP_VERSION = "0.1.0";
export const APP_DESCRIPTION =
  "Platform produktivitas mahasiswa berbasis AI untuk mengatur jadwal kuliah, mengelola materi belajar, pengingat cerdas, dan memantau progres akademik.";

export const APP_INFO = {
  name: APP_NAME,
  version: APP_VERSION,
  description: APP_DESCRIPTION,
  tagline: "Atur Jadwal. Fokus Belajar. Capai Lebih Banyak.",
} as const;

// ============================================================================
// Navigasi Utama
// ============================================================================

export const NAVIGATION_ITEMS: NavigationItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    description: "Ringkasan jadwal hari ini, tugas prioritas, dan target belajar.",
  },
  {
    id: "schedule",
    label: "Jadwal",
    href: "/jadwal",
    icon: Calendar,
    description: "Kelola jadwal kuliah mingguan dan pindai KRS secara otomatis.",
  },
  {
    id: "ai-assistant",
    label: "Asisten AI",
    href: "/asisten-ai",
    icon: Bot,
    description: "Tanya jawab materi kuliah, ringkasan dokumen, kuis, dan flashcard.",
  },
  {
    id: "reminders",
    label: "Pengingat",
    href: "/pengingat",
    icon: Bell,
    description: "Notifikasi kelas, tenggat tugas, dan jadwal ujian.",
  },
  {
    id: "progress",
    label: "Progres Belajar",
    href: "/progres",
    icon: TrendingUp,
    description: "Analitik durasi belajar, streak harian, dan capaian tiap mata kuliah.",
  },
  {
    id: "settings",
    label: "Pengaturan",
    href: "/pengaturan",
    icon: Settings,
    description: "Atur profil akademik, tema tampilan, dan preferensi notifikasi.",
  },
];

// ============================================================================
// Preset Tema Aplikasi & Jadwal
// ============================================================================

export const THEME_PRESETS: Record<ThemePresetId, ThemeConfig> = {
  minimalist: {
    id: "minimalist",
    name: "Minimalis",
    description: "Tampilan bersih dengan ruang lega dan kontras lembut untuk fokus penuh.",
    recommendedMode: "light",
    primaryColor: "#2563EB",
    secondaryColor: "#64748B",
    accentColor: "#0EA5E9",
    surfaceColor: "#FFFFFF",
    borderRadius: "lg",
    cardElevation: "flat",
    previewColors: ["#FFFFFF", "#F8FAFC", "#2563EB", "#0F172A"],
  },
  professional: {
    id: "professional",
    name: "Profesional",
    description: "Nuansa biru korporat yang tegas, rapi, dan terstruktur.",
    recommendedMode: "light",
    primaryColor: "#1D4ED8",
    secondaryColor: "#475569",
    accentColor: "#0284C7",
    surfaceColor: "#F8FAFC",
    borderRadius: "md",
    cardElevation: "subtle",
    previewColors: ["#F8FAFC", "#E2E8F0", "#1D4ED8", "#1E293B"],
  },
  pastel: {
    id: "pastel",
    name: "Pastel Lembut",
    description: "Warna pastel menenangkan yang ramah di mata untuk sesi belajar panjang.",
    recommendedMode: "light",
    primaryColor: "#8B5CF6",
    secondaryColor: "#EC4899",
    accentColor: "#14B8A6",
    surfaceColor: "#FDFCFE",
    borderRadius: "xl",
    cardElevation: "glass",
    previewColors: ["#FDFCFE", "#F3E8FF", "#8B5CF6", "#3B0764"],
  },
  "dark-academia": {
    id: "dark-academia",
    name: "Dark Academia",
    description: "Atmosfer perpustakaan klasik dengan aksen emas hangat dan latar gelap elegan.",
    recommendedMode: "dark",
    primaryColor: "#D97706",
    secondaryColor: "#78716C",
    accentColor: "#B45309",
    surfaceColor: "#1C1917",
    borderRadius: "md",
    cardElevation: "elevated",
    previewColors: ["#1C1917", "#292524", "#D97706", "#F5F5F4"],
  },
  colorful: {
    id: "colorful",
    name: "Penuh Warna",
    description: "Energi visual tinggi dengan kombinasi warna cerah untuk membedakan aktivitas.",
    recommendedMode: "light",
    primaryColor: "#6366F1",
    secondaryColor: "#F43F5E",
    accentColor: "#10B981",
    surfaceColor: "#FFFFFF",
    borderRadius: "xl",
    cardElevation: "elevated",
    previewColors: ["#FFFFFF", "#EEF2FF", "#6366F1", "#F43F5E"],
  },
  monochrome: {
    id: "monochrome",
    name: "Monokrom",
    description: "Palet hitam, putih, dan abu-abu berkelas tanpa gangguan warna berlebih.",
    recommendedMode: "light",
    primaryColor: "#18181B",
    secondaryColor: "#52525B",
    accentColor: "#71717A",
    surfaceColor: "#FAFAFA",
    borderRadius: "sm",
    cardElevation: "flat",
    previewColors: ["#FAFAFA", "#E4E4E7", "#18181B", "#71717A"],
  },
  "modern-university": {
    id: "modern-university",
    name: "Kampus Modern",
    description: "Identitas akademik kontemporer dengan aksen biru profesional dan toska.",
    recommendedMode: "system",
    primaryColor: "#1D4ED8",
    secondaryColor: "#0D9488",
    accentColor: "#6D28D9",
    surfaceColor: "#FAFAFB",
    borderRadius: "lg",
    cardElevation: "subtle",
    previewColors: ["#FAFAFB", "#EFF6FF", "#1D4ED8", "#0D9488"],
  },
};

export const THEME_PRESET_LIST: ThemeConfig[] = Object.values(THEME_PRESETS);

export const DEFAULT_ACCENT_COLOR = "#1D4ED8";

// ============================================================================
// Palet Warna Jadwal Kuliah (14 Warna Berbeda)
// ============================================================================

export const SCHEDULE_COLORS: ScheduleColorOption[] = [
  {
    id: "indigo",
    name: "Indigo Akademik",
    hex: "#4F46E5",
    bgLight: "#EEF2FF",
    bgDark: "rgba(79, 70, 229, 0.22)",
    borderLight: "#C7D2FE",
    borderDark: "rgba(129, 140, 248, 0.45)",
    textLight: "#3730A3",
    textDark: "#C7D2FE",
  },
  {
    id: "blue",
    name: "Biru Samudra",
    hex: "#2563EB",
    bgLight: "#EFF6FF",
    bgDark: "rgba(37, 99, 235, 0.22)",
    borderLight: "#BFDBFE",
    borderDark: "rgba(96, 165, 250, 0.45)",
    textLight: "#1E40AF",
    textDark: "#BFDBFE",
  },
  {
    id: "cyan",
    name: "Biru Langit",
    hex: "#0891B2",
    bgLight: "#ECFEFF",
    bgDark: "rgba(8, 145, 178, 0.22)",
    borderLight: "#A5F3FC",
    borderDark: "rgba(34, 211, 238, 0.45)",
    textLight: "#155E75",
    textDark: "#A5F3FC",
  },
  {
    id: "teal",
    name: "Toska",
    hex: "#0D9488",
    bgLight: "#F0FDFA",
    bgDark: "rgba(13, 148, 136, 0.22)",
    borderLight: "#99F6E4",
    borderDark: "rgba(45, 212, 191, 0.45)",
    textLight: "#115E59",
    textDark: "#99F6E4",
  },
  {
    id: "emerald",
    name: "Hijau Zamrud",
    hex: "#059669",
    bgLight: "#ECFDF5",
    bgDark: "rgba(5, 150, 105, 0.22)",
    borderLight: "#A7F3D0",
    borderDark: "rgba(52, 211, 153, 0.45)",
    textLight: "#065F46",
    textDark: "#A7F3D0",
  },
  {
    id: "lime",
    name: "Hijau Limau",
    hex: "#65A30D",
    bgLight: "#F7FEE7",
    bgDark: "rgba(101, 163, 13, 0.22)",
    borderLight: "#D9F99D",
    borderDark: "rgba(163, 230, 53, 0.45)",
    textLight: "#3F6212",
    textDark: "#D9F99D",
  },
  {
    id: "amber",
    name: "Kuning Amber",
    hex: "#D97706",
    bgLight: "#FFFBEB",
    bgDark: "rgba(217, 119, 6, 0.22)",
    borderLight: "#FDE68A",
    borderDark: "rgba(251, 191, 36, 0.45)",
    textLight: "#92400E",
    textDark: "#FDE68A",
  },
  {
    id: "orange",
    name: "Jingga Senja",
    hex: "#EA580C",
    bgLight: "#FFF7ED",
    bgDark: "rgba(234, 88, 12, 0.22)",
    borderLight: "#FED7AA",
    borderDark: "rgba(251, 146, 60, 0.45)",
    textLight: "#9A3412",
    textDark: "#FED7AA",
  },
  {
    id: "red",
    name: "Merah Koral",
    hex: "#DC2626",
    bgLight: "#FEF2F2",
    bgDark: "rgba(220, 38, 38, 0.22)",
    borderLight: "#FECACA",
    borderDark: "rgba(248, 113, 113, 0.45)",
    textLight: "#991B1B",
    textDark: "#FECACA",
  },
  {
    id: "rose",
    name: "Mawar",
    hex: "#E11D48",
    bgLight: "#FFF1F2",
    bgDark: "rgba(225, 29, 72, 0.22)",
    borderLight: "#FECDD3",
    borderDark: "rgba(251, 113, 133, 0.45)",
    textLight: "#9F1239",
    textDark: "#FECDD3",
  },
  {
    id: "pink",
    name: "Merah Muda",
    hex: "#DB2777",
    bgLight: "#FDF2F8",
    bgDark: "rgba(219, 39, 119, 0.22)",
    borderLight: "#FBCFE8",
    borderDark: "rgba(244, 114, 182, 0.45)",
    textLight: "#9D174D",
    textDark: "#FBCFE8",
  },
  {
    id: "purple",
    name: "Ungu Lavender",
    hex: "#9333EA",
    bgLight: "#FAF5FF",
    bgDark: "rgba(147, 51, 234, 0.22)",
    borderLight: "#E9D5FF",
    borderDark: "rgba(192, 132, 252, 0.45)",
    textLight: "#6B21A8",
    textDark: "#E9D5FF",
  },
  {
    id: "violet",
    name: "Violet",
    hex: "#7C3AED",
    bgLight: "#F5F3FF",
    bgDark: "rgba(124, 58, 237, 0.22)",
    borderLight: "#DDD6FE",
    borderDark: "rgba(167, 139, 250, 0.45)",
    textLight: "#5B21B6",
    textDark: "#DDD6FE",
  },
  {
    id: "slate",
    name: "Abu Batu",
    hex: "#475569",
    bgLight: "#F8FAFC",
    bgDark: "rgba(71, 85, 105, 0.30)",
    borderLight: "#CBD5E1",
    borderDark: "rgba(148, 163, 184, 0.45)",
    textLight: "#1E293B",
    textDark: "#E2E8F0",
  },
];

// ============================================================================
// Hari & Slot Waktu (Bahasa Indonesia)
// ============================================================================

export interface DayInfo {
  index: DayOfWeek;
  name: string;
  shortName: string;
  isWeekend: boolean;
}

export const DAYS_OF_WEEK: DayInfo[] = [
  { index: 0, name: "Senin", shortName: "Sen", isWeekend: false },
  { index: 1, name: "Selasa", shortName: "Sel", isWeekend: false },
  { index: 2, name: "Rabu", shortName: "Rab", isWeekend: false },
  { index: 3, name: "Kamis", shortName: "Kam", isWeekend: false },
  { index: 4, name: "Jumat", shortName: "Jum", isWeekend: false },
  { index: 5, name: "Sabtu", shortName: "Sab", isWeekend: true },
  { index: 6, name: "Minggu", shortName: "Min", isWeekend: true },
];

export const DAY_NAMES: Record<DayOfWeek, string> = {
  0: "Senin",
  1: "Selasa",
  2: "Rabu",
  3: "Kamis",
  4: "Jumat",
  5: "Sabtu",
  6: "Minggu",
};

export interface TimeSlot {
  value: string;
  label: string;
  hour: number;
}

export const SCHEDULE_START_HOUR = 6;
export const SCHEDULE_END_HOUR = 22;

export const TIME_SLOTS: TimeSlot[] = Array.from(
  { length: SCHEDULE_END_HOUR - SCHEDULE_START_HOUR + 1 },
  (_, idx) => {
    const hour = SCHEDULE_START_HOUR + idx;
    const formatted = `${String(hour).padStart(2, "0")}:00`;
    return {
      value: formatted,
      label: formatted,
      hour,
    };
  }
);

// ============================================================================
// Interval Pengingat (dalam menit)
// ============================================================================

export const REMINDER_INTERVALS = [60, 30, 15, 10, 5, 0] as const;

export type ReminderIntervalMinutes = (typeof REMINDER_INTERVALS)[number];

export const REMINDER_INTERVAL_OPTIONS: Array<{
  value: ReminderIntervalMinutes;
  label: string;
}> = [
  { value: 60, label: "1 jam sebelumnya" },
  { value: 30, label: "30 menit sebelumnya" },
  { value: 15, label: "15 menit sebelumnya" },
  { value: 10, label: "10 menit sebelumnya" },
  { value: 5, label: "5 menit sebelumnya" },
  { value: 0, label: "Tepat saat jadwal dimulai" },
];

// ============================================================================
// Batas & Tipe Unggahan Berkas
// ============================================================================

export const FILE_UPLOAD_LIMITS = {
  maxFileSizeBytes: 20 * 1024 * 1024, // 20 MB
  maxFileSizeMB: 20,
  maxImageSizeBytes: 10 * 1024 * 1024, // 10 MB untuk gambar KRS/jadwal
  maxImageSizeMB: 10,
  maxFilesPerBatch: 5,
  maxFileSizeErrorMessage: "Ukuran berkas melebihi batas maksimal 20 MB.",
  unsupportedTypeErrorMessage:
    "Format berkas tidak didukung. Gunakan PDF, DOCX, PPTX, TXT, MD, atau gambar (PNG/JPG/WEBP).",
} as const;

export const ACCEPTED_MATERIAL_FILE_TYPES: Record<string, string[]> = {
  "application/pdf": [".pdf"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [
    ".docx",
  ],
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": [
    ".pptx",
  ],
  "text/plain": [".txt"],
  "text/markdown": [".md"],
  "image/png": [".png"],
  "image/jpeg": [".jpg", ".jpeg"],
  "image/webp": [".webp"],
};

export const ACCEPTED_SCHEDULE_FILE_TYPES: Record<string, string[]> = {
  "application/pdf": [".pdf"],
  "image/png": [".png"],
  "image/jpeg": [".jpg", ".jpeg"],
  "image/webp": [".webp"],
};

export const ACCEPTED_FILE_EXTENSIONS = [
  ".pdf",
  ".docx",
  ".pptx",
  ".txt",
  ".md",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
] as const;
