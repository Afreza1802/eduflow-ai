import type { NextRequest } from "next/server";
import { verifySessionToken } from "@/lib/auth-local";
import { createClient } from "@/lib/supabase/server";
import type { UserRole } from "@/lib/types";

export interface AuthenticatedUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  source: "supabase" | "local";
}

/**
 * Resolves the authenticated user from either Supabase Auth or the `eduflow_session` cookie.
 * Safely returns null if neither is present or valid.
 */
export async function getAuthenticatedUser(
  request: NextRequest
): Promise<AuthenticatedUser | null> {
  const token = request.cookies.get("eduflow_session")?.value;
  const localSession = verifySessionToken(token);

  const isSupabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  if (isSupabaseConfigured) {
    try {
      const supabase = await createClient();
      const {
        data: { user: sbUser },
      } = await supabase.auth.getUser();

      if (sbUser) {
        const adminEmail = (
          process.env.ADMIN_EMAIL || "admin@eduflow.id"
        ).toLowerCase();
        const role: UserRole =
          localSession?.role === "admin" ||
          sbUser.email?.toLowerCase() === adminEmail
            ? "admin"
            : "user";

        return {
          id: sbUser.id,
          email: sbUser.email ?? localSession?.email ?? "",
          fullName:
            (sbUser.user_metadata?.full_name as string | undefined) ||
            localSession?.fullName ||
            sbUser.email?.split("@")[0] ||
            "Mahasiswa",
          role,
          source: "supabase",
        };
      }
    } catch {
      // Fall back to local session if Supabase is unreachable
    }
  }

  if (localSession) {
    return {
      id: localSession.id,
      email: localSession.email,
      fullName: localSession.fullName,
      role: localSession.role,
      source: "local",
    };
  }

  return null;
}
