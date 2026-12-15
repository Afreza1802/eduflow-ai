import { createServerClient } from "@supabase/ssr";
import type { User } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";

export interface UpdateSessionResult {
  response: NextResponse;
  user: User | null;
}

/**
 * Menyegarkan sesi autentikasi Supabase pada setiap permintaan masuk
 * dan menyinkronkan cookie antara request dan response.
 */
export async function updateSession(
  request: NextRequest
): Promise<UpdateSessionResult> {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return {
      response: supabaseResponse,
      user: null,
    };
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });

        supabaseResponse = NextResponse.next({
          request,
        });

        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });
      },
    },
  });

  // Memanggil getUser() untuk memvalidasi token auth dan memperbarui cookie bila perlu
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    return {
      response: supabaseResponse,
      user,
    };
  } catch {
    return {
      response: supabaseResponse,
      user: null,
    };
  }
}
