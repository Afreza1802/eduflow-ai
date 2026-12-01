import * as React from "react";
import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { APP_INFO, APP_NAME } from "@/lib/constants";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10">
      <div className="flex w-full max-w-[400px] flex-col items-center gap-6">
        {/* Clean Brand Header */}
        <Link
          href="/"
          className="group flex flex-col items-center gap-2 text-center focus-visible:outline-none"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-transform duration-150 group-hover:scale-105">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="space-y-0.5">
            <span className="text-lg font-semibold tracking-tight text-foreground">
              {APP_NAME}
            </span>
            <p className="text-xs text-muted-foreground">{APP_INFO.tagline}</p>
          </div>
        </Link>

        {/* Auth Form Card */}
        <main className="w-full">{children}</main>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground">
          &copy; 2026 {APP_NAME}. Platform Produktivitas Akademik.
        </p>
      </div>
    </div>
  );
}
