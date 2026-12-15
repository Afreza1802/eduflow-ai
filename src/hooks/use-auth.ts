"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { User as SupabaseUser } from "@supabase/supabase-js";

import { createClient } from "@/lib/supabase/client";
import type { ThemePresetId, User, UserProfile } from "@/lib/types";
import { useAppStore } from "@/stores/app-store";

interface ProfileRow {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  university: string | null;
  major: string | null;
  semester: number | null;
  timezone: string | null;
  preferences: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

export interface AuthActionResult<T = unknown> {
  data: T | null;
  error: Error | null;
}

function mapSupabaseUser(authUser: SupabaseUser): User {
  const fullNameMeta = authUser.user_metadata?.full_name;
  const avatarMeta = authUser.user_metadata?.avatar_url;

  return {
    id: authUser.id,
    email: authUser.email ?? "",
    fullName:
      typeof fullNameMeta === "string" && fullNameMeta.trim()
        ? fullNameMeta.trim()
        : authUser.email?.split("@")[0] ?? "Mahasiswa",
    avatarUrl: typeof avatarMeta === "string" ? avatarMeta : null,
    emailVerified: Boolean(authUser.email_confirmed_at),
    createdAt: authUser.created_at,
    updatedAt: authUser.updated_at ?? authUser.created_at,
  };
}

function mapProfileRow(row: ProfileRow): UserProfile {
  const prefs = row.preferences ?? {};
  const preferredTheme =
    typeof prefs.preferredTheme === "string"
      ? (prefs.preferredTheme as ThemePresetId)
      : "modern-university";

  return {
    id: row.id,
    userId: row.id,
    fullName: row.full_name ?? "Mahasiswa",
    displayName:
      typeof prefs.displayName === "string" ? prefs.displayName : row.full_name,
    avatarUrl: row.avatar_url,
    university: row.university,
    faculty: typeof prefs.faculty === "string" ? prefs.faculty : null,
    major: row.major,
    semester: row.semester,
    studentIdNumber:
      typeof prefs.studentIdNumber === "string" ? prefs.studentIdNumber : null,
    academicYear:
      typeof prefs.academicYear === "string" ? prefs.academicYear : null,
    bio: typeof prefs.bio === "string" ? prefs.bio : null,
    timezone: row.timezone ?? "Asia/Jakarta",
    language: prefs.language === "en" ? "en" : "id",
    dailyStudyGoalMinutes:
      typeof prefs.dailyStudyGoalMinutes === "number"
        ? prefs.dailyStudyGoalMinutes
        : 120,
    preferredTheme,
    onboardingCompleted: Boolean(prefs.onboardingCompleted),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function useAuth() {
  const router = useRouter();
  const user = useAppStore((state) => state.user);
  const profile = useAppStore((state) => state.profile);
  const loading = useAppStore((state) => state.loading);
  const setUser = useAppStore((state) => state.setUser);
  const setProfile = useAppStore((state) => state.setProfile);
  const setLoading = useAppStore((state) => state.setLoading);
  const clearAuth = useAppStore((state) => state.clearAuth);

  const fetchProfile = React.useCallback(
    async (userId: string) => {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("profiles")
          .select(
            "id, full_name, avatar_url, university, major, semester, timezone, preferences, created_at, updated_at"
          )
          .eq("id", userId)
          .maybeSingle();

        if (!error && data) {
          setProfile(mapProfileRow(data as ProfileRow));
        } else {
          setProfile(null);
        }
      } catch {
        setProfile(null);
      }
    },
    [setProfile]
  );

  React.useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    const initAuth = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/auth/me");
        if (!active) return;

        if (res.ok) {
          const payload = await res.json();
          if (payload?.success && payload.user) {
            setUser(payload.user);
            setProfile(payload.profile ?? null);
            return;
          }
        }

        const supabase = createClient();
        const {
          data: { user: currentUser },
        } = await supabase.auth.getUser();

        if (!active) return;

        if (currentUser) {
          setUser(mapSupabaseUser(currentUser));
          await fetchProfile(currentUser.id);
        } else {
          clearAuth();
        }
      } catch {
        if (active) {
          clearAuth();
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void initAuth();

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [clearAuth, fetchProfile, setLoading, setProfile, setUser]);

  const signIn = React.useCallback(
    async (email: string, password: string): Promise<AuthActionResult<User>> => {
      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), password }),
        });
        const data = await res.json();

        if (!res.ok || !data.success || !data.user) {
          return {
            data: null,
            error: new Error(data.error || "Email atau kata sandi salah."),
          };
        }

        setUser(data.user);
        setLoading(false);
        return { data: data.user, error: null };
      } catch (err) {
        return {
          data: null,
          error:
            err instanceof Error
              ? err
              : new Error("Gagal masuk ke akun Anda."),
        };
      }
    },
    [setLoading, setUser]
  );

  const signUp = React.useCallback(
    async (
      email: string,
      password: string,
      fullName: string
    ): Promise<AuthActionResult<{ user: User | null; needsEmailConfirmation: boolean }>> => {
      try {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: email.trim(),
            password,
            fullName: fullName.trim(),
          }),
        });
        const data = await res.json();

        if (!res.ok || !data.success) {
          return {
            data: null,
            error: new Error(data.error || "Gagal mendaftarkan akun baru."),
          };
        }

        if (!data.needsConfirmation && data.user) {
          setUser(data.user);
          setLoading(false);
        }

        return {
          data: {
            user: data.user ?? null,
            needsEmailConfirmation: Boolean(data.needsConfirmation),
          },
          error: null,
        };
      } catch (err) {
        return {
          data: null,
          error:
            err instanceof Error
              ? err
              : new Error("Gagal mendaftarkan akun baru."),
        };
      }
    },
    [setLoading, setUser]
  );

  const signOut = React.useCallback(async (): Promise<AuthActionResult<null>> => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      clearAuth();
      router.push("/masuk");
      router.refresh();
      return { data: null, error: null };
    } catch (err) {
      clearAuth();
      return {
        data: null,
        error:
          err instanceof Error
            ? err
            : new Error("Gagal keluar dari akun."),
      };
    }
  }, [clearAuth, router]);

  const resetPassword = React.useCallback(
    async (email: string): Promise<AuthActionResult<null>> => {
      try {
        const res = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim() }),
        });
        const data = await res.json();

        if (!res.ok || !data.success) {
          return {
            data: null,
            error: new Error(data.error || "Gagal mengirim tautan reset kata sandi."),
          };
        }
        return { data: null, error: null };
      } catch (err) {
        return {
          data: null,
          error:
            err instanceof Error
              ? err
              : new Error("Gagal mengirim tautan reset kata sandi."),
        };
      }
    },
    []
  );

  return {
    user,
    profile,
    loading,
    signIn,
    signUp,
    signOut,
    resetPassword,
  };
}
