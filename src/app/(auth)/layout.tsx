import * as React from "react";
import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { APP_INFO, APP_NAME } from "@/lib/constants";
import { InteractiveParticles } from "@/components/auth/interactive-particles";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="dark relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#060913] px-4 py-10 text-slate-100">
      {/* Subtle Midnight Navy Radial Depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_center,_rgba(13,21,40,0.92)_0%,_rgba(6,9,19,1)_75%)]"
      />

      {/* Interactive Particle Network + Cursor Trails */}
      <InteractiveParticles />

      <div className="relative z-10 flex w-full max-w-[410px] flex-col items-center gap-6">
        {/* Clean Brand Header */}
        <Link
          href="/"
          className="group flex flex-col items-center gap-2.5 text-center focus-visible:outline-none"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-sky-400/25 bg-gradient-to-br from-blue-600/90 to-sky-500/80 text-white shadow-[0_0_24px_rgba(56,189,248,0.28)] transition-transform duration-200 group-hover:scale-105">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="space-y-0.5">
            <span className="text-lg font-semibold tracking-tight text-slate-50">
              {APP_NAME}
            </span>
            <p className="text-xs text-slate-400">{APP_INFO.tagline}</p>
          </div>
        </Link>

        {/* Auth Form Card */}
        <main className="w-full">{children}</main>

        {/* Footer */}
        <p className="text-center text-xs text-slate-500">
          &copy; 2026 {APP_NAME}. Platform Produktivitas Akademik.
        </p>
      </div>
    </div>
  );
}
