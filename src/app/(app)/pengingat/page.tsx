"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  BellOff,
  BellRing,
  Check,
  Clock,
  MapPin,
  Plus,
  Settings2,
  Trash2,
  Volume2,
  VolumeX,
  Calendar,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/ui/empty-state";
import { cn, generateId } from "@/lib/utils";
import { DAYS_OF_WEEK, REMINDER_INTERVAL_OPTIONS } from "@/lib/constants";
import type { ExtractedCourse } from "@/lib/types";
import { useAppStore } from "@/stores/app-store";
import {
  loadUserCourses,
  loadUserReminders,
  saveUserReminders,
  type ReminderConfig,
} from "@/lib/user-storage";

interface NotificationSettings {
  webPushEnabled: boolean;
  soundEnabled: boolean;
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
  defaultMinutesBefore: number[];
  attendanceReminders: boolean;
}

export default function PengingatPage() {
  const user = useAppStore((state) => state.user);
  const userId = user?.id ?? null;

  const [activeTab, setActiveTab] = React.useState("mendatang");
  const [reminders, setReminders] = React.useState<ReminderConfig[]>([]);
  const [courses, setCourses] = React.useState<ExtractedCourse[]>([]);
  const [settings, setSettings] = React.useState<NotificationSettings>({
    webPushEnabled: false,
    soundEnabled: true,
    quietHoursEnabled: false,
    quietHoursStart: "22:00",
    quietHoursEnd: "07:00",
    defaultMinutesBefore: [15, 5],
    attendanceReminders: true,
  });

  const [now, setNow] = React.useState<Date | null>(null);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setNow(new Date());
      const loadedCourses = loadUserCourses(userId);
      const saved = loadUserReminders(userId);
      setCourses(loadedCourses);
      if (loadedCourses.length > 0 && saved.length === 0) {
        const autoReminders: ReminderConfig[] = loadedCourses.map((c) => ({
          id: generateId("rem"),
          courseId: c.tempId,
          courseName: c.name,
          dayOfWeek: c.dayOfWeek,
          startTime: c.startTime,
          room: c.room,
          minutesBefore: [15, 5],
          isActive: true,
          attendanceReminder: true,
        }));
        setReminders(autoReminders);
        saveUserReminders(userId, autoReminders);
      } else {
        setReminders(saved);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [userId]);

  const toggleReminder = (id: string) => {
    setReminders((prev) => {
      const updated = prev.map((r) =>
        r.id === id ? { ...r, isActive: !r.isActive } : r
      );
      saveUserReminders(userId, updated);
      return updated;
    });
  };

  const removeReminder = (id: string) => {
    setReminders((prev) => {
      const updated = prev.filter((r) => r.id !== id);
      saveUserReminders(userId, updated);
      return updated;
    });
    toast.info("Pengingat dihapus.");
  };

  const toggleMinuteBefore = (reminderId: string, minutes: number) => {
    setReminders((prev) => {
      const updated = prev.map((r) => {
        if (r.id !== reminderId) return r;
        const has = r.minutesBefore.includes(minutes);
        return {
          ...r,
          minutesBefore: has
            ? r.minutesBefore.filter((m) => m !== minutes)
            : [...r.minutesBefore, minutes].sort((a, b) => b - a),
        };
      });
      saveUserReminders(userId, updated);
      return updated;
    });
  };

  const requestNotificationPermission = async () => {
    if (!("Notification" in window)) {
      toast.error("Browser Anda tidak mendukung notifikasi push.");
      return;
    }

    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      setSettings((s) => ({ ...s, webPushEnabled: true }));
      toast.success("Notifikasi push diaktifkan!");

      // Show test notification
      new Notification("EduFlow", {
        body: "Notifikasi push berhasil diaktifkan! 🎓",
        icon: "/favicon.ico",
      });
    } else {
      toast.error("Izin notifikasi ditolak. Aktifkan di pengaturan browser.");
    }
  };

  // Calculate upcoming reminders
  const jsDay = now ? now.getDay() : 1;
  const currentDay = jsDay === 0 ? 6 : jsDay - 1;
  const currentTime = now
    ? `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`
    : "00:00";

  const upcomingReminders = reminders
    .filter((r) => r.isActive)
    .map((r) => {
      let daysUntil = r.dayOfWeek - currentDay;
      if (daysUntil < 0) daysUntil += 7;
      if (daysUntil === 0 && r.startTime <= currentTime) daysUntil = 7;
      return { ...r, daysUntil };
    })
    .sort((a, b) => a.daysUntil - b.daysUntil || a.startTime.localeCompare(b.startTime));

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
          <h2 className="text-h1 text-foreground">
            Pengingat
          </h2>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {reminders.filter((r) => r.isActive).length} pengingat aktif dari{" "}
            {reminders.length} total
          </p>
        </div>
        {!settings.webPushEnabled && (
          <Button
            variant="primary"
            size="sm"
            onClick={requestNotificationPermission}
          >
            <BellRing className="h-3.5 w-3.5" />
            Aktifkan Notifikasi
          </Button>
        )}
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-full justify-start overflow-x-auto sm:w-auto">
          <TabsTrigger value="mendatang">
            <Clock className="h-4 w-4" />
            Mendatang
          </TabsTrigger>
          <TabsTrigger value="absensi">
            <Check className="h-4 w-4" />
            Absensi
          </TabsTrigger>
          <TabsTrigger value="konfigurasi">
            <Settings2 className="h-4 w-4" />
            Konfigurasi
          </TabsTrigger>
          <TabsTrigger value="pengaturan">
            <Bell className="h-4 w-4" />
            Notifikasi
          </TabsTrigger>
        </TabsList>

        {/* Mendatang */}
        <TabsContent value="mendatang" className="mt-5">
          {upcomingReminders.length === 0 ? (
            <EmptyState
              icon={Bell}
              title="Belum Ada Pengingat"
              description="Tambahkan jadwal kuliah terlebih dahulu untuk membuat pengingat otomatis."
            />
          ) : (
            <div className="space-y-3">
              {upcomingReminders.slice(0, 10).map((r, i) => {
                const dayLabel =
                  r.daysUntil === 0
                    ? "Hari ini"
                    : r.daysUntil === 1
                      ? "Besok"
                      : `${DAYS_OF_WEEK[r.dayOfWeek]?.name} (${r.daysUntil} hari lagi)`;

                return (
                  <motion.div
                    key={r.id}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                  >
                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <div className="mt-0.5 rounded-lg bg-primary-soft p-2 text-primary">
                              <BellRing className="h-4 w-4" />
                            </div>
                            <div>
                              <Badge
                                variant={
                                  r.daysUntil === 0 ? "default" : "secondary"
                                }
                                className="mb-1.5 text-[10px]"
                              >
                                {dayLabel}
                              </Badge>
                              <h4 className="font-medium text-zinc-900 dark:text-zinc-100">
                                {r.courseName}
                              </h4>
                              <div className="mt-1 flex flex-wrap gap-3 text-xs text-zinc-500">
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {r.startTime}
                                </span>
                                {r.room && (
                                  <span className="flex items-center gap-1">
                                    <MapPin className="h-3 w-3" />
                                    {r.room}
                                  </span>
                                )}
                              </div>
                              <div className="mt-2 flex flex-wrap gap-1">
                                {r.minutesBefore.map((m) => (
                                  <Badge
                                    key={m}
                                    variant="outline"
                                    className="text-[10px]"
                                  >
                                    {m === 0
                                      ? "Saat mulai"
                                      : `${m} menit sebelum`}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          </div>
                          <Switch
                            checked={r.isActive}
                            onCheckedChange={() => toggleReminder(r.id)}
                          />
                        </div>

                        {/* Attendance reminder preview */}
                        {r.attendanceReminder && r.daysUntil <= 1 && (
                          <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 dark:border-amber-800 dark:bg-amber-950/30">
                            <p className="text-xs font-medium text-amber-800 dark:text-amber-300">
                              🔔 Jangan lupa absen!
                            </p>
                            <p className="mt-0.5 text-[11px] text-amber-700 dark:text-amber-400">
                              Mata kuliah {r.courseName} dimulai{" "}
                              {r.daysUntil === 0 ? "hari ini" : "besok"} pukul{" "}
                              {r.startTime}. Segera persiapkan diri dan jangan
                              lupa melakukan absensi.
                            </p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* Absensi */}
        <TabsContent value="absensi" className="mt-5">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Check className="h-4 w-4" />
                Pengingat Absensi
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 dark:border-amber-800 dark:bg-amber-950/30">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                <p className="text-sm text-amber-800 dark:text-amber-300">
                  <strong>Penting:</strong> EduFlow hanya mengingatkan Anda
                  untuk melakukan absensi. Aplikasi ini{" "}
                  <strong>tidak</strong> melakukan absensi otomatis ke LMS.
                </p>
              </div>

              <div className="mt-4 space-y-3">
                {reminders
                  .filter((r) => r.attendanceReminder)
                  .map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between rounded-lg border px-4 py-3 dark:border-zinc-700"
                    >
                      <div>
                        <p className="font-medium text-zinc-900 dark:text-zinc-100">
                          {r.courseName}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {DAYS_OF_WEEK[r.dayOfWeek]?.name}, {r.startTime}
                        </p>
                      </div>
                      <Badge variant="outline" className="text-[10px]">
                        Pengingat Aktif
                      </Badge>
                    </div>
                  ))}
                {reminders.filter((r) => r.attendanceReminder).length === 0 && (
                  <p className="py-8 text-center text-sm text-zinc-500">
                    Belum ada pengingat absensi. Tambahkan jadwal kuliah
                    terlebih dahulu.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Konfigurasi */}
        <TabsContent value="konfigurasi" className="mt-5">
          <div className="space-y-3">
            {reminders.length === 0 ? (
              <EmptyState
                icon={Settings2}
                title="Belum Ada Pengingat"
                description="Jadwal kuliah akan otomatis membuat pengingat."
              />
            ) : (
              reminders.map((r) => (
                <Card key={r.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-medium text-zinc-900 dark:text-zinc-100">
                          {r.courseName}
                        </h4>
                        <p className="text-xs text-zinc-500">
                          {DAYS_OF_WEEK[r.dayOfWeek]?.name}, {r.startTime}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={r.isActive}
                          onCheckedChange={() => toggleReminder(r.id)}
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => removeReminder(r.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-red-500" />
                        </Button>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {REMINDER_INTERVAL_OPTIONS.map((opt) => (
                        <Button
                          key={opt.value}
                          variant={
                            r.minutesBefore.includes(opt.value)
                              ? "primary"
                              : "outline"
                          }
                          size="sm"
                          className="text-xs"
                          onClick={() =>
                            toggleMinuteBefore(r.id, opt.value)
                          }
                        >
                          {opt.label}
                        </Button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Pengaturan Notifikasi */}
        <TabsContent value="pengaturan" className="mt-5">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Pengaturan Notifikasi</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Notifikasi Push (Web)</p>
                  <p className="text-xs text-zinc-500">
                    Terima notifikasi meskipun tab tidak aktif.
                  </p>
                </div>
                <Button
                  variant={settings.webPushEnabled ? "outline" : "primary"}
                  size="sm"
                  onClick={requestNotificationPermission}
                >
                  {settings.webPushEnabled ? (
                    <>
                      <Check className="h-4 w-4" /> Aktif
                    </>
                  ) : (
                    <>
                      <BellRing className="h-4 w-4" /> Aktifkan
                    </>
                  )}
                </Button>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Suara Notifikasi</p>
                  <p className="text-xs text-zinc-500">
                    Putar suara saat notifikasi muncul.
                  </p>
                </div>
                <Switch
                  checked={settings.soundEnabled}
                  onCheckedChange={(v) =>
                    setSettings((s) => ({ ...s, soundEnabled: v }))
                  }
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Jam Tenang</p>
                  <p className="text-xs text-zinc-500">
                    Jeda notifikasi di malam hari ({settings.quietHoursStart} - {settings.quietHoursEnd}).
                  </p>
                </div>
                <Switch
                  checked={settings.quietHoursEnabled}
                  onCheckedChange={(v) =>
                    setSettings((s) => ({ ...s, quietHoursEnabled: v }))
                  }
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Pengingat Absensi Otomatis</p>
                  <p className="text-xs text-zinc-500">
                    Ingatkan untuk mengisi absensi sebelum kelas dimulai.
                  </p>
                </div>
                <Switch
                  checked={settings.attendanceReminders}
                  onCheckedChange={(v) =>
                    setSettings((s) => ({ ...s, attendanceReminders: v }))
                  }
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}
