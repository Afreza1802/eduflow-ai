import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-session";

interface StoredScheduleData {
  schedule: {
    id: string;
    name: string;
    semester: string;
    academicYear: string;
    courseCount: number;
    updatedAt: string;
  };
  courses: unknown[];
}

const SCHEDULES_FILE = path.join(process.cwd(), ".eduflow-schedules.json");

const globalForSchedules = globalThis as unknown as {
  eduflowSchedules?: Map<string, StoredScheduleData>;
};

function getScheduleStore(): Map<string, StoredScheduleData> {
  if (!globalForSchedules.eduflowSchedules) {
    const store = new Map<string, StoredScheduleData>();
    try {
      if (fs.existsSync(SCHEDULES_FILE)) {
        const raw = fs.readFileSync(SCHEDULES_FILE, "utf-8");
        const parsed = JSON.parse(raw) as Record<string, StoredScheduleData>;
        for (const [userId, data] of Object.entries(parsed)) {
          store.set(userId, data);
        }
      }
    } catch {
      // Ignore read/parse errors
    }
    globalForSchedules.eduflowSchedules = store;
  }
  return globalForSchedules.eduflowSchedules;
}

function saveScheduleStore(store: Map<string, StoredScheduleData>): void {
  try {
    const obj = Object.fromEntries(store.entries());
    fs.writeFileSync(SCHEDULES_FILE, JSON.stringify(obj, null, 2), "utf-8");
  } catch {
    // Ignore write errors in read-only serverless environments
  }
}

// --- GET: fetch user schedule ---
export async function GET(request: NextRequest) {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return NextResponse.json(
      { success: false, error: "Sesi berakhir. Silakan masuk terlebih dahulu." },
      { status: 401 }
    );
  }

  const store = getScheduleStore();
  const saved = store.get(user.id);

  return NextResponse.json({
    success: true,
    schedule: saved?.schedule ?? null,
    courses: saved?.courses ?? [],
  });
}

// --- POST: save confirmed schedule ---
export async function POST(request: NextRequest) {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return NextResponse.json(
      { success: false, error: "Sesi berakhir. Silakan masuk terlebih dahulu." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const { courses, scheduleName, semester, academicYear } = body;

    if (!courses || !Array.isArray(courses) || courses.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Data mata kuliah diperlukan. Pastikan minimal satu mata kuliah terkonfirmasi.",
        },
        { status: 400 }
      );
    }

    const schedule = {
      id: `local_${user.id}_${Date.now()}`,
      name: scheduleName || "Jadwal Saya",
      semester: semester || "-",
      academicYear: academicYear || "-",
      courseCount: courses.length,
      updatedAt: new Date().toISOString(),
    };

    const store = getScheduleStore();
    store.set(user.id, { schedule, courses });
    saveScheduleStore(store);

    return NextResponse.json({
      success: true,
      message: "Jadwal berhasil disimpan.",
      schedule,
    });
  } catch (error) {
    console.error("[Schedule API] POST error:", error);
    return NextResponse.json(
      { success: false, error: "Gagal menyimpan jadwal. Silakan coba lagi." },
      { status: 500 }
    );
  }
}
