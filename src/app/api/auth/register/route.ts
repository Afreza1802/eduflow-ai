import { NextRequest, NextResponse } from "next/server";
import { registerLocalUser, signSessionToken } from "@/lib/auth-local";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const { email, password, fullName } = await request.json();

    if (!email || !password || !fullName) {
      return NextResponse.json(
        { success: false, error: "Nama lengkap, email, dan kata sandi wajib diisi." },
        { status: 400 }
      );
    }

    const isSupabaseConfigured = Boolean(
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );

    if (!isSupabaseConfigured) {
      const { account, error } = registerLocalUser(email, password, fullName);
      if (error || !account) {
        return NextResponse.json(
          { success: false, error: error || "Gagal mendaftar." },
          { status: 400 }
        );
      }

      const token = signSessionToken({
        id: account.id,
        email: account.email,
        fullName: account.fullName,
        role: "user",
      });

      const response = NextResponse.json({
        success: true,
        user: {
          id: account.id,
          email: account.email,
          fullName: account.fullName,
          role: "user",
          emailVerified: true,
          createdAt: account.createdAt,
          updatedAt: account.createdAt,
        },
      });

      response.cookies.set("eduflow_session", token, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 7 * 24 * 60 * 60,
      });

      return response;
    }

    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          role: "user",
        },
      },
    });

    if (error) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      needsConfirmation: !data.session,
      user: data.user
        ? {
            id: data.user.id,
            email: data.user.email,
            fullName: fullName.trim(),
            role: "user",
          }
        : null,
    });
  } catch (err) {
    console.error("[Auth Register API] Error:", err);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat mendaftar." },
      { status: 500 }
    );
  }
}
