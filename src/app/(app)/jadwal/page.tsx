"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  Palette,
  Plus,
  Sparkles,
  Upload,
  Download,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScheduleUploader } from "@/components/schedule/schedule-uploader";
import { ExtractionPreview } from "@/components/schedule/extraction-preview";
import { TimetableViews } from "@/components/schedule/timetable-views";
import { ScheduleCustomizer } from "@/components/schedule/schedule-customizer";
import { ScheduleExport } from "@/components/schedule/schedule-export";
import { EmptyState } from "@/components/ui/empty-state";
import { generateId } from "@/lib/utils";
import { DAYS_OF_WEEK } from "@/lib/constants";
import { useAppStore } from "@/stores/app-store";
import {
  appendUserActivity,
  loadUserCourses,
  saveUserCourses,
} from "@/lib/user-storage";
import type {
  DayOfWeek,
  ExtractedCourse,
  ScheduleExtractionResult,
} from "@/lib/types";
import type { ScheduleConflict } from "@/lib/ai/schedule-extractor";

interface ManualCourseForm {
  name: string;
  code: string;
  lecturer: string;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  room: string;
  credits: string;
}

const EMPTY_FORM: ManualCourseForm = {
  name: "",
  code: "",
  lecturer: "",
  dayOfWeek: 0,
  startTime: "08:00",
  endTime: "09:40",
  room: "",
  credits: "",
};

export default function JadwalPage() {
  const user = useAppStore((state) => state.user);
  const userId = user?.id ?? null;

  const [activeTab, setActiveTab] = React.useState("jadwal");
  const [courses, setCourses] = React.useState<ExtractedCourse[]>([]);
  const [extraction, setExtraction] =
    React.useState<ScheduleExtractionResult | null>(null);
  const [conflicts, setConflicts] = React.useState<ScheduleConflict[]>([]);
  const [showManualForm, setShowManualForm] = React.useState(false);
  const [manualForm, setManualForm] = React.useState<ManualCourseForm>(EMPTY_FORM);
  const activePreset = useAppStore((state) => state.themePreset);
  const setActivePreset = useAppStore((state) => state.setThemePreset);
  const [compact, setCompact] = React.useState(false);
  const [showWeekend, setShowWeekend] = React.useState(false);

  // Load saved courses on mount & handle query params
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setCourses(loadUserCourses(userId));
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        if (params.get("upload") === "1") {
          setActiveTab("generator");
        } else if (params.get("manual") === "1") {
          setActiveTab("jadwal");
          setShowManualForm(true);
        }
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [userId]);

  const handleExtractionComplete = (
    result: ScheduleExtractionResult,
    detectedConflicts: ScheduleConflict[]
  ) => {
    setExtraction(result);
    setConflicts(detectedConflicts);
  };

  const handleConfirmExtraction = (confirmed: ExtractedCourse[]) => {
    setCourses(confirmed);
    saveUserCourses(userId, confirmed);
    setExtraction(null);
    setConflicts([]);
    setActiveTab("jadwal");
    appendUserActivity(userId, {
      id: generateId("act"),
      type: "schedule",
      title: "Jadwal Kuliah Disimpan",
      detail: `${confirmed.length} mata kuliah ditambahkan ke jadwal.`,
      createdAt: new Date().toISOString(),
    });
    toast.success(
      `Jadwal berhasil disimpan dengan ${confirmed.length} mata kuliah!`
    );

    fetch("/api/schedule", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courses: confirmed }),
    }).catch(() => {});
  };

  const handleCancelExtraction = () => {
    setExtraction(null);
    setConflicts([]);
  };

  const handleAddManualCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualForm.name.trim()) {
      toast.error("Nama mata kuliah wajib diisi.");
      return;
    }
    if (!manualForm.startTime || !manualForm.endTime) {
      toast.error("Waktu mulai dan selesai wajib diisi.");
      return;
    }
    if (manualForm.endTime <= manualForm.startTime) {
      toast.error("Waktu selesai harus lebih lambat dari waktu mulai.");
      return;
    }

    const parsedCredits = manualForm.credits ? parseInt(manualForm.credits, 10) : null;
    const newCourse: ExtractedCourse = {
      tempId: generateId("manual"),
      code: manualForm.code.trim() || null,
      name: manualForm.name.trim(),
      credits: parsedCredits && !isNaN(parsedCredits) ? parsedCredits : null,
      lecturer: manualForm.lecturer.trim() || null,
      dayOfWeek: manualForm.dayOfWeek,
      startTime: manualForm.startTime,
      endTime: manualForm.endTime,
      room: manualForm.room.trim() || null,
      sessionType: "lecture",
      confidence: 1,
      needsReview: false,
      rawText: null,
    };

    const updated = [...courses, newCourse];
    setCourses(updated);
    saveUserCourses(userId, updated);
    setManualForm(EMPTY_FORM);
    setShowManualForm(false);

    appendUserActivity(userId, {
      id: generateId("act"),
      type: "schedule",
      title: "Mata Kuliah Ditambahkan",
      detail: `${newCourse.name} (${DAYS_OF_WEEK[newCourse.dayOfWeek]?.name ?? ""}, ${newCourse.startTime}-${newCourse.endTime})`,
      courseName: newCourse.name,
      createdAt: new Date().toISOString(),
    });
    toast.success(`"${newCourse.name}" berhasil ditambahkan ke jadwal.`);
  };

  const hasCourses = courses.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      {/* Page header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-h1 text-foreground">Jadwal Kuliah</h2>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {hasCourses
              ? `${courses.length} mata kuliah aktif`
              : "Tambahkan jadwal secara manual atau upload foto jadwal KRS."}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setActiveTab("jadwal");
              setShowManualForm((prev) => !prev);
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Manual
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setActiveTab("generator");
            }}
          >
            <Upload className="h-3.5 w-3.5" />
            Upload Jadwal
          </Button>
        </div>
      </div>

      {/* Manual Course Creation Form */}
      {showManualForm && (
        <Card className="border-primary/25">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">Tambah Mata Kuliah Manual</CardTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowManualForm(false)}
              aria-label="Tutup form"
            >
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddManualCourse} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor="course-name" className="text-xs font-medium text-foreground">
                  Nama Mata Kuliah *
                </label>
                <Input
                  id="course-name"
                  placeholder="cth. Algoritma & Pemrograman"
                  value={manualForm.name}
                  onChange={(e) =>
                    setManualForm((p) => ({ ...p, name: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="course-code" className="text-xs font-medium text-foreground">
                  Kode Mata Kuliah (Opsional)
                </label>
                <Input
                  id="course-code"
                  placeholder="cth. IF201"
                  value={manualForm.code}
                  onChange={(e) =>
                    setManualForm((p) => ({ ...p, code: e.target.value }))
                  }
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="course-credits" className="text-xs font-medium text-foreground">
                  SKS (Opsional)
                </label>
                <Input
                  id="course-credits"
                  type="number"
                  min={1}
                  max={8}
                  placeholder="cth. 3"
                  value={manualForm.credits}
                  onChange={(e) =>
                    setManualForm((p) => ({ ...p, credits: e.target.value }))
                  }
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="course-day" className="text-xs font-medium text-foreground">
                  Hari *
                </label>
                <select
                  id="course-day"
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  value={manualForm.dayOfWeek}
                  onChange={(e) =>
                    setManualForm((p) => ({
                      ...p,
                      dayOfWeek: Number(e.target.value) as DayOfWeek,
                    }))
                  }
                >
                  {DAYS_OF_WEEK.map((d) => (
                    <option key={d.index} value={d.index}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="course-start" className="text-xs font-medium text-foreground">
                  Waktu Mulai *
                </label>
                <Input
                  id="course-start"
                  type="time"
                  value={manualForm.startTime}
                  onChange={(e) =>
                    setManualForm((p) => ({ ...p, startTime: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="course-end" className="text-xs font-medium text-foreground">
                  Waktu Selesai *
                </label>
                <Input
                  id="course-end"
                  type="time"
                  value={manualForm.endTime}
                  onChange={(e) =>
                    setManualForm((p) => ({ ...p, endTime: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="course-room" className="text-xs font-medium text-foreground">
                  Lokasi / Ruangan (Opsional)
                </label>
                <Input
                  id="course-room"
                  placeholder="cth. Gedung A R.302"
                  value={manualForm.room}
                  onChange={(e) =>
                    setManualForm((p) => ({ ...p, room: e.target.value }))
                  }
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor="course-lecturer" className="text-xs font-medium text-foreground">
                  Nama Dosen (Opsional)
                </label>
                <Input
                  id="course-lecturer"
                  placeholder="Kosongkan jika belum diketahui"
                  value={manualForm.lecturer}
                  onChange={(e) =>
                    setManualForm((p) => ({ ...p, lecturer: e.target.value }))
                  }
                />
              </div>

              <div className="flex items-end gap-2 sm:col-span-2">
                <Button type="submit" variant="primary" size="sm">
                  Simpan Mata Kuliah
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowManualForm(false)}
                >
                  Batal
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="w-full justify-start overflow-x-auto sm:w-auto">
          <TabsTrigger value="jadwal">
            <Calendar className="h-4 w-4" />
            Jadwal
          </TabsTrigger>
          <TabsTrigger value="generator">
            <Sparkles className="h-4 w-4" />
            Generator AI
          </TabsTrigger>
          <TabsTrigger value="kustomisasi">
            <Palette className="h-4 w-4" />
            Kustomisasi
          </TabsTrigger>
          <TabsTrigger value="ekspor">
            <Download className="h-4 w-4" />
            Ekspor
          </TabsTrigger>
        </TabsList>

        {/* Jadwal tab */}
        <TabsContent value="jadwal" className="mt-5">
          {hasCourses ? (
            <TimetableViews courses={courses} />
          ) : (
            <EmptyState
              icon={Calendar}
              size="lg"
              title="Belum ada jadwal."
              description="Tambahkan jadwal secara manual atau upload foto jadwal untuk membuatnya secara otomatis."
              action={{
                label: "Upload Jadwal / KRS",
                icon: Upload,
                onClick: () => {
                  setActiveTab("generator");
                },
              }}
            />
          )}
        </TabsContent>

        {/* Generator tab */}
        <TabsContent value="generator" className="mt-5 space-y-6">
          {extraction ? (
            <ExtractionPreview
              extraction={extraction}
              conflicts={conflicts}
              onConfirm={handleConfirmExtraction}
              onCancel={handleCancelExtraction}
            />
          ) : (
            <ScheduleUploader
              onExtractionComplete={handleExtractionComplete}
            />
          )}
        </TabsContent>

        {/* Kustomisasi tab */}
        <TabsContent value="kustomisasi" className="mt-5">
          {hasCourses ? (
            <ScheduleCustomizer
              activePreset={activePreset}
              onPresetChange={setActivePreset}
              courseColors={{}}
              onCourseColorChange={() => {}}
              compact={compact}
              onCompactChange={setCompact}
              showWeekend={showWeekend}
              onShowWeekendChange={setShowWeekend}
            />
          ) : (
            <EmptyState
              icon={Palette}
              size="lg"
              title="Tambahkan Jadwal Terlebih Dahulu"
              description="Tambahkan jadwal secara manual atau upload KRS sebelum mengkustomisasi tampilan."
              action={{
                label: "Tambah Manual",
                icon: Plus,
                onClick: () => {
                  setActiveTab("jadwal");
                  setShowManualForm(true);
                },
              }}
            />
          )}
        </TabsContent>

        {/* Ekspor tab */}
        <TabsContent value="ekspor" className="mt-5">
          {hasCourses ? (
            <ScheduleExport courses={courses} />
          ) : (
            <EmptyState
              icon={Download}
              size="lg"
              title="Belum Ada Jadwal untuk Diekspor"
              description="Tambahkan jadwal kuliah Anda terlebih dahulu."
            />
          )}
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}
