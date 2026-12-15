import { NextResponse, type NextRequest } from "next/server";
import { verifySessionTokenEdge } from "@/lib/session-token";
import { updateSession } from "@/lib/supabase/middleware";

const PROTECTED_ROUTES = [
  "/dashboard",
  "/jadwal",
  "/asisten-ai",
  "/pengingat",
  "/progres",
  "/pengaturan",
  "/admin",
];

const AUTH_ROUTES = ["/masuk", "/daftar"];

function matchesRoutePrefix(pathname: string, routes: string[]): boolean {
  return routes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

function createRedirectWithCookies(
  targetUrl: URL,
  sourceResponse: NextResponse
): NextResponse {
  const redirectResponse = NextResponse.redirect(targetUrl);
  sourceResponse.cookies.getAll().forEach((cookie) => {
    redirectResponse.cookies.set(cookie);
  });
  return redirectResponse;
}

export async function proxy(request: NextRequest) {
  const token = request.cookies.get("eduflow_session")?.value;
  const localSession = await verifySessionTokenEdge(token);

  const isSupabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  let response = NextResponse.next({ request });
  let supabaseUser = null;

  if (isSupabaseConfigured) {
    const sessionResult = await updateSession(request);
    response = sessionResult.response;
    supabaseUser = sessionResult.user;
  }

  const isAuthenticated = Boolean(supabaseUser || localSession);
  const { pathname } = request.nextUrl;

  const isProtectedRoute = matchesRoutePrefix(pathname, PROTECTED_ROUTES);
  const isAuthRoute = matchesRoutePrefix(pathname, AUTH_ROUTES);

  if (isProtectedRoute && !isAuthenticated) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/masuk";
    loginUrl.searchParams.set("redirectTo", pathname);
    return createRedirectWithCookies(loginUrl, response);
  }

  if (isAuthRoute && isAuthenticated) {
    const targetUrl = request.nextUrl.clone();
    targetUrl.pathname = localSession?.role === "admin" ? "/admin" : "/dashboard";
    targetUrl.search = "";
    return createRedirectWithCookies(targetUrl, response);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
