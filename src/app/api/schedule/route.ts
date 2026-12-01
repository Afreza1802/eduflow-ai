import { NextRequest, NextResponse } from "next/server";

/**
 * Schedule API — GET (fetch) and POST (save).
 */

// --- GET: fetch user schedule ---
export async function GET() {
  return NextResponse.json({
    success: true,
    schedule: null,
    courses: [],
  });
}

// --- POST: save confirmed schedule ---
export async function POST(request: NextRequest) {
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

    return NextResponse.json({
      success: true,
      message: "Jadwal berhasil disimpan.",
      schedule: {
        id: `local_${Date.now()}`,
        name: scheduleName || "Jadwal Saya",
        semester: semester || "-",
        academicYear: academicYear || "-",
        courseCount: courses.length,
      },
    });
  } catch (error) {
    console.error("[Schedule API] POST error:", error);
    return NextResponse.json(
      { success: false, error: "Gagal menyimpan jadwal. Silakan coba lagi." },
      { status: 500 }
    );
  }
}
