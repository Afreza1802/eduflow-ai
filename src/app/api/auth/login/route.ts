import { NextRequest, NextResponse } from "next/server";
import { authenticateLocalUser, signSessionToken } from "@/lib/auth-local";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: "Email dan kata sandi wajib diisi." },
        { status: 400 }
      );
    }

    const isSupabaseConfigured = Boolean(
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );

    // 1. Check local admin/user registry first if Supabase is not configured
    if (!isSupabaseConfigured) {
      const account = authenticateLocalUser(email, password);
      if (!account) {
        return NextResponse.json(
          { success: false, error: "Email atau kata sandi salah." },
          { status: 401 }
        );
      }

      const token = signSessionToken({
        id: account.id,
        email: account.email,
        fullName: account.fullName,
        role: account.role,
      });

      const response = NextResponse.json({
        success: true,
        user: {
          id: account.id,
          email: account.email,
          fullName: account.fullName,
          role: account.role,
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

    // 2. Supabase Authentication
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.user) {
      return NextResponse.json(
        {
          success: false,
          error: "Email atau kata sandi yang Anda masukkan salah.",
        },
        { status: 401 }
      );
    }

    // Determine role from profiles table or ADMIN_EMAIL env
    const adminEmail = (process.env.ADMIN_EMAIL || "admin@eduflow.id").toLowerCase();
    let role: "admin" | "user" =
      data.user.email?.toLowerCase() === adminEmail ? "admin" : "user";

    const { data: profileData } = await supabase
      .from("profiles")
      .select("role, full_name")
      .eq("id", data.user.id)
      .maybeSingle();

    if (profileData?.role === "admin") {
      role = "admin";
    }

    const fullName =
      profileData?.full_name ||
      (data.user.user_metadata?.full_name as string | undefined) ||
      data.user.email?.split("@")[0] ||
      "Mahasiswa";

    const token = signSessionToken({
      id: data.user.id,
      email: data.user.email ?? email.trim(),
      fullName,
      role,
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: data.user.id,
        email: data.user.email ?? email.trim(),
        fullName,
        role,
        emailVerified: Boolean(data.user.email_confirmed_at),
        createdAt: data.user.created_at,
        updatedAt: data.user.updated_at ?? data.user.created_at,
      },
    });

    response.cookies.set("eduflow_session", token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch (err) {
    console.error("[Auth Login API] Error:", err);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat masuk." },
      { status: 500 }
    );
  }
}
