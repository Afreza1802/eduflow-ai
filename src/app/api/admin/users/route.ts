import { NextRequest, NextResponse } from "next/server";
import {
  createLocalAccountByAdmin,
  deleteLocalAccount,
  listLocalAccounts,
  updateLocalAccountRole,
  updateLocalPassword,
} from "@/lib/auth-local";
import { getAuthenticatedUser } from "@/lib/auth-session";
import type { UserRole } from "@/lib/types";

async function requireAdmin(request: NextRequest) {
  const user = await getAuthenticatedUser(request);
  if (!user || user.role !== "admin") {
    return null;
  }
  return user;
}

export async function GET(request: NextRequest) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json(
      { success: false, error: "Akses ditolak. Khusus Admin." },
      { status: 403 }
    );
  }

  return NextResponse.json({
    success: true,
    users: listLocalAccounts(),
  });
}

export async function POST(request: NextRequest) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json(
      { success: false, error: "Akses ditolak. Khusus Admin." },
      { status: 403 }
    );
  }

  const { email, fullName, password, role } = (await request.json()) as {
    email?: string;
    fullName?: string;
    password?: string;
    role?: UserRole;
  };

  if (!email?.trim() || !fullName?.trim() || !password) {
    return NextResponse.json(
      { success: false, error: "Nama lengkap, email, dan kata sandi wajib diisi." },
      { status: 400 }
    );
  }

  if (password.length < 8) {
    return NextResponse.json(
      { success: false, error: "Kata sandi minimal harus 8 karakter." },
      { status: 400 }
    );
  }

  const targetRole: UserRole = role === "admin" ? "admin" : "user";
  const { account, error } = createLocalAccountByAdmin({
    email,
    fullName,
    password,
    role: targetRole,
  });

  if (error || !account) {
    return NextResponse.json(
      { success: false, error: error || "Gagal membuat akun." },
      { status: 400 }
    );
  }

  return NextResponse.json({ success: true, user: account }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json(
      { success: false, error: "Akses ditolak. Khusus Admin." },
      { status: 403 }
    );
  }

  const { email, role, newPassword } = (await request.json()) as {
    email?: string;
    role?: UserRole;
    newPassword?: string;
  };

  if (!email?.trim()) {
    return NextResponse.json(
      { success: false, error: "Email pengguna wajib diisi." },
      { status: 400 }
    );
  }

  // Password reset by admin
  if (typeof newPassword === "string") {
    if (newPassword.length < 8) {
      return NextResponse.json(
        { success: false, error: "Kata sandi baru minimal harus 8 karakter." },
        { status: 400 }
      );
    }

    const updated = updateLocalPassword(email, newPassword);
    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Pengguna tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Kata sandi untuk ${email} berhasil direset.`,
    });
  }

  if (role !== "admin" && role !== "user") {
    return NextResponse.json(
      { success: false, error: "Role ('admin' | 'user') wajib valid." },
      { status: 400 }
    );
  }

  if (email.toLowerCase() === admin.email.toLowerCase() && role !== "admin") {
    return NextResponse.json(
      { success: false, error: "Anda tidak dapat menurunkan role akun Anda sendiri." },
      { status: 400 }
    );
  }

  const updated = updateLocalAccountRole(email, role);
  if (!updated) {
    return NextResponse.json(
      { success: false, error: "Pengguna tidak ditemukan." },
      { status: 404 }
    );
  }

  return NextResponse.json({ success: true, user: updated });
}

export async function DELETE(request: NextRequest) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json(
      { success: false, error: "Akses ditolak. Khusus Admin." },
      { status: 403 }
    );
  }

  const { email } = (await request.json()) as { email?: string };
  if (!email?.trim()) {
    return NextResponse.json(
      { success: false, error: "Email pengguna wajib diisi." },
      { status: 400 }
    );
  }

  if (email.trim().toLowerCase() === admin.email.toLowerCase()) {
    return NextResponse.json(
      { success: false, error: "Anda tidak dapat menghapus akun Anda sendiri." },
      { status: 400 }
    );
  }

  const deleted = deleteLocalAccount(email);
  if (!deleted) {
    return NextResponse.json(
      { success: false, error: "Pengguna tidak ditemukan." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    success: true,
    message: `Akun ${email} berhasil dihapus.`,
  });
}
