import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-session";
import { generateText, type AIAuthConfig } from "@/lib/ai/provider";

type ToolAction = "flashcards" | "quiz" | "study_plan" | "summarize";

export async function POST(request: NextRequest) {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return NextResponse.json(
      { success: false, error: "Silakan masuk terlebih dahulu untuk menggunakan Study Tools AI." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const {
      action,
      topic,
      materialText,
      examDate,
      difficulty = "medium",
      count = 5,
      aiConfig,
    } = body as {
      action: ToolAction;
      topic?: string;
      materialText?: string;
      examDate?: string;
      difficulty?: string;
      count?: number;
      aiConfig?: AIAuthConfig;
    };

    if (!action) {
      return NextResponse.json(
        { success: false, error: "Jenis aksi AI diperlukan." },
        { status: 400 }
      );
    }

    if (!topic?.trim() && !materialText?.trim()) {
      return NextResponse.json(
        {
          success: false,
          error: "Masukkan topik atau pilih materi belajar terlebih dahulu.",
        },
        { status: 400 }
      );
    }

    const contextLabel = topic?.trim() || "Materi Terunggah";

    if (!aiConfig?.apiKey?.trim() && !process.env.AI_API_KEY?.trim()) {
      return NextResponse.json(
        {
          success: false,
          error:
            "API key AI belum diatur. Silakan isi AI_API_KEY di .env.local atau masukkan API key Anda di halaman Pengaturan.",
        },
        { status: 400 }
      );
    }

    const sourceSnippet = materialText
      ? `\n\nGunakan materi berikut sebagai referensi utama:\n${materialText.slice(0, 6000)}`
      : "";

    let prompt = "";
    if (action === "flashcards") {
      prompt = `Buatkan ${count} flashcard belajar dalam Bahasa Indonesia tentang topik "${contextLabel}" (tingkat: ${difficulty}). Jangan mengarang jadwal kuliah atau nama dosen.${sourceSnippet}

Balas HANYA dalam format JSON:
{
  "cards": [
    { "front": "Pertanyaan atau istilah", "back": "Jawaban ringkas dan jelas", "hint": "Petunjuk singkat" }
  ]
}`;
    } else if (action === "quiz") {
      prompt = `Buatkan ${count} soal kuis pilihan ganda dalam Bahasa Indonesia tentang topik "${contextLabel}" (tingkat: ${difficulty}). Jangan mengarang jadwal kuliah atau nama dosen.${sourceSnippet}

Balas HANYA dalam format JSON:
{
  "questions": [
    {
      "question": "Pertanyaan",
      "options": ["Pilihan A", "Pilihan B", "Pilihan C", "Pilihan D"],
      "correctIndex": 0,
      "explanation": "Penjelasan mengapa jawaban tersebut benar"
    }
  ]
}`;
    } else if (action === "study_plan") {
      prompt = `Buatkan rencana belajar terstruktur dalam Bahasa Indonesia untuk topik "${contextLabel}"${examDate ? ` dengan target ujian tanggal ${examDate}` : " selama 5 hari"}. Jangan mengarang jadwal kuliah atau nama dosen.${sourceSnippet}

Balas HANYA dalam format JSON:
{
  "title": "Judul Rencana Belajar",
  "sessions": [
    { "day": "Hari 1", "topic": "Subtopik yang dipelajari", "durationMinutes": 45, "goal": "Target pemahaman" }
  ]
}`;
    } else {
      prompt = `Ringkas materi berikut secara jelas dan terstruktur dalam Bahasa Indonesia:${sourceSnippet || `\nTopik: ${contextLabel}`}`;
      const res = await generateText({
        prompt,
        temperature: 0.4,
        maxTokens: 2048,
        auth: aiConfig,
      });
      return NextResponse.json({
        success: true,
        data: { summary: res.text },
      });
    }

    const aiRes = await generateText({
      prompt,
      temperature: 0.3,
      maxTokens: 4096,
      auth: aiConfig,
    });
    let parsed: unknown;
    try {
      parsed = JSON.parse(aiRes.text);
    } catch {
      const match = aiRes.text.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (match) {
        parsed = JSON.parse(match[1]);
      } else {
        throw new Error("Respons AI tidak dalam format JSON yang diharapkan.");
      }
    }

    return NextResponse.json({
      success: true,
      data: parsed,
    });
  } catch (error) {
    console.error("[AI Study Tools API] Error:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Gagal memproses permintaan AI.",
      },
      { status: 500 }
    );
  }
}
