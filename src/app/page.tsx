import * as React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Bell, Bot, Calendar, GraduationCap } from "lucide-react";

import { APP_NAME } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { InteractiveParticles } from "@/components/auth/interactive-particles";

const HIGHLIGHTS = [
  {
    id: "jadwal",
    title: "Jadwal Terstruktur",
    description: "Input manual atau ekstrak otomatis dari foto KRS.",
    icon: Calendar,
    tone: "bg-primary-soft text-primary",
  },
  {
    id: "pengingat",
    title: "Pengingat Kelas",
    description: "Notifikasi tepat waktu sebelum sesi kuliah dimulai.",
    icon: Bell,
    tone: "bg-secondary-soft text-secondary",
  },
  {
    id: "asisten",
    title: "Asisten Belajar AI",
    description: "Ringkas materi, flashcard, dan kuis dengan API key Anda.",
    icon: Bot,
    tone: "bg-ai-soft text-ai",
  },
];

function LandingContent() {
  return (
    <div className="dark relative flex min-h-screen flex-col overflow-hidden bg-[#060913] text-slate-100">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_center,_rgba(13,21,40,0.92)_0%,_rgba(6,9,19,1)_75%)]"
      />
      <InteractiveParticles />

      {/* Minimal Header */}
      <header className="relative z-20 border-b border-border/60 bg-background/70 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="text-base font-semibold tracking-tight text-foreground">
              {APP_NAME}
            </span>
          </Link>

          <nav className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link href="/masuk">Masuk</Link>
            </Button>
            <Button asChild variant="primary" size="sm">
              <Link href="/daftar">
                <span>Mulai Gratis</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </nav>
        </div>
      </header>

      {/* Spacious Antigravity-Inspired Hero */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-16 sm:px-6">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/75 px-3.5 py-1 text-xs font-medium text-muted-foreground backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            <span>Workspace Akademik Mahasiswa</span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-5xl sm:leading-[1.12]">
            Atur Jadwal. Fokus Belajar.
          </h1>

          <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
            Satu ruang kerja bersih untuk mengelola jadwal kuliah, pengingat
            kelas, dan sesi belajar bersama AI.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button asChild variant="primary" size="lg">
              <Link href="/daftar">
                <span>Mulai Sekarang</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="bg-card/75 backdrop-blur-sm"
            >
              <Link href="/masuk">Masuk ke Akun</Link>
            </Button>
          </div>
        </div>

        {/* Compact 3-pill Feature Strip */}
        <div className="mx-auto mt-14 grid w-full max-w-4xl grid-cols-1 gap-3 sm:grid-cols-3">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className="flex items-start gap-3 rounded-xl border border-border/75 bg-card/70 p-4 backdrop-blur-sm transition-colors hover:border-primary/40"
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${item.tone}`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="space-y-0.5 text-left">
                  <p className="text-xs font-semibold text-foreground">
                    {item.title}
                  </p>
                  <p className="text-[11px] leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Minimal Footer */}
      <footer className="relative z-10 border-t border-border/60 bg-background/60 py-5 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <p>&copy; 2026 {APP_NAME}.</p>
          <div className="flex items-center gap-5">
            <Link href="/masuk" className="transition-colors hover:text-foreground">
              Masuk
            </Link>
            <Link href="/daftar" className="transition-colors hover:text-foreground">
              Daftar
            </Link>
            <Link
              href="/lupa-password"
              className="transition-colors hover:text-foreground"
            >
              Reset Kata Sandi
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

async function AuthenticatedRedirectGate() {
  let isAuthenticated = false;

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    isAuthenticated = Boolean(user);
  } catch {
    isAuthenticated = false;
  }

  if (isAuthenticated) {
    redirect("/dashboard");
  }

  return <LandingContent />;
}

export default function HomePage() {
  return (
    <React.Suspense fallback={<LandingContent />}>
      <AuthenticatedRedirectGate />
    </React.Suspense>
  );
}
