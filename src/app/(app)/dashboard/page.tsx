"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileUp,
  Layers,
  MapPin,
  Play,
  Plus,
  Sparkles,
  Timer,
  UserCheck,
  X,
} from "lucide-react";

import { cn, formatDate } from "@/lib/utils";
import { useAppStore } from "@/stores/app-store";
import {
  isOnboardingDone,
  loadUserActivities,
  loadUserCourses,
  loadUserReminders,
  loadUserStudyStats,
  setOnboardingDone,
  type LearningActivity,
  type ReminderConfig,
  type UserStudyStats,
} from "@/lib/user-storage";
import type { ExtractedCourse } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Progress } from "@/components/ui/progress";

const QUICK_ACTIONS = [
  {
    id: "upload-schedule",
    label: "Upload Jadwal KRS",
    description: "Pindai gambar atau PDF jadwal",
    href: "/jadwal?upload=1",
    icon: FileUp,
    isAI: false,
  },
  {
    id: "start-study",
    label: "Tanya Asisten AI",
    description: "Diskusi materi & ringkas dokumen",
    href: "/asisten-ai",
    icon: Sparkles,
    isAI: true,
  },
  {
    id: "create-quiz",
    label: "Buat Kuis Latihan",
    description: "Uji pemahaman materi otomatis",
    href: "/asisten-ai?mode=kuis",
    icon: ClipboardList,
    isAI: true,
  },
  {
    id: "manage-reminders",
    label: "Atur Pengingat Kelas",
    description: "Konfigurasi notifikasi & absensi",
    href: "/pengingat",
    icon: Play,
    isAI: false,
  },
];

function getGreeting(hour: number): string {
  if (hour >= 4 && hour < 11) return "Selamat Pagi";
  if (hour >= 11 && hour < 15) return "Selamat Siang";
  if (hour >= 15 && hour < 18) return "Selamat Sore";
  return "Selamat Malam";
}

function formatCountdown(totalSeconds: number) {
  const safe = Math.max(0, totalSeconds);
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;

  return {
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
  };
}

function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  if (isNaN(h) || isNaN(m)) return 0;
  return h * 60 + m;
}

function formatDuration(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${h}j ${m}m`;
}

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.max(0, Math.floor(diffMs / 60000));
  if (mins < 1) return "Baru saja";
  if (mins < 60) return `${mins} menit lalu`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  return `${days} hari lalu`;
}

export default function DashboardPage() {
  const user = useAppStore((state) => state.user);
  const profile = useAppStore((state) => state.profile);
  const userId = user?.id ?? null;

  const [courses, setCourses] = React.useState<ExtractedCourse[]>([]);
  const [reminders, setReminders] = React.useState<ReminderConfig[]>([]);
  const [activities, setActivities] = React.useState<LearningActivity[]>([]);
  const [studyStats, setStudyStats] = React.useState<UserStudyStats | null>(null);
  const [showOnboarding, setShowOnboarding] = React.useState(false);
  const [now, setNow] = React.useState<Date | null>(null);

  React.useEffect(() => {
    const initTimer = setTimeout(() => {
      const loadedCourses = loadUserCourses(userId);
      const loadedReminders = loadUserReminders(userId);
      const loadedActivities = loadUserActivities(userId);
      const loadedStats = loadUserStudyStats(userId);
      const done = isOnboardingDone(userId);

      setCourses(loadedCourses);
      setReminders(loadedReminders);
      setActivities(loadedActivities);
      setStudyStats(loadedStats);
      setShowOnboarding(!done && loadedCourses.length === 0 && loadedActivities.length === 0);
      setNow(new Date());
    }, 0);

    const interval = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => {
      clearTimeout(initTimer);
      clearInterval(interval);
    };
  }, [userId]);

  const handleDismissOnboarding = () => {
    setOnboardingDone(userId, true);
    setShowOnboarding(false);
  };

  const displayName =
    profile?.displayName || profile?.fullName || user?.fullName || "Mahasiswa";
  const greeting = now ? getGreeting(now.getHours()) : "Selamat Datang";
  const formattedDate = now
    ? formatDate(now, "EEEE, dd MMMM yyyy")
    : "Hari Ini";

  // Today index: 0 = Senin ... 6 = Minggu
  const todayDayOfWeek = now ? (now.getDay() + 6) % 7 : -1;
  const currentMinutes = now ? now.getHours() * 60 + now.getMinutes() : 0;
  const currentSecondsOfDay = now
    ? now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds()
    : 0;

  const todayCourses = React.useMemo(() => {
    if (todayDayOfWeek < 0) return [];
    return courses
      .filter((c) => c.dayOfWeek === todayDayOfWeek && c.startTime)
      .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
  }, [courses, todayDayOfWeek]);

  const nextCourse = React.useMemo(() => {
    return todayCourses.find((c) => timeToMinutes(c.startTime) > currentMinutes) ?? null;
  }, [todayCourses, currentMinutes]);

  const countdownSeconds = React.useMemo(() => {
    if (!nextCourse || !now) return 0;
    const startSec = timeToMinutes(nextCourse.startTime) * 60;
    return Math.max(0, startSec - currentSecondsOfDay);
  }, [nextCourse, now, currentSecondsOfDay]);

  const countdown = formatCountdown(countdownSeconds);

  const activeReminders = React.useMemo(
    () => reminders.filter((r) => r.isActive),
    [reminders]
  );

  const totalStudyMinutes = studyStats?.totalStudyMinutes ?? 0;
  const dailyGoalMinutes = studyStats?.dailyGoalMinutes ?? 60;
  const quizScores = studyStats?.quizScores ?? [];
  const avgQuizScore =
    quizScores.length > 0
      ? Math.round(
          (quizScores.reduce((acc, q) => acc + (q.score / Math.max(1, q.total)) * 100, 0) /
            quizScores.length) *
            10
        ) / 10
      : null;

  const weeklyMinutesTotal = React.useMemo(() => {
    if (!studyStats?.weeklyMinutes) return 0;
    return Object.values(studyStats.weeklyMinutes).reduce((sum, v) => sum + v, 0);
  }, [studyStats]);

  const weeklyGoalMinutes = dailyGoalMinutes * 5;
  const weeklyProgressPct = Math.min(
    100,
    Math.round((weeklyMinutesTotal / Math.max(1, weeklyGoalMinutes)) * 100)
  );

  const todayCredits = todayCourses.reduce((sum, c) => sum + (c.credits ?? 0), 0);

  const statsCards = [
    {
      id: "classes",
      label: "Kelas Hari Ini",
      value: `${todayCourses.length} Kelas`,
      helper:
        courses.length === 0
          ? "Belum ada jadwal tersimpan"
          : todayCredits > 0
            ? `${todayCredits} SKS terjadwal hari ini`
            : `${courses.length} total mata kuliah`,
      icon: CalendarClock,
      tone: "primary" as const,
    },
    {
      id: "tasks",
      label: "Pengingat Aktif",
      value: `${activeReminders.length} Aktif`,
      helper:
        activeReminders.length > 0
          ? `${reminders.length} total konfigurasi`
          : "Belum ada pengingat aktif",
      icon: Bell,
      tone: "secondary" as const,
    },
    {
      id: "study",
      label: "Sesi Belajar",
      value: formatDuration(totalStudyMinutes),
      helper: `Target harian ${dailyGoalMinutes} menit`,
      icon: Timer,
      tone: "neutral" as const,
    },
    {
      id: "quiz",
      label: "Rata-rata Kuis",
      value: avgQuizScore !== null ? `${avgQuizScore}%` : "-",
      helper:
        quizScores.length > 0
          ? `Dari ${quizScores.length} kuis selesai`
          : "Belum ada kuis diselesaikan",
      icon: Award,
      tone: "ai" as const,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-h1 text-foreground">
            {greeting}, {displayName}
          </h2>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {formattedDate} • Workspace akademik pribadi Anda.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/jadwal?upload=1">
              <FileUp className="h-3.5 w-3.5" />
              <span>Upload Jadwal</span>
            </Link>
          </Button>
          <Button asChild variant="ai" size="sm">
            <Link href="/asisten-ai">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Asisten AI</span>
            </Link>
          </Button>
        </div>
      </section>

      {/* First-Time Onboarding Card */}
      {showOnboarding && (
        <Card className="border-primary/30 bg-primary-soft/20">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <Badge variant="primary">Mulai Cepat</Badge>
                <CardTitle className="pt-1 text-lg">
                  Selamat datang di EduFlow!
                </CardTitle>
                <CardDescription>
                  Workspace kamu masih kosong. Bangun jadwal kuliah dan materi
                  belajarmu secara bertahap — unggah foto jadwal KRS untuk
                  ekstraksi otomatis atau tambahkan secara manual.
                </CardDescription>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleDismissOnboarding}
                aria-label="Lewati panduan awal"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-2 pt-0">
            <Button asChild variant="primary" size="sm">
              <Link href="/jadwal?upload=1">
                <FileUp className="h-3.5 w-3.5" />
                Upload Jadwal KRS
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/jadwal?manual=1">
                <Plus className="h-3.5 w-3.5" />
                Tambah Manual
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/asisten-ai">
                <Sparkles className="h-3.5 w-3.5" />
                Unggah Materi Belajar
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDismissOnboarding}
              className="text-muted-foreground"
            >
              Lewati
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Key Metrics */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {statsCards.map((stat) => {
          const Icon = stat.icon;
          const iconTone =
            stat.tone === "primary"
              ? "bg-primary-soft text-primary"
              : stat.tone === "secondary"
                ? "bg-secondary-soft text-secondary"
                : stat.tone === "ai"
                  ? "bg-ai-soft text-ai"
                  : "bg-muted text-foreground";

          return (
            <Card key={stat.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-medium text-muted-foreground">
                    {stat.label}
                  </p>
                  <div
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-md",
                      iconTone
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                </div>
                <p className="mt-2 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                  {stat.value}
                </p>
                <p className="mt-1 truncate text-[11px] text-muted-foreground">
                  {stat.helper}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </section>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column (8 cols) */}
        <div className="space-y-6 lg:col-span-8">
          {/* Next Session Card */}
          {courses.length === 0 ? (
            <Card>
              <CardContent className="p-6">
                <EmptyState
                  icon={CalendarClock}
                  title="Selamat datang di EduFlow!"
                  description="Workspace kamu masih kosong. Mulai dengan menambahkan jadwal atau mengunggah jadwal dari LMS."
                  action={{
                    label: "Upload Jadwal",
                    onClick: () => {
                      window.location.href = "/jadwal?upload=1";
                    },
                  }}
                />
              </CardContent>
            </Card>
          ) : nextCourse ? (
            <Card className="border-primary/25 bg-card">
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="primary">Kelas Berikutnya</Badge>
                    {(nextCourse.code || nextCourse.credits) && (
                      <span className="text-xs font-medium text-muted-foreground">
                        {[
                          nextCourse.code,
                          nextCourse.credits ? `${nextCourse.credits} SKS` : null,
                        ]
                          .filter(Boolean)
                          .join(" • ")}
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-medium text-primary">
                    {nextCourse.startTime} - {nextCourse.endTime} WIB
                  </span>
                </div>
                <CardTitle className="pt-1 text-base sm:text-lg">
                  {nextCourse.name}
                </CardTitle>
                {(nextCourse.room || nextCourse.lecturer) && (
                  <CardDescription className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    {nextCourse.room && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                        {nextCourse.room}
                      </span>
                    )}
                    {nextCourse.lecturer && (
                      <span className="inline-flex items-center gap-1.5">
                        <UserCheck className="h-3.5 w-3.5 text-muted-foreground" />
                        {nextCourse.lecturer}
                      </span>
                    )}
                  </CardDescription>
                )}
              </CardHeader>

              <CardContent className="pt-1">
                <div className="flex flex-col gap-4 rounded-lg border border-border bg-muted/35 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-0.5">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      Dimulai Dalam
                    </p>
                    <div
                      className="flex items-baseline gap-1 font-mono text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
                      aria-live="polite"
                    >
                      <span>{countdown.hours}</span>
                      <span className="text-xs font-sans font-normal text-muted-foreground">
                        j
                      </span>
                      <span className="text-muted-foreground">:</span>
                      <span>{countdown.minutes}</span>
                      <span className="text-xs font-sans font-normal text-muted-foreground">
                        m
                      </span>
                      <span className="text-muted-foreground">:</span>
                      <span>{countdown.seconds}</span>
                      <span className="text-xs font-sans font-normal text-muted-foreground">
                        d
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button asChild variant="outline" size="sm">
                      <Link href="/jadwal">Lihat Jadwal</Link>
                    </Button>
                    <Button asChild variant="primary" size="sm">
                      <Link href="/asisten-ai">
                        <span>Siapkan Materi</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Kelas Berikutnya</CardTitle>
                <CardDescription>
                  Tidak ada sesi kelas lagi untuk hari ini.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex items-center gap-2">
                <Button asChild variant="outline" size="sm">
                  <Link href="/jadwal">Lihat Jadwal Mingguan</Link>
                </Button>
                <Button asChild variant="ai" size="sm">
                  <Link href="/asisten-ai">Review Materi dengan AI</Link>
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Today's Schedule */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <div>
                <CardTitle>Jadwal Hari Ini</CardTitle>
                <CardDescription>
                  Daftar sesi kuliah terjadwal hari ini
                </CardDescription>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link href="/jadwal" className="text-primary">
                  Semua Jadwal
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </CardHeader>

            <CardContent className="space-y-2.5">
              {todayCourses.length === 0 ? (
                <EmptyState
                  icon={Clock}
                  title="Belum ada jadwal hari ini"
                  description={
                    courses.length === 0
                      ? "Tambahkan jadwal secara manual atau upload foto jadwal untuk membuatnya secara otomatis."
                      : "Tidak ada mata kuliah yang dijadwalkan pada hari ini."
                  }
                  action={
                    courses.length === 0
                      ? {
                          label: "Tambah Jadwal",
                          onClick: () => {
                            window.location.href = "/jadwal?manual=1";
                          },
                        }
                      : undefined
                  }
                />
              ) : (
                todayCourses.map((item) => {
                  const startM = timeToMinutes(item.startTime);
                  const endM = timeToMinutes(item.endTime || item.startTime);
                  const isCompleted = currentMinutes >= endM;
                  const isNext = nextCourse?.tempId === item.tempId;

                  const statusBadge = isCompleted
                    ? { label: "Selesai", variant: "success" as const }
                    : isNext
                      ? { label: "Berikutnya", variant: "primary" as const }
                      : { label: "Mendatang", variant: "secondary" as const };

                  return (
                    <div
                      key={item.tempId}
                      className={cn(
                        "flex flex-col gap-2 rounded-lg border p-3.5 transition-colors sm:flex-row sm:items-center sm:justify-between",
                        isNext
                          ? "border-primary/30 bg-primary-soft/35"
                          : "border-border bg-background/60"
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={cn(
                            "mt-1 h-2 w-2 shrink-0 rounded-full",
                            isCompleted
                              ? "bg-secondary"
                              : isNext
                                ? "bg-primary"
                                : "bg-muted-foreground/50"
                          )}
                        />
                        <div className="space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            {item.code && (
                              <>
                                <span className="font-mono font-medium text-muted-foreground">
                                  {item.code}
                                </span>
                                <span className="text-border">•</span>
                              </>
                            )}
                            <span className="inline-flex items-center gap-1 font-medium text-foreground">
                              <Clock className="h-3 w-3 text-muted-foreground" />
                              {item.startTime}
                              {item.endTime ? ` - ${item.endTime}` : ""} WIB
                            </span>
                          </div>
                          <h4 className="text-sm font-medium text-foreground">
                            {item.name}
                          </h4>
                          {(item.room || item.lecturer) && (
                            <p className="text-xs text-muted-foreground">
                              {[item.room, item.lecturer].filter(Boolean).join(" • ")}
                            </p>
                          )}
                        </div>
                      </div>

                      <Badge variant={statusBadge.variant} className="w-fit shrink-0">
                        {statusBadge.label}
                      </Badge>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          {/* Learning Progress Summary */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <div>
                <CardTitle>Progres Belajar Mingguan</CardTitle>
                <CardDescription>
                  {weeklyMinutesTotal > 0
                    ? `Target ${formatDuration(weeklyGoalMinutes)} belajar minggu ini (${weeklyProgressPct}% tercapai)`
                    : "Progres belajar akan ditampilkan setelah kamu mulai belajar."}
                </CardDescription>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link href="/progres" className="text-primary">
                  Detail Progres
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {weeklyMinutesTotal > 0 ? (
                <>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-foreground">
                      {formatDuration(weeklyMinutesTotal)} / {formatDuration(weeklyGoalMinutes)}
                    </span>
                    <span className="font-medium text-secondary">
                      {weeklyProgressPct}%
                    </span>
                  </div>
                  <Progress value={weeklyProgressPct} variant="success" />
                </>
              ) : (
                <div className="flex items-center justify-between rounded-lg border border-dashed border-border p-3 text-xs text-muted-foreground">
                  <span>Belum ada sesi belajar tercatat minggu ini.</span>
                  <Button asChild variant="outline" size="sm">
                    <Link href="/asisten-ai">Mulai Belajar</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column (4 cols) */}
        <div className="space-y-6 lg:col-span-4">
          {/* Active Reminders */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <div>
                <CardTitle>Pengingat Aktif</CardTitle>
                <CardDescription>Notifikasi kelas terdekat</CardDescription>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link href="/pengingat" className="text-primary">
                  Kelola
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {activeReminders.length === 0 ? (
                <EmptyState
                  icon={Bell}
                  title="Belum ada pengingat aktif"
                  description="Tambahkan jadwal kuliah atau buat pengingat untuk menerima notifikasi kelas."
                  action={{
                    label: "Buat Pengingat",
                    onClick: () => {
                      window.location.href = "/pengingat";
                    },
                  }}
                />
              ) : (
                activeReminders.slice(0, 4).map((rem) => (
                  <div
                    key={rem.id}
                    className="flex items-start justify-between gap-3 rounded-lg border border-border bg-muted/25 p-3"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="truncate text-xs font-medium text-foreground">
                        {rem.courseName}
                      </p>
                      <p className="truncate text-[11px] text-muted-foreground">
                        {rem.minutesBefore.join(", ")} menit sebelum kelas
                        {rem.room ? ` • ${rem.room}` : ""}
                      </p>
                    </div>
                    <Badge variant="outline" className="shrink-0 font-mono">
                      {rem.startTime}
                    </Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Akses Cepat</CardTitle>
              <CardDescription>Pintasan fitur utama</CardDescription>
            </CardHeader>
            <CardContent className="space-y-1.5">
              {QUICK_ACTIONS.map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.id}
                    href={action.href}
                    className="group flex items-center gap-3 rounded-lg border border-border bg-card p-2.5 transition-colors hover:bg-muted/60"
                  >
                    <div
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-md",
                        action.isAI
                          ? "bg-ai-soft text-ai"
                          : "bg-primary-soft text-primary"
                      )}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-foreground">
                        {action.label}
                      </p>
                      <p className="truncate text-[11px] text-muted-foreground">
                        {action.description}
                      </p>
                    </div>
                    <ArrowRight
                      className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                      aria-hidden="true"
                    />
                  </Link>
                );
              })}
            </CardContent>
          </Card>

          {/* Recent Learning Activities */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Aktivitas Belajar</CardTitle>
              <CardDescription>Riwayat sesi terbaru</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3.5">
              {activities.length === 0 ? (
                <EmptyState
                  icon={BookOpen}
                  title="Belum ada aktivitas belajar"
                  description="Unggah materi atau gunakan kuis dan flashcard di Asisten AI untuk mencatat aktivitas."
                  action={{
                    label: "Buka Asisten AI",
                    onClick: () => {
                      window.location.href = "/asisten-ai";
                    },
                  }}
                />
              ) : (
                activities.slice(0, 5).map((activity) => {
                  const Icon =
                    activity.type === "quiz"
                      ? CheckCircle2
                      : activity.type === "flashcards"
                        ? Layers
                        : BookOpen;
                  const toneClass =
                    activity.type === "summary" || activity.type === "study_plan"
                      ? "bg-ai-soft text-ai"
                      : activity.type === "quiz"
                        ? "bg-secondary-soft text-secondary"
                        : "bg-primary-soft text-primary";

                  return (
                    <div key={activity.id} className="flex items-start gap-2.5">
                      <div
                        className={cn(
                          "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md",
                          toneClass
                        )}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="text-xs font-medium text-foreground">
                          {activity.title}
                        </p>
                        <p className="text-[11px] leading-relaxed text-muted-foreground">
                          {activity.detail}
                        </p>
                        <p className="text-[10px] text-muted-foreground/80">
                          {formatRelativeTime(activity.createdAt)}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
