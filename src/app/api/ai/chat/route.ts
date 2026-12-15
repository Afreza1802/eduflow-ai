import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-session";
import { generateText, type AIAuthConfig } from "@/lib/ai/provider";

export async function POST(request: NextRequest) {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return NextResponse.json(
      { success: false, error: "Silakan masuk terlebih dahulu untuk menggunakan Asisten AI." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const { messages, courseContext, materialContext, aiConfig } = body as {
      messages: { role: string; content: string }[];
      courseContext?: string;
      materialContext?: string;
      aiConfig?: AIAuthConfig;
    };

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { success: false, error: "Pesan diperlukan." },
        { status: 400 }
      );
    }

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

    // Build the system prompt
    let systemPrompt = `Kamu adalah EduFlow, asisten belajar pribadi untuk mahasiswa Indonesia.

PERANMU:
- Membantu mahasiswa MEMAHAMI materi, bukan sekadar memberikan jawaban.
- Jelaskan konsep dengan bahasa sederhana dan contoh relevan.
- Gunakan pendekatan Socratic: ajukan pertanyaan balik untuk menguji pemahaman.
- Berikan petunjuk sebelum mengungkap jawaban langsung.
- Identifikasi kesalahpahaman dan koreksi dengan lembut.
- Dorong pemikiran mandiri dan kritis.

ATURAN KETAT DATA AKADEMIK:
- JANGAN PERNAH mengarang atau mengasumsikan nama mata kuliah, jadwal kuliah, nama dosen, ruangan kelas, nilai, atau materi belajar yang tidak diberikan oleh pengguna.
- Jika pengguna belum mengunggah materi atau informasi yang dibutuhkan tidak tersedia, sampaikan dengan jujur bahwa informasi tersebut belum ada dan minta pengguna melengkapinya.

BAHASA: Gunakan Bahasa Indonesia yang natural dan akademis.

FORMAT:
- Gunakan markdown untuk formatting.
- Strukturkan jawaban dengan heading, list, atau tabel jika membantu.`;

    if (courseContext) {
      systemPrompt += `\n\nKONTEKS MATA KULIAH: ${courseContext}`;
    }
    if (materialContext) {
      systemPrompt += `\n\nKONTEKS MATERI:\n${materialContext}`;
    }

    // Build conversation
    const conversationText = messages
      .map((m: { role: string; content: string }) =>
        `${m.role === "user" ? "Mahasiswa" : "Asisten"}: ${m.content}`
      )
      .join("\n\n");

    const response = await generateText({
      prompt: conversationText,
      systemPrompt,
      temperature: 0.7,
      maxTokens: 2048,
      auth: aiConfig,
    });

    return NextResponse.json({
      success: true,
      message: {
        role: "assistant",
        content: response.text,
        tokensUsed: response.tokensUsed,
        model: response.model,
      },
    });
  } catch (error) {
    console.error("[AI Chat API] Error:", error);
    const errorMsg =
      error instanceof Error ? error.message : "Terjadi kesalahan.";
    return NextResponse.json(
      { success: false, error: errorMsg },
      { status: 500 }
    );
  }
}
