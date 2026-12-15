import { NextRequest, NextResponse } from "next/server";
import {
  updateLocalPassword,
  verifyLocalAccountPassword,
} from "@/lib/auth-local";
import { getAuthenticatedUser } from "@/lib/auth-session";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthenticatedUser(request);
    if (!authUser) {
      return NextResponse.json(
        { success: false, error: "Sesi berakhir. Silakan masuk kembali." },
        { status: 401 }
      );
    }

    const { currentPassword, newPassword } = (await request.json()) as {
      currentPassword?: string;
      newPassword?: string;
    };

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        {
          success: false,
          error: "Kata sandi saat ini dan kata sandi baru wajib diisi.",
        },
        { status: 400 }
      );
    }

    if (newPassword.length < 8) {
      return NextResponse.json(
        {
          success: false,
          error: "Kata sandi baru minimal harus 8 karakter.",
        },
        { status: 400 }
      );
    }

    if (authUser.source === "supabase") {
      try {
        const supabase = await createClient();
        const { error: verifyErr } = await supabase.auth.signInWithPassword({
          email: authUser.email,
          password: currentPassword,
        });

        if (verifyErr) {
          return NextResponse.json(
            { success: false, error: "Kata sandi saat ini salah." },
            { status: 400 }
          );
        }

        const { error: updateErr } = await supabase.auth.updateUser({
          password: newPassword,
        });

        if (updateErr) {
          return NextResponse.json(
            { success: false, error: updateErr.message },
            { status: 400 }
          );
        }

        return NextResponse.json({
          success: true,
          message: "Kata sandi berhasil diperbarui.",
        });
      } catch {
        // Fall through to local password update if Supabase became unreachable
      }
    }

    if (!verifyLocalAccountPassword(authUser.email, currentPassword)) {
      return NextResponse.json(
        { success: false, error: "Kata sandi saat ini salah." },
        { status: 400 }
      );
    }

    const updated = updateLocalPassword(authUser.email, newPassword);
    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Akun tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Kata sandi berhasil diperbarui.",
    });
  } catch (err) {
    console.error("[Auth Change Password API] Error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memperbarui kata sandi." },
      { status: 500 }
    );
  }
}
