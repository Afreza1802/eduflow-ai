import { NextRequest, NextResponse } from "next/server";
import { registerLocalUser, signSessionToken } from "@/lib/auth-local";
import { createClient } from "@/lib/supabase/server";

function handleLocalRegister(email: string, password: string, fullName: string) {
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
    needsConfirmation: false,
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

function isSupabaseNetworkError(error: { name?: string; status?: number; message?: string }): boolean {
  const msg = (error.message || "").toLowerCase();
  return (
    error.name === "AuthRetryableFetchError" ||
    error.status === 0 ||
    msg.includes("fetch failed") ||
    msg.includes("enotfound") ||
    msg.includes("network")
  );
}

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
      return handleLocalRegister(email, password, fullName);
    }

    try {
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
        if (isSupabaseNetworkError(error)) {
          return handleLocalRegister(email, password, fullName);
        }
        return NextResponse.json(
          { success: false, error: error.message },
          { status: 400 }
        );
      }

      const needsConfirmation = !data.session;
      const response = NextResponse.json({
        success: true,
        needsConfirmation,
        user: data.user
          ? {
              id: data.user.id,
              email: data.user.email,
              fullName: fullName.trim(),
              role: "user",
            }
          : null,
      });

      if (!needsConfirmation && data.user) {
        const token = signSessionToken({
          id: data.user.id,
          email: data.user.email ?? email.trim(),
          fullName: fullName.trim(),
          role: "user",
        });
        response.cookies.set("eduflow_session", token, {
          httpOnly: true,
          sameSite: "lax",
          path: "/",
          maxAge: 7 * 24 * 60 * 60,
        });
      }

      return response;
    } catch (sbErr) {
      console.warn("[Auth Register API] Supabase unreachable, falling back to local:", sbErr);
      return handleLocalRegister(email, password, fullName);
    }
  } catch (err) {
    console.error("[Auth Register API] Error:", err);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan saat mendaftar." },
      { status: 500 }
    );
  }
}
