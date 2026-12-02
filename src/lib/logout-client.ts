"use client";

import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { useAppStore } from "@/stores/app-store";

/**
 * Signs the user out of both Supabase (server + browser) and local session,
 * clears client store, and performs a hard redirect to /masuk.
 */
export async function performLogout(): Promise<void> {
  try {
    await fetch("/api/auth/logout", { method: "POST" });
  } catch {
    // Continue clearing client state even if network request fails
  }

  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch {
      // Ignore client signOut errors
    }
  }

  useAppStore.getState().clearAuth();
  toast.success("Berhasil keluar dari akun.");

  if (typeof window !== "undefined") {
    window.location.assign("/masuk");
  }
}
