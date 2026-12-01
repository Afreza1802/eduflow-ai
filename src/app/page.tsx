import * as React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Bell,
  Bot,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  MapPin,
  Sparkles,
  Upload,
} from "lucide-react";

import { APP_NAME } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";

const FEATURES = [
  {
    id: "jadwal-cerdas",
    title: "Jadwal Akademik Terstruktur",
    description:
      "Unggah tangkapan layar KRS atau jadwal kampus. Sistem mengekstrak mata kuliah, ruang, dan jam menjadi kalender mingguan bebas bentrok.",
    icon: Calendar,
    accentClass: "bg-primary-soft text-primary",
    points: [
      "Ekstraksi jadwal dari gambar & PDF KRS",
      "Tampilan mingguan, harian, dan agenda",
      "Ekspor ke PNG, PDF, atau cetak langsung",
    ],
  },
  {
    id: "pengingat-otomatis",
    title: "Pengingat Kelas & Absensi",
    description:
      "Atur pengingat otomatis sebelum kelas dimulai dan pantau catatan kehadiran setiap mata kuliah dalam satu kronologi yang jelas.",
    icon: Bell,
    accentClass: "bg-secondary-soft text-secondary",
    points: [
      "Pengingat 60, 30, 15, hingga 5 menit sebelumnya",
      "Pelacakan status hadir, izin, atau terlewat",
      "Mendukung notifikasi browser & perangkat",
    ],
  },
  {
    id: "asisten-ai",
    title: "Asisten Belajar AI Kontekstual",
    description:
      "Diskusikan materi kuliah dari slide atau PDF yang Anda unggah. Buat flashcard aktif, kuis latihan, dan rencana belajar terukur.",
    icon: Bot,
    accentClass: "bg-ai-soft text-ai",
    points: [
      "Mode belajar Socratic, Pemula, Akademis & Ujian",
      "Generator flashcard dan kuis otomatis",
      "Rekomendasi topik yang perlu diperkuat",
    ],
  },
];

function AppWorkspacePreview() {
  return (
    <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
      {/* Window Titlebar */}
      <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-border" />
          <span className="h-2.5 w-2.5 rounded-full bg-border" />
          <span className="h-2.5 w-2.5 rounded-full bg-border" />
        </div>
        <span className="text-[11px] font-medium text-muted-foreground">
          EduFlow AI — Workspace Mahasiswa
        </span>
        <span className="rounded bg-primary-soft px-1.5 py-0.5 text-[10px] font-medium text-primary">
          Semester Ganjil
        </span>
      </div>

      {/* Preview Body */}
      <div className="grid grid-cols-1 divide-y divide-border lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Left: Mini Timetable Preview */}
        <div className="p-4 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              <span className="text-xs font-semibold text-foreground">
                Jadwal Hari Ini — Senin
              </span>
            </div>
            <span className="text-[11px] text-muted-foreground">3 Mata Kuliah</span>
          </div>

          <div className="space-y-2">
            <div className="flex items-start gap-3 rounded-lg border border-border bg-background p-2.5">
              <div className="w-12 shrink-0 text-[11px] font-medium text-muted-foreground">
                08:00
                <br />
                09:40
              </div>
              <div className="min-w-0 flex-1 border-l-2 border-primary pl-2.5">
                <p className="truncate text-xs font-semibold text-foreground">
                  Algoritma & Struktur Data
                </p>
                <p className="mt-0.5 flex items-center gap-2 text-[11px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" aria-hidden="true" />
                    Labtek V R.201
                  </span>
                  <span>•</span>
                  <span>IF2110</span>
                </p>
              </div>
              <span className="rounded bg-secondary-soft px-1.5 py-0.5 text-[10px] font-medium text-secondary">
                Hadir
              </span>
            </div>

            <div className="flex items-start gap-3 rounded-lg border border-primary/30 bg-primary-soft/50 p-2.5">
              <div className="w-12 shrink-0 text-[11px] font-semibold text-primary">
                10:30
                <br />
                12:10
              </div>
              <div className="min-w-0 flex-1 border-l-2 border-primary pl-2.5">
                <div className="flex items-center gap-1.5">
                  <p className="truncate text-xs font-semibold text-foreground">
                    Kecerdasan Buatan
                  </p>
                </div>
                <p className="mt-0.5 flex items-center gap-2 text-[11px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" aria-hidden="true" />
                    R.304 Gedung C
                  </span>
                  <span>•</span>
                  <span>IF3170</span>
                </p>
              </div>
              <span className="rounded bg-primary px-1.5 py-0.5 text-[10px] font-medium text-primary-foreground">
                Berikutnya
              </span>
            </div>

            <div className="flex items-start gap-3 rounded-lg border border-border bg-background p-2.5">
              <div className="w-12 shrink-0 text-[11px] font-medium text-muted-foreground">
                13:30
                <br />
                15:10
              </div>
              <div className="min-w-0 flex-1 border-l-2 border-secondary pl-2.5">
                <p className="truncate text-xs font-semibold text-foreground">
                  Sistem Basis Data
                </p>
                <p className="mt-0.5 flex items-center gap-2 text-[11px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" aria-hidden="true" />
                    Lab Basis Data
                  </span>
                  <span>•</span>
                  <span>IF2240</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Reminder + AI Assistant Preview */}
        <div className="flex flex-col divide-y divide-border lg:col-span-5">
          {/* Reminder Box */}
          <div className="p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Bell className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                <span className="text-xs font-semibold text-foreground">
                  Pengingat Aktif
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-secondary">
                <Clock className="h-3 w-3" aria-hidden="true" />
                15 mnt lagi
              </span>
            </div>
            <div className="rounded-lg border border-border bg-muted/30 p-2.5">
              <p className="text-xs font-medium text-foreground">
                Persiapan Kelas Kecerdasan Buatan
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Mulai pukul 10:30 WIB di R.304 Gedung C
              </p>
            </div>
          </div>

          {/* AI Assistant Box */}
          <div className="flex-1 bg-ai-soft/30 p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-ai" aria-hidden="true" />
                <span className="text-xs font-semibold text-foreground">
                  Asisten AI
                </span>
              </div>
              <span className="rounded bg-ai-soft px-1.5 py-0.5 text-[10px] font-medium text-ai">
                Mode Akademis
              </span>
            </div>
            <div className="space-y-2 text-[11px]">
              <div className="rounded-lg border border-border bg-card p-2 text-muted-foreground">
                “Jelaskan perbedaan algoritma A* dan BFS pada pencarian graf.”
              </div>
              <div className="rounded-lg border border-ai/20 bg-card p-2 text-foreground">
                <span className="font-medium text-ai">Ringkasan AI:</span> A*
                menggunakan fungsi heuristik{" "}
                <code className="rounded bg-muted px-1 text-[10px]">
                  f(n) = g(n) + h(n)
                </code>{" "}
                untuk menemukan jalur optimal lebih cepat dibanding BFS...
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function LandingContent() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-border bg-surface/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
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
                <span>Mulai Sekarang</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {/* Hero Section — Balanced Composition */}
        <section className="mx-auto max-w-6xl px-4 pb-14 pt-12 sm:px-6 sm:pt-16 lg:px-8 lg:pt-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left: Copy & Actions */}
            <div className="lg:col-span-5">
              <div className="mb-4 inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground">
                <Upload className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>Platform Produktivitas Mahasiswa</span>
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:leading-[1.15]">
                Atur Jadwal. Fokus Belajar. Capai Lebih Banyak.
              </h1>

              <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                Kelola jadwal, atur pengingat, dan tingkatkan pengalaman belajar
                dengan bantuan AI dalam satu platform.
              </p>

              <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <Button asChild variant="primary" size="lg">
                  <Link href="/daftar">
                    <span>Mulai Gratis</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link href="/masuk">Masuk ke Akun</Link>
                </Button>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2
                    className="h-3.5 w-3.5 text-secondary"
                    aria-hidden="true"
                  />
                  Ekstraksi KRS Otomatis
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2
                    className="h-3.5 w-3.5 text-secondary"
                    aria-hidden="true"
                  />
                  Pengingat Kelas Real-time
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2
                    className="h-3.5 w-3.5 text-secondary"
                    aria-hidden="true"
                  />
                  Mode Gelap & Terang
                </span>
              </div>
            </div>

            {/* Right: Realistic Product Preview */}
            <div className="lg:col-span-7">
              <AppWorkspacePreview />
            </div>
          </div>
        </section>

        {/* Feature Section */}
        <section className="border-t border-border bg-surface py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                Dirancang untuk Ritme Perkuliahan Sehari-hari
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Tiga sistem inti yang saling terhubung untuk mengurangi beban
                administratif dan membantu Anda tetap fokus pada materi kuliah.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.id}
                    className="flex flex-col rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/30"
                  >
                    <div
                      className={`mb-4 flex h-9 w-9 items-center justify-center rounded-lg ${feature.accentClass}`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <h3 className="text-base font-semibold text-foreground">
                      {feature.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      {feature.description}
                    </p>
                    <ul className="mt-5 space-y-2 border-t border-border pt-4">
                      {feature.points.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2 text-xs text-muted-foreground"
                        >
                          <CheckCircle2
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-secondary"
                            aria-hidden="true"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-background py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
          <p>&copy; 2026 {APP_NAME}. Semua hak dilindungi.</p>
          <div className="flex items-center gap-5">
            <Link
              href="/masuk"
              className="transition-colors hover:text-foreground"
            >
              Masuk
            </Link>
            <Link
              href="/daftar"
              className="transition-colors hover:text-foreground"
            >
              Daftar Akun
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
