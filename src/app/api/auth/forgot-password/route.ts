import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const { email } = (await request.json()) as { email?: string };
    const trimmedEmail = email?.trim() ?? "";

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      return NextResponse.json(
        { success: false, error: "Format email tidak valid." },
        { status: 400 }
      );
    }

    const isSupabaseConfigured = Boolean(
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );

    if (isSupabaseConfigured) {
      try {
        const supabase = await createClient();
        const appUrl =
          process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;

        const { error } = await supabase.auth.resetPasswordForEmail(
          trimmedEmail,
          { redirectTo: `${appUrl}/pengaturan` }
        );

        if (!error) {
          return NextResponse.json({
            success: true,
            mode: "supabase",
            message:
              "Tautan reset kata sandi telah dikirim ke email Anda. Silakan periksa kotak masuk atau folder spam.",
          });
        }

        const msg = (error.message || "").toLowerCase();
        const isNetworkError =
          error.name === "AuthRetryableFetchError" ||
          error.status === 0 ||
          msg.includes("fetch failed") ||
          msg.includes("enotfound");

        if (!isNetworkError) {
          return NextResponse.json(
            { success: false, error: error.message },
            { status: 400 }
          );
        }
      } catch {
        // Fall through to local-mode guidance when Supabase is unreachable
      }
    }

    return NextResponse.json({
      success: true,
      mode: "local",
      message:
        "Mode autentikasi lokal aktif (tanpa layanan email). Hubungi Admin di Panel Admin untuk mereset kata sandi akun Anda, atau ubah kata sandi di halaman Pengaturan setelah masuk.",
    });
  } catch (err) {
    console.error("[Auth Forgot Password API] Error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memproses permintaan reset kata sandi." },
      { status: 500 }
    );
  }
}
