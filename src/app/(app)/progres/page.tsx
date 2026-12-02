"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  BookOpen,
  Clock,
  Target,
  Award,
  Brain,
  BarChart3,
  Sparkles,
  Calendar,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/app-store";
import {
  loadUserCourses,
  loadUserStudyStats,
  type UserStudyStats,
} from "@/lib/user-storage";
import type { ExtractedCourse } from "@/lib/types";
import { SCHEDULE_COLORS } from "@/lib/constants";

const WEEK_DAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

function getRecentWeekDates(): { label: string; isoDate: string; isToday: boolean }[] {
  const now = new Date();
  const mondayOffset = (now.getDay() + 6) % 7;
  const monday = new Date(now);
  monday.setDate(now.getDate() - mondayOffset);

  return WEEK_DAYS.map((label, idx) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + idx);
    const isoDate = d.toISOString().slice(0, 10);
    return {
      label,
      isoDate,
      isToday: idx === mondayOffset,
    };
  });
}

export default function ProgresPage() {
  const user = useAppStore((state) => state.user);
  const userId = user?.id ?? null;

  const [courses, setCourses] = React.useState<ExtractedCourse[]>([]);
  const [stats, setStats] = React.useState<UserStudyStats | null>(null);
  const [weekDates, setWeekDates] = React.useState<
    { label: string; isoDate: string; isToday: boolean }[]
  >([]);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setCourses(loadUserCourses(userId));
      setStats(loadUserStudyStats(userId));
      setWeekDates(getRecentWeekDates());
    }, 0);
    return () => clearTimeout(timer);
  }, [userId]);

  const totalMinutes = stats?.totalStudyMinutes ?? 0;
  const dailyGoal = stats?.dailyGoalMinutes ?? 60;
  const quizScores = stats?.quizScores ?? [];
  const flashcardsReviewed = stats?.flashcardsReviewed ?? 0;
  const flashcardsMastered = stats?.flashcardsMastered ?? 0;

  const todayIso = weekDates.find((d) => d.isToday)?.isoDate ?? "";
  const todayMinutes = todayIso ? stats?.weeklyMinutes?.[todayIso] ?? 0 : 0;
  const todayProgress = Math.min(
    Math.round((todayMinutes / Math.max(1, dailyGoal)) * 100),
    100
  );

  const avgQuizScore =
    quizScores.length > 0
      ? Math.round(
          quizScores.reduce(
            (sum, q) => sum + (q.score / Math.max(1, q.total)) * 100,
            0
          ) / quizScores.length
        )
      : null;

  const hasAnyLearningData =
    totalMinutes > 0 ||
    quizScores.length > 0 ||
    flashcardsReviewed > 0 ||
    courses.length > 0;

  const weeklySeries = weekDates.map((d) => ({
    ...d,
    minutes: stats?.weeklyMinutes?.[d.isoDate] ?? 0,
  }));
  const maxWeeklyMinutes = Math.max(
    ...weeklySeries.map((d) => d.minutes),
    1
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-h1 text-foreground">Progres Belajar</h2>
          <p className="text-xs text-muted-foreground sm:text-sm">
            Pantau perkembangan belajar dan capaian akademik Anda berdasarkan
            aktivitas nyata.
          </p>
        </div>
        <Button asChild variant="ai" size="sm">
          <Link href="/asisten-ai">
            <Sparkles className="h-3.5 w-3.5" />
            Mulai Sesi Belajar
          </Link>
        </Button>
      </div>

      {!hasAnyLearningData ? (
        <Card>
          <CardContent className="p-8">
            <EmptyState
              icon={BarChart3}
              title="Belum ada progres belajar"
              description="Progres belajar akan ditampilkan setelah kamu mulai menggunakan fitur pembelajaran seperti kuis, flashcard, atau ringkasan materi."
              action={{
                label: "Mulai Belajar dengan AI",
                onClick: () => {
                  window.location.href = "/asisten-ai";
                },
              }}
            />
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Quick stats */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Clock,
                label: "Total Waktu Belajar",
                value: `${Math.floor(totalMinutes / 60)}j ${totalMinutes % 60}m`,
                detail: `${todayMinutes} menit hari ini`,
                color: "text-primary",
                bg: "bg-primary-soft",
              },
              {
                icon: Target,
                label: "Target Harian",
                value: `${todayProgress}%`,
                detail: `${todayMinutes}/${dailyGoal} menit`,
                color: "text-secondary",
                bg: "bg-secondary-soft",
              },
              {
                icon: Award,
                label: "Rata-rata Kuis",
                value: avgQuizScore !== null ? `${avgQuizScore}%` : "-",
                detail:
                  quizScores.length > 0
                    ? `${quizScores.length} kuis selesai`
                    : "Belum ada kuis",
                color: "text-emerald-600 dark:text-emerald-400",
                bg: "bg-emerald-100 dark:bg-emerald-950/50",
              },
              {
                icon: Brain,
                label: "Flashcard Dipelajari",
                value: `${flashcardsMastered}/${flashcardsReviewed}`,
                detail:
                  flashcardsReviewed > 0
                    ? `${Math.round((flashcardsMastered / flashcardsReviewed) * 100)}% dikuasai`
                    : "Belum ada flashcard",
                color: "text-ai",
                bg: "bg-ai-soft",
              },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={cn("rounded-lg p-2", stat.bg)}>
                        <stat.icon className={cn("h-5 w-5", stat.color)} />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">
                          {stat.label}
                        </p>
                        <p className="text-xl font-bold text-foreground">
                          {stat.value}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {stat.detail}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Daily goal & Weekly chart */}
          <div className="grid gap-4 lg:grid-cols-2">
            {/* Daily goal */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Target className="h-4 w-4" />
                  Target Harian
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-2xl font-semibold text-foreground">
                        {todayMinutes}
                        <span className="text-sm font-normal text-muted-foreground">
                          /{dailyGoal} menit
                        </span>
                      </p>
                    </div>
                    <Badge
                      variant={todayProgress >= 100 ? "success" : "secondary"}
                    >
                      {todayProgress}%
                    </Badge>
                  </div>
                  <Progress value={todayProgress} className="h-3" />
                  <p className="text-xs text-muted-foreground">
                    {todayProgress >= 100
                      ? "Target hari ini tercapai!"
                      : `${Math.max(0, dailyGoal - todayMinutes)} menit lagi untuk mencapai target hari ini.`}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Weekly chart */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <BarChart3 className="h-4 w-4" />
                  Aktivitas Minggu Ini
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex h-32 items-end justify-between gap-2">
                  {weeklySeries.map((day) => {
                    const height = Math.max(
                      (day.minutes / maxWeeklyMinutes) * 100,
                      4
                    );
                    return (
                      <div
                        key={day.isoDate}
                        className="flex flex-1 flex-col items-center justify-end gap-1 h-full"
                      >
                        <span className="text-[10px] text-muted-foreground">
                          {day.minutes > 0 ? `${day.minutes}m` : ""}
                        </span>
                        <div
                          className={cn(
                            "w-full rounded-t-md transition-all",
                            day.isToday
                              ? "bg-primary"
                              : day.minutes > 0
                                ? "bg-primary/35"
                                : "bg-muted"
                          )}
                          style={{ height: `${height}%`, minHeight: "4px" }}
                        />
                        <span
                          className={cn(
                            "text-[10px]",
                            day.isToday
                              ? "font-semibold text-primary"
                              : "text-muted-foreground"
                          )}
                        >
                          {day.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Registered courses */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <BookOpen className="h-4 w-4" />
                Mata Kuliah Terdaftar ({courses.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {courses.length === 0 ? (
                <EmptyState
                  icon={Calendar}
                  title="Belum ada mata kuliah"
                  description="Tambahkan jadwal kuliah Anda terlebih dahulu untuk melihat daftar mata kuliah di sini."
                  action={{
                    label: "Tambah Jadwal",
                    onClick: () => {
                      window.location.href = "/jadwal";
                    },
                  }}
                />
              ) : (
                <div className="space-y-3">
                  {courses.map((course, i) => {
                    const color =
                      SCHEDULE_COLORS[i % SCHEDULE_COLORS.length].hex;
                    const courseQuizzes = quizScores.filter(
                      (q) =>
                        q.courseName &&
                        q.courseName.toLowerCase() === course.name.toLowerCase()
                    );
                    const courseQuizAvg =
                      courseQuizzes.length > 0
                        ? Math.round(
                            courseQuizzes.reduce(
                              (sum, q) =>
                                sum + (q.score / Math.max(1, q.total)) * 100,
                              0
                            ) / courseQuizzes.length
                          )
                        : null;

                    return (
                      <div
                        key={course.tempId}
                        className="flex items-center justify-between rounded-lg border border-border px-4 py-3"
                      >
                        <div className="flex items-center gap-2.5">
                          <div
                            className="h-3 w-3 rounded-full shrink-0"
                            style={{ backgroundColor: color }}
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-foreground">
                                {course.name}
                              </span>
                              {course.code && (
                                <Badge variant="outline" className="text-[10px]">
                                  {course.code}
                                </Badge>
                              )}
                            </div>
                            {course.lecturer && (
                              <p className="text-xs text-muted-foreground">
                                {course.lecturer}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {courseQuizAvg !== null
                            ? `Rata-rata kuis: ${courseQuizAvg}%`
                            : "Belum ada kuis"}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </motion.div>
  );
}
