import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-session";
import {
  extractScheduleFromImage,
  detectScheduleConflicts,
} from "@/lib/ai/schedule-extractor";
import type { AIAuthConfig, AIProvider } from "@/lib/ai/provider";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED_TYPES = [
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "application/pdf",
];

export async function POST(request: NextRequest) {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return NextResponse.json(
      { success: false, error: "Silakan masuk terlebih dahulu untuk mengekstrak jadwal." },
      { status: 401 }
    );
  }

  try {
    const contentType = request.headers.get("content-type") ?? "";

    let imageBase64: string;
    let mimeType: string;
    let fileName: string;
    let aiAuth: AIAuthConfig | undefined;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file") as File | null;
      const aiProvider = (formData.get("aiProvider") as string | null) || undefined;
      const aiApiKey = (formData.get("aiApiKey") as string | null) || undefined;
      const aiModel = (formData.get("aiModel") as string | null) || undefined;
      if (aiApiKey) {
        aiAuth = {
          provider: aiProvider as AIProvider | undefined,
          apiKey: aiApiKey,
          model: aiModel,
        };
      }

      if (!file) {
        return NextResponse.json(
          {
            success: false,
            error: "Tidak ada file yang diunggah. Silakan pilih file gambar atau PDF.",
          },
          { status: 400 }
        );
      }

      if (!ALLOWED_TYPES.includes(file.type)) {
        return NextResponse.json(
          {
            success: false,
            error: `Format file "${file.type}" tidak didukung. Gunakan JPG, PNG, WEBP, atau PDF.`,
          },
          { status: 400 }
        );
      }

      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          {
            success: false,
            error: `Ukuran file (${(file.size / 1024 / 1024).toFixed(1)} MB) melebihi batas maksimal 10 MB.`,
          },
          { status: 400 }
        );
      }

      const buffer = await file.arrayBuffer();
      imageBase64 = Buffer.from(buffer).toString("base64");
      mimeType = file.type;
      fileName = file.name;
    } else {
      // JSON body
      const body = await request.json();
      if (!body.imageBase64 || !body.mimeType) {
        return NextResponse.json(
          {
            success: false,
            error: "Data gambar (imageBase64 dan mimeType) diperlukan.",
          },
          { status: 400 }
        );
      }

      imageBase64 = body.imageBase64;
      mimeType = body.mimeType;
      fileName = body.fileName ?? "uploaded-file";
      if (body.aiConfig?.apiKey) {
        aiAuth = body.aiConfig;
      }

      if (!ALLOWED_TYPES.includes(mimeType)) {
        return NextResponse.json(
          {
            success: false,
            error: `Format file "${mimeType}" tidak didukung.`,
          },
          { status: 400 }
        );
      }
    }

    const result = await extractScheduleFromImage(
      imageBase64,
      mimeType,
      fileName,
      aiAuth
    );
    const conflicts = detectScheduleConflicts(result.courses);

    if (result.status === "failed") {
      return NextResponse.json(
        {
          success: false,
          error:
            result.warnings[0] ||
            "Gagal mengekstrak jadwal dari file yang diunggah.",
          extraction: result,
          conflicts,
        },
        { status: 422 }
      );
    }

    return NextResponse.json({
      success: true,
      extraction: result,
      conflicts,
    });
  } catch (error) {
    console.error("[Schedule Extract API] Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Terjadi kesalahan saat memproses file. Silakan coba lagi.",
      },
      { status: 500 }
    );
  }
}
