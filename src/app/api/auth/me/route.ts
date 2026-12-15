import { connection, NextRequest, NextResponse } from "next/server";
import { verifySessionToken } from "@/lib/auth-local";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  await connection();
  try {
    const token = request.cookies.get("eduflow_session")?.value;
    const session = verifySessionToken(token);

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
        let role: "admin" | "user" =
          sbUser.email?.toLowerCase() === adminEmail ? "admin" : "user";

        const { data: profileData } = await supabase
          .from("profiles")
          .select("role, full_name, avatar_url, university, major, semester, timezone")
          .eq("id", sbUser.id)
          .maybeSingle();

        if (profileData?.role === "admin") {
          role = "admin";
        }

        const fullName =
          profileData?.full_name ||
          (sbUser.user_metadata?.full_name as string | undefined) ||
          sbUser.email?.split("@")[0] ||
          "Mahasiswa";

        return NextResponse.json({
          success: true,
          user: {
            id: sbUser.id,
            email: sbUser.email ?? "",
            fullName,
            role,
            avatarUrl: profileData?.avatar_url ?? null,
            emailVerified: Boolean(sbUser.email_confirmed_at),
            createdAt: sbUser.created_at,
            updatedAt: sbUser.updated_at ?? sbUser.created_at,
          },
          profile: profileData
            ? {
                id: sbUser.id,
                userId: sbUser.id,
                fullName,
                displayName: fullName,
                avatarUrl: profileData.avatar_url ?? null,
                university: profileData.university ?? null,
                faculty: null,
                major: profileData.major ?? null,
                semester: profileData.semester ?? null,
                studentIdNumber: null,
                timezone: profileData.timezone ?? "Asia/Jakarta",
                language: "id" as const,
                dailyStudyGoalMinutes: 60,
                preferredTheme: "modern-university" as const,
                onboardingCompleted: true,
                createdAt: sbUser.created_at,
                updatedAt: sbUser.updated_at ?? sbUser.created_at,
              }
            : null,
        });
        }
      } catch (sbErr) {
        console.warn("[Auth Me API] Supabase unreachable, falling back to local session:", sbErr);
      }
    }

    if (session) {
      return NextResponse.json({
        success: true,
        user: {
          id: session.id,
          email: session.email,
          fullName: session.fullName,
          role: session.role,
          emailVerified: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        profile: null,
      });
    }

    return NextResponse.json({ success: false, user: null, profile: null }, { status: 401 });
  } catch (err) {
    console.error("[Auth Me API] Error:", err);
    return NextResponse.json(
      { success: false, user: null, profile: null },
      { status: 500 }
    );
  }
}
