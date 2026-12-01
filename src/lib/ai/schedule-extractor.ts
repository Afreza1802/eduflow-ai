/**
 * AI-powered schedule extraction from uploaded images.
 * Never generates fake or demo academic records.
 */

import { generateVisionJSON, type AIAuthConfig } from "./provider";
import { generateId } from "@/lib/utils";
import type {
  ExtractedCourse,
  ScheduleExtractionResult,
  DayOfWeek,
} from "@/lib/types";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface RawExtractedItem {
  courseName?: string;
  courseCode?: string;
  lecturer?: string;
  dayOfWeek?: number | string;
  startTime?: string;
  endTime?: string;
  room?: string;
  building?: string;
  isOnline?: boolean;
  meetingUrl?: string;
  classGroup?: string;
  academicPeriod?: string;
  confidence?: string;
  uncertainFields?: string[];
}

export interface ScheduleConflict {
  type: "overlap" | "duplicate" | "invalid_time" | "missing_info";
  severity: "error" | "warning";
  message: string;
  courseIds: string[];
}

// ---------------------------------------------------------------------------
// Conflict detection
// ---------------------------------------------------------------------------

function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export function detectScheduleConflicts(
  courses: ExtractedCourse[]
): ScheduleConflict[] {
  const conflicts: ScheduleConflict[] = [];

  for (let i = 0; i < courses.length; i++) {
    const a = courses[i];

    // Invalid time range
    if (a.startTime && a.endTime) {
      const startMin = timeToMinutes(a.startTime);
      const endMin = timeToMinutes(a.endTime);
      if (endMin <= startMin) {
        conflicts.push({
          type: "invalid_time",
          severity: "error",
          message: `"${a.name}": Waktu selesai (${a.endTime}) harus setelah waktu mulai (${a.startTime}).`,
          courseIds: [a.tempId],
        });
      }
    }

    // Missing info
    if (!a.name || a.name.trim() === "") {
      conflicts.push({
        type: "missing_info",
        severity: "error",
        message: `Mata kuliah #${i + 1} tidak memiliki nama.`,
        courseIds: [a.tempId],
      });
    }
    if (!a.startTime || !a.endTime) {
      conflicts.push({
        type: "missing_info",
        severity: "warning",
        message: `"${a.name || "Tanpa nama"}": Informasi waktu tidak lengkap.`,
        courseIds: [a.tempId],
      });
    }

    for (let j = i + 1; j < courses.length; j++) {
      const b = courses[j];

      // Duplicate detection
      if (
        a.code &&
        b.code &&
        a.code.toLowerCase() === b.code.toLowerCase() &&
        a.dayOfWeek === b.dayOfWeek &&
        a.startTime === b.startTime
      ) {
        conflicts.push({
          type: "duplicate",
          severity: "warning",
          message: `Mata kuliah "${a.name}" (${a.code}) terdeteksi duplikat pada hari ${getDayName(a.dayOfWeek)}.`,
          courseIds: [a.tempId, b.tempId],
        });
      }

      // Overlap detection (same day)
      if (
        a.dayOfWeek === b.dayOfWeek &&
        a.startTime &&
        a.endTime &&
        b.startTime &&
        b.endTime
      ) {
        const aStart = timeToMinutes(a.startTime);
        const aEnd = timeToMinutes(a.endTime);
        const bStart = timeToMinutes(b.startTime);
        const bEnd = timeToMinutes(b.endTime);

        if (aStart < bEnd && bStart < aEnd) {
          conflicts.push({
            type: "overlap",
            severity: "error",
            message: `"${a.name}" (${a.startTime}-${a.endTime}) bertabrakan dengan "${b.name}" (${b.startTime}-${b.endTime}) pada hari ${getDayName(a.dayOfWeek)}.`,
            courseIds: [a.tempId, b.tempId],
          });
        }
      }
    }
  }

  return conflicts;
}

function getDayName(day: DayOfWeek): string {
  const names: Record<number, string> = {
    0: "Senin",
    1: "Selasa",
    2: "Rabu",
    3: "Kamis",
    4: "Jumat",
    5: "Sabtu",
    6: "Minggu",
  };
  return names[day] ?? `Hari ${day}`;
}

// ---------------------------------------------------------------------------
// AI extraction
// ---------------------------------------------------------------------------

const EXTRACTION_PROMPT = `Kamu adalah asisten AI yang ahli mengekstrak jadwal kuliah dari gambar.

Analisis gambar yang diberikan dan ekstrak semua informasi jadwal kuliah yang terlihat.

Untuk setiap mata kuliah yang ditemukan, identifikasi:
- courseName: Nama mata kuliah (wajib)
- courseCode: Kode mata kuliah (jika terlihat)
- lecturer: Nama dosen pengajar (jika terlihat)
- dayOfWeek: Hari kuliah sebagai angka (0=Senin, 1=Selasa, 2=Rabu, 3=Kamis, 4=Jumat, 5=Sabtu, 6=Minggu)
- startTime: Waktu mulai dalam format "HH:mm" (24 jam)
- endTime: Waktu selesai dalam format "HH:mm" (24 jam)
- room: Ruangan kelas (jika terlihat)
- building: Gedung (jika terlihat)
- isOnline: Apakah kelas online (true/false)
- meetingUrl: Link meeting online (jika terlihat)
- classGroup: Kelas/grup (jika terlihat)
- academicPeriod: Periode akademik/semester (jika terlihat)
- confidence: Tingkat keyakinan ("high", "medium", atau "low")
- uncertainFields: Array string berisi nama field yang tidak yakin

ATURAN PENTING:
1. JANGAN mengarang informasi yang tidak terlihat di gambar.
2. Jika tidak yakin dengan suatu field, masukkan ke uncertainFields.
3. Jika waktu tidak terbaca jelas, beri confidence "low".
4. Format waktu harus "HH:mm" (24 jam), misalnya "08:00", "13:30".
5. Perhatikan berbagai format tabel dan layout yang berbeda-beda.

Balas dalam format JSON SAJA dengan struktur:
{
  "courses": [
    {
      "courseName": "...",
      "courseCode": "...",
      "lecturer": "...",
      "dayOfWeek": 0,
      "startTime": "08:00",
      "endTime": "10:30",
      "room": "...",
      "building": null,
      "isOnline": false,
      "meetingUrl": null,
      "classGroup": null,
      "academicPeriod": null,
      "confidence": "high",
      "uncertainFields": []
    }
  ]
}`;

function parseDayOfWeek(value: number | string | undefined): DayOfWeek {
  if (typeof value === "number" && value >= 0 && value <= 6) return value as DayOfWeek;
  if (typeof value === "string") {
    const num = parseInt(value, 10);
    if (!isNaN(num) && num >= 0 && num <= 6) return num as DayOfWeek;
    const lower = value.toLowerCase();
    const dayMap: Record<string, DayOfWeek> = {
      senin: 0, monday: 0, mon: 0, sel: 1, selasa: 1, tuesday: 1, tue: 1,
      rabu: 2, wednesday: 2, wed: 2, kamis: 3, thursday: 3, thu: 3,
      jumat: 4, jum: 4, friday: 4, fri: 4, sabtu: 5, saturday: 5, sat: 5,
      minggu: 6, sunday: 6, sun: 6,
    };
    if (lower in dayMap) return dayMap[lower];
  }
  return 0;
}

function parseConfidence(value?: string): number {
  if (!value) return 0.5;
  switch (value.toLowerCase()) {
    case "high": return 0.9;
    case "medium": return 0.7;
    case "low": return 0.4;
    default: return 0.5;
  }
}

function rawToExtractedCourse(raw: RawExtractedItem): ExtractedCourse {
  const confidence = parseConfidence(raw.confidence);
  const missingCore = !raw.courseName || !raw.startTime || !raw.endTime;
  return {
    tempId: generateId("ext"),
    code: raw.courseCode || null,
    name: raw.courseName?.trim() || "",
    credits: null,
    lecturer: raw.lecturer?.trim() || null,
    dayOfWeek: parseDayOfWeek(raw.dayOfWeek),
    startTime: raw.startTime || "",
    endTime: raw.endTime || "",
    room: raw.room || raw.building || null,
    sessionType: "lecture",
    confidence,
    needsReview:
      missingCore || confidence < 0.8 || (raw.uncertainFields?.length ?? 0) > 0,
    rawText: null,
  };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export async function extractScheduleFromImage(
  imageBase64: string,
  mimeType: string,
  fileName: string,
  aiAuth?: AIAuthConfig
): Promise<ScheduleExtractionResult> {
  const startTime = Date.now();

  if (!aiAuth?.apiKey?.trim()) {
    return {
      id: generateId("extract"),
      sourceFileName: fileName,
      sourceFileType: mimeType,
      status: "failed",
      courses: [],
      warnings: [
        "API key AI Anda belum diatur. Silakan pilih provider dan masukkan API key Anda di halaman Pengaturan.",
      ],
      extractedAt: new Date().toISOString(),
      processingTimeMs: Date.now() - startTime,
    };
  }

  try {
    const response = await generateVisionJSON({
      prompt: EXTRACTION_PROMPT,
      imageBase64,
      mimeType,
      responseFormat: "json",
      temperature: 0.1,
      maxTokens: 8192,
      auth: aiAuth,
    });

    // Parse the JSON response
    let parsed: { courses?: RawExtractedItem[] };
    try {
      parsed = JSON.parse(response.text);
    } catch {
      // Try extracting JSON from markdown code blocks
      const jsonMatch = response.text.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[1]);
      } else {
        throw new Error("Respons AI bukan JSON yang valid.");
      }
    }

    const rawCourses = parsed.courses ?? [];
    if (rawCourses.length === 0) {
      return {
        id: generateId("extract"),
        sourceFileName: fileName,
        sourceFileType: mimeType,
        status: "partial",
        courses: [],
        warnings: [
          "AI tidak menemukan informasi jadwal kuliah di gambar ini. Pastikan gambar berisi tabel jadwal yang jelas.",
        ],
        extractedAt: new Date().toISOString(),
        processingTimeMs: Date.now() - startTime,
      };
    }

    const courses = rawCourses.map((raw) => rawToExtractedCourse(raw));

    const warnings: string[] = [];
    const needsReviewCount = courses.filter((c) => c.needsReview).length;
    if (needsReviewCount > 0) {
      warnings.push(
        `${needsReviewCount} mata kuliah memiliki informasi yang perlu dikonfirmasi (ditandai kuning).`
      );
    }

    return {
      id: generateId("extract"),
      sourceFileName: fileName,
      sourceFileType: mimeType,
      status: courses.length > 0 ? "success" : "partial",
      courses,
      warnings,
      extractedAt: new Date().toISOString(),
      processingTimeMs: Date.now() - startTime,
    };
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Terjadi kesalahan tidak diketahui.";

    return {
      id: generateId("extract"),
      sourceFileName: fileName,
      sourceFileType: mimeType,
      status: "failed",
      courses: [],
      warnings: [
        `Gagal mengekstrak jadwal: ${errorMessage}`,
        "Pastikan gambar yang diunggah berisi tabel jadwal kuliah yang jelas dan terbaca.",
      ],
      extractedAt: new Date().toISOString(),
      processingTimeMs: Date.now() - startTime,
    };
  }
}
