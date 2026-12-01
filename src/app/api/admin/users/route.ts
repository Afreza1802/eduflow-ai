import { NextRequest, NextResponse } from "next/server";
import {
  listLocalAccounts,
  updateLocalAccountRole,
  verifySessionToken,
} from "@/lib/auth-local";
import type { UserRole } from "@/lib/types";

export async function GET(request: NextRequest) {
  const token = request.cookies.get("eduflow_session")?.value;
  const session = verifySessionToken(token);

  if (!session || session.role !== "admin") {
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

export async function PATCH(request: NextRequest) {
  const token = request.cookies.get("eduflow_session")?.value;
  const session = verifySessionToken(token);

  if (!session || session.role !== "admin") {
    return NextResponse.json(
      { success: false, error: "Akses ditolak. Khusus Admin." },
      { status: 403 }
    );
  }

  const { email, role } = (await request.json()) as {
    email?: string;
    role?: UserRole;
  };

  if (!email || (role !== "admin" && role !== "user")) {
    return NextResponse.json(
      { success: false, error: "Email dan role ('admin' | 'user') wajib valid." },
      { status: 400 }
    );
  }

  if (email.toLowerCase() === session.email.toLowerCase() && role !== "admin") {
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
