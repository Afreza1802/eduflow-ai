"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  CalendarDays,
  Clock,
  List,
  MapPin,
  Monitor,
  User,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { addDays, format, startOfWeek, isSameDay } from "date-fns";
import { id as idLocale } from "date-fns/locale";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
  DAYS_OF_WEEK,
  SCHEDULE_COLORS,
  SCHEDULE_START_HOUR,
  SCHEDULE_END_HOUR,
} from "@/lib/constants";
import type { ExtractedCourse, DayOfWeek } from "@/lib/types";

type ViewMode = "mingguan" | "harian" | "bulanan" | "agenda" | "mendatang";

interface TimetableViewsProps {
  courses: ExtractedCourse[];
  className?: string;
}

export function TimetableViews({ courses, className }: TimetableViewsProps) {
  const [viewMode, setViewMode] = React.useState<ViewMode>("mingguan");
  const [selectedDay, setSelectedDay] = React.useState<DayOfWeek>(0);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      const jsDay = new Date().getDay();
      setSelectedDay((jsDay === 0 ? 6 : jsDay - 1) as DayOfWeek);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const getColor = (index: number) =>
    SCHEDULE_COLORS[index % SCHEDULE_COLORS.length];

  return (
    <div className={cn("space-y-4", className)}>
      {/* View mode switcher */}
      <Tabs
        value={viewMode}
        onValueChange={(v) => setViewMode(v as ViewMode)}
      >
        <TabsList className="w-full justify-start overflow-x-auto sm:w-auto">
          <TabsTrigger value="mingguan">
            <Calendar className="h-4 w-4" />
            Mingguan
          </TabsTrigger>
          <TabsTrigger value="harian">
            <Clock className="h-4 w-4" />
            Harian
          </TabsTrigger>
          <TabsTrigger value="bulanan">
            <CalendarDays className="h-4 w-4" />
            Bulanan
          </TabsTrigger>
          <TabsTrigger value="agenda">
            <List className="h-4 w-4" />
            Agenda
          </TabsTrigger>
          <TabsTrigger value="mendatang">
            <Clock className="h-4 w-4" />
            Mendatang
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Views */}
      {viewMode === "mingguan" && (
        <WeeklyView courses={courses} getColor={getColor} />
      )}
      {viewMode === "harian" && (
        <DailyView
          courses={courses}
          selectedDay={selectedDay}
          onDayChange={setSelectedDay}
          getColor={getColor}
        />
      )}
      {viewMode === "bulanan" && (
        <MonthlyView courses={courses} getColor={getColor} />
      )}
      {viewMode === "agenda" && (
        <AgendaView courses={courses} getColor={getColor} />
      )}
      {viewMode === "mendatang" && (
        <UpcomingView courses={courses} getColor={getColor} />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Weekly View – Grid-based timetable
// ---------------------------------------------------------------------------

function WeeklyView({
  courses,
  getColor,
}: {
  courses: ExtractedCourse[];
  getColor: (i: number) => (typeof SCHEDULE_COLORS)[number];
}) {
  const hours = Array.from(
    { length: SCHEDULE_END_HOUR - SCHEDULE_START_HOUR },
    (_, i) => SCHEDULE_START_HOUR + i
  );
  const workdays = DAYS_OF_WEEK.filter((d) => !d.isWeekend);

  const timeToTop = (time: string) => {
    const [h, m] = time.split(":").map(Number);
    return ((h - SCHEDULE_START_HOUR) * 60 + m) * (64 / 60); // 64px per hour
  };

  const coursesOnDay = (day: DayOfWeek) =>
    courses.filter((c) => c.dayOfWeek === day);

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <div className="min-w-[700px]">
            {/* Header row */}
            <div className="grid grid-cols-[60px_repeat(5,1fr)] border-b border-zinc-200 dark:border-zinc-700">
              <div className="border-r border-zinc-200 p-2 dark:border-zinc-700" />
              {workdays.map((d) => (
                <div
                  key={d.index}
                  className="border-r border-zinc-200 p-3 text-center text-sm font-semibold text-zinc-700 last:border-r-0 dark:border-zinc-700 dark:text-zinc-300"
                >
                  {d.name}
                </div>
              ))}
            </div>

            {/* Time grid */}
            <div className="relative grid grid-cols-[60px_repeat(5,1fr)]">
              {/* Time labels */}
              <div className="border-r border-zinc-200 dark:border-zinc-700">
                {hours.map((h) => (
                  <div
                    key={h}
                    className="relative h-16 border-b border-zinc-100 dark:border-zinc-800"
                  >
                    <span className="absolute -top-2.5 right-2 text-[10px] text-zinc-400">
                      {String(h).padStart(2, "0")}:00
                    </span>
                  </div>
                ))}
              </div>

              {/* Day columns */}
              {workdays.map((d) => (
                <div
                  key={d.index}
                  className="relative border-r border-zinc-200 last:border-r-0 dark:border-zinc-700"
                >
                  {/* Hour grid lines */}
                  {hours.map((h) => (
                    <div
                      key={h}
                      className="h-16 border-b border-zinc-100 dark:border-zinc-800"
                    />
                  ))}

                  {/* Course blocks */}
                  {coursesOnDay(d.index).map((course, ci) => {
                    const color = getColor(
                      courses.findIndex((c) => c.tempId === course.tempId)
                    );
                    const top = timeToTop(course.startTime);
                    const [sh, sm] = course.startTime.split(":").map(Number);
                    const [eh, em] = course.endTime.split(":").map(Number);
                    const durationMin = (eh * 60 + em) - (sh * 60 + sm);
                    const height = durationMin * (64 / 60);

                    return (
                      <motion.div
                        key={course.tempId}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="absolute inset-x-1 overflow-hidden rounded-md border px-2 py-1.5 text-[11px] leading-tight shadow-sm"
                        style={{
                          top: `${top}px`,
                          height: `${Math.max(height, 28)}px`,
                          backgroundColor: color.bgLight,
                          borderColor: color.borderLight,
                          color: color.textLight,
                        }}
                      >
                        <div className="font-semibold truncate">
                          {course.name.replace(/^\[Demo\]\s*/, "")}
                        </div>
                        {height > 40 && (
                          <div className="mt-0.5 truncate opacity-80">
                            {course.startTime}-{course.endTime}
                          </div>
                        )}
                        {height > 56 && course.room && (
                          <div className="mt-0.5 truncate opacity-70">
                            {course.room}
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Daily View
// ---------------------------------------------------------------------------

function DailyView({
  courses,
  selectedDay,
  onDayChange,
  getColor,
}: {
  courses: ExtractedCourse[];
  selectedDay: DayOfWeek;
  onDayChange: (d: DayOfWeek) => void;
  getColor: (i: number) => (typeof SCHEDULE_COLORS)[number];
}) {
  const dayCourses = courses
    .filter((c) => c.dayOfWeek === selectedDay)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  return (
    <div className="space-y-4">
      {/* Day picker */}
      <div className="flex items-center gap-2 overflow-x-auto">
        {DAYS_OF_WEEK.filter((d) => !d.isWeekend).map((d) => (
          <Button
            key={d.index}
            variant={d.index === selectedDay ? "primary" : "outline"}
            size="sm"
            onClick={() => onDayChange(d.index)}
          >
            {d.name}
          </Button>
        ))}
      </div>

      {/* Timeline */}
      {dayCourses.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-zinc-500">
            Tidak ada kelas pada hari {DAYS_OF_WEEK[selectedDay]?.name}.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {dayCourses.map((course, ci) => {
            const color = getColor(
              courses.findIndex((c) => c.tempId === course.tempId)
            );
            return (
              <motion.div
                key={course.tempId}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: ci * 0.05 }}
              >
                <Card
                  className="overflow-hidden border-l-4"
                  style={{ borderLeftColor: color.hex }}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-semibold text-zinc-900 dark:text-zinc-100">
                          {course.name.replace(/^\[Demo\]\s*/, "")}
                        </h4>
                        <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-zinc-500 dark:text-zinc-400">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {course.startTime} - {course.endTime}
                          </span>
                          {course.room && (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5" />
                              {course.room}
                            </span>
                          )}
                          {course.lecturer && (
                            <span className="flex items-center gap-1">
                              <User className="h-3.5 w-3.5" />
                              {course.lecturer}
                            </span>
                          )}
                        </div>
                      </div>
                      {course.code && (
                        <Badge variant="secondary">{course.code}</Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Monthly View
// ---------------------------------------------------------------------------

function MonthlyView({
  courses,
  getColor,
}: {
  courses: ExtractedCourse[];
  getColor: (i: number) => (typeof SCHEDULE_COLORS)[number];
}) {
  const [currentDate, setCurrentDate] = React.useState<Date>(() => new Date(2026, 10, 1));
  const [todayDate, setTodayDate] = React.useState<Date | null>(null);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      const d = new Date();
      setCurrentDate(d);
      setTodayDate(d);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startDate = startOfWeek(firstDay, { weekStartsOn: 1 });

  const weeks: Date[][] = [];
  let current = startDate;
  while (current <= lastDay || weeks.length < 5) {
    const week: Date[] = [];
    for (let i = 0; i < 7; i++) {
      week.push(new Date(current));
      current = addDays(current, 1);
    }
    weeks.push(week);
    if (weeks.length >= 6) break;
  }

  const getDayCourses = (date: Date) => {
    const jsDay = date.getDay();
    const ourDay = (jsDay === 0 ? 6 : jsDay - 1) as DayOfWeek;
    return courses.filter((c) => c.dayOfWeek === ourDay);
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="icon"
            onClick={() =>
              setCurrentDate(new Date(year, month - 1, 1))
            }
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <CardTitle className="text-base">
            {format(currentDate, "MMMM yyyy", { locale: idLocale })}
          </CardTitle>
          <Button
            variant="ghost"
            size="icon"
            onClick={() =>
              setCurrentDate(new Date(year, month + 1, 1))
            }
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-2">
        {/* Day headers */}
        <div className="grid grid-cols-7 text-center text-xs font-medium text-zinc-500">
          {DAYS_OF_WEEK.map((d) => (
            <div key={d.index} className="py-2">
              {d.shortName}
            </div>
          ))}
        </div>
        {/* Weeks */}
        {weeks.map((week, wi) => (
          <div key={wi} className="grid grid-cols-7">
            {week.map((date, di) => {
              const isCurrentMonth = date.getMonth() === month;
              const isToday = todayDate ? isSameDay(date, todayDate) : false;
              const dayCourses = getDayCourses(date);

              return (
                <div
                  key={di}
                  className={cn(
                    "min-h-[80px] border border-zinc-100 p-1 dark:border-zinc-800",
                    !isCurrentMonth && "opacity-30"
                  )}
                >
                  <div
                    className={cn(
                      "mb-1 text-right text-xs",
                      isToday
                        ? "font-bold text-primary"
                        : "text-muted-foreground"
                    )}
                  >
                    {date.getDate()}
                  </div>
                  {isCurrentMonth &&
                    dayCourses.slice(0, 3).map((c, ci) => {
                      const color = getColor(
                        courses.findIndex((x) => x.tempId === c.tempId)
                      );
                      return (
                        <div
                          key={c.tempId}
                          className="mb-0.5 truncate rounded px-1 py-0.5 text-[9px] font-medium"
                          style={{
                            backgroundColor: color.bgLight,
                            color: color.textLight,
                          }}
                        >
                          {c.name.replace(/^\[Demo\]\s*/, "")}
                        </div>
                      );
                    })}
                  {isCurrentMonth && dayCourses.length > 3 && (
                    <div className="text-[9px] text-zinc-400">
                      +{dayCourses.length - 3} lagi
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Agenda View
// ---------------------------------------------------------------------------

function AgendaView({
  courses,
  getColor,
}: {
  courses: ExtractedCourse[];
  getColor: (i: number) => (typeof SCHEDULE_COLORS)[number];
}) {
  const sortedByDay = [...courses].sort((a, b) => {
    if (a.dayOfWeek !== b.dayOfWeek) return a.dayOfWeek - b.dayOfWeek;
    return a.startTime.localeCompare(b.startTime);
  });

  const grouped = DAYS_OF_WEEK.filter((d) => !d.isWeekend)
    .map((d) => ({
      day: d,
      courses: sortedByDay.filter((c) => c.dayOfWeek === d.index),
    }))
    .filter((g) => g.courses.length > 0);

  return (
    <div className="space-y-6">
      {grouped.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center text-sm text-zinc-500">
            Belum ada jadwal yang ditambahkan.
          </CardContent>
        </Card>
      )}
      {grouped.map(({ day, courses: dayCourses }) => (
        <div key={day.index}>
          <h3 className="mb-2 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
            {day.name}
          </h3>
          <div className="space-y-2">
            {dayCourses.map((course) => {
              const color = getColor(
                courses.findIndex((c) => c.tempId === course.tempId)
              );
              return (
                <div
                  key={course.tempId}
                  className="flex items-center gap-3 rounded-lg border border-zinc-200 px-4 py-3 dark:border-zinc-700"
                >
                  <div
                    className="h-10 w-1 shrink-0 rounded-full"
                    style={{ backgroundColor: color.hex }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-zinc-900 dark:text-zinc-100">
                      {course.name.replace(/^\[Demo\]\s*/, "")}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {course.startTime} - {course.endTime}
                      {course.room ? ` • ${course.room}` : ""}
                    </p>
                  </div>
                  {course.code && (
                    <Badge variant="outline" className="text-[10px]">
                      {course.code}
                    </Badge>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Upcoming View
// ---------------------------------------------------------------------------

function UpcomingView({
  courses,
  getColor,
}: {
  courses: ExtractedCourse[];
  getColor: (i: number) => (typeof SCHEDULE_COLORS)[number];
}) {
  const [now, setNow] = React.useState<Date | null>(null);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setNow(new Date());
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const jsDay = now ? now.getDay() : 1;
  const currentDay = (jsDay === 0 ? 6 : jsDay - 1) as DayOfWeek;
  const currentTime = now
    ? `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`
    : "00:00";

  // Get upcoming classes in next 7 days
  const upcoming: Array<ExtractedCourse & { daysUntil: number }> = [];

  for (let offset = 0; offset < 7; offset++) {
    const checkDay = ((currentDay + offset) % 7) as DayOfWeek;
    const dayCourses = courses
      .filter((c) => c.dayOfWeek === checkDay)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));

    for (const c of dayCourses) {
      if (offset === 0 && c.endTime <= currentTime) continue; // already passed today
      upcoming.push({ ...c, daysUntil: offset });
    }
  }

  return (
    <div className="space-y-3">
      {upcoming.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center text-sm text-zinc-500">
            Tidak ada kelas mendatang dalam 7 hari ke depan.
          </CardContent>
        </Card>
      )}
      {upcoming.slice(0, 10).map((course, i) => {
        const color = getColor(
          courses.findIndex((c) => c.tempId === course.tempId)
        );
        const dayLabel =
          course.daysUntil === 0
            ? "Hari ini"
            : course.daysUntil === 1
              ? "Besok"
              : `${DAYS_OF_WEEK[course.dayOfWeek]?.name} (${course.daysUntil} hari lagi)`;

        return (
          <motion.div
            key={`${course.tempId}-${course.daysUntil}`}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }}
          >
            <Card
              className="overflow-hidden border-l-4"
              style={{ borderLeftColor: color.hex }}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <Badge
                      variant={
                        course.daysUntil === 0 ? "default" : "secondary"
                      }
                      className="mb-2 text-[10px]"
                    >
                      {dayLabel}
                    </Badge>
                    <h4 className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {course.name.replace(/^\[Demo\]\s*/, "")}
                    </h4>
                    <div className="mt-1 flex flex-wrap gap-3 text-xs text-zinc-500">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {course.startTime} - {course.endTime}
                      </span>
                      {course.room && (
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {course.room}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}
