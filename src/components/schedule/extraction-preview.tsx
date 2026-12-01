"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  Check,
  Edit3,
  Plus,
  Trash2,
  AlertCircle,
  Save,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn, generateId } from "@/lib/utils";
import { DAYS_OF_WEEK, SCHEDULE_COLORS } from "@/lib/constants";
import type {
  ExtractedCourse,
  ScheduleExtractionResult,
  DayOfWeek,
} from "@/lib/types";
import type { ScheduleConflict } from "@/lib/ai/schedule-extractor";

interface ExtractionPreviewProps {
  extraction: ScheduleExtractionResult;
  conflicts: ScheduleConflict[];
  onConfirm: (courses: ExtractedCourse[]) => void;
  onCancel: () => void;
  className?: string;
}

export function ExtractionPreview({
  extraction,
  conflicts,
  onConfirm,
  onCancel,
  className,
}: ExtractionPreviewProps) {
  const [courses, setCourses] = React.useState<ExtractedCourse[]>(
    extraction.courses
  );
  const [editingId, setEditingId] = React.useState<string | null>(null);

  const updateCourse = (id: string, updates: Partial<ExtractedCourse>) => {
    setCourses((prev) =>
      prev.map((c) => (c.tempId === id ? { ...c, ...updates } : c))
    );
  };

  const removeCourse = (id: string) => {
    setCourses((prev) => prev.filter((c) => c.tempId !== id));
    toast.info("Mata kuliah dihapus dari daftar.");
  };

  const addEmptyCourse = () => {
    const newCourse: ExtractedCourse = {
      tempId: generateId("manual"),
      code: "",
      name: "",
      credits: null,
      lecturer: null,
      dayOfWeek: 0,
      startTime: "08:00",
      endTime: "09:40",
      room: null,
      sessionType: "lecture",
      confidence: 1,
      needsReview: false,
      rawText: null,
    };
    setCourses((prev) => [...prev, newCourse]);
    setEditingId(newCourse.tempId);
  };

  const errorConflicts = conflicts.filter((c) => c.severity === "error");
  const warningConflicts = conflicts.filter((c) => c.severity === "warning");

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("space-y-4", className)}
    >
      {/* Warnings */}
      {extraction.warnings.length > 0 && (
        <div className="space-y-1">
          {extraction.warnings.map((w, i) => (
            <div
              key={i}
              className="flex items-center gap-2 rounded-lg bg-yellow-50 px-3 py-2 text-sm text-yellow-800 dark:bg-yellow-950/20 dark:text-yellow-300"
            >
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {w}
            </div>
          ))}
        </div>
      )}

      {/* Conflicts */}
      {errorConflicts.length > 0 && (
        <div className="space-y-1">
          {errorConflicts.map((c, i) => (
            <div
              key={i}
              className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/20 dark:text-red-400"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              {c.message}
            </div>
          ))}
        </div>
      )}
      {warningConflicts.length > 0 && (
        <div className="space-y-1">
          {warningConflicts.map((c, i) => (
            <div
              key={i}
              className="flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700 dark:bg-amber-950/20 dark:text-amber-400"
            >
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {c.message}
            </div>
          ))}
        </div>
      )}

      {/* Course list */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">
              Hasil Ekstraksi ({courses.length} mata kuliah)
            </CardTitle>
            <Button variant="outline" size="sm" onClick={addEmptyCourse}>
              <Plus className="h-4 w-4" />
              Tambah Manual
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {courses.length === 0 && (
            <p className="py-8 text-center text-sm text-zinc-500">
              Tidak ada mata kuliah yang ditemukan.
            </p>
          )}
          {courses.map((course, idx) => (
            <CourseRow
              key={course.tempId}
              course={course}
              index={idx}
              isEditing={editingId === course.tempId}
              onEdit={() => setEditingId(course.tempId)}
              onSave={() => setEditingId(null)}
              onUpdate={(updates) => updateCourse(course.tempId, updates)}
              onRemove={() => removeCourse(course.tempId)}
            />
          ))}
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={onCancel}>
          Batal
        </Button>
        <Button
          variant="primary"
          onClick={() => onConfirm(courses)}
          disabled={courses.length === 0}
        >
          <Save className="h-4 w-4" />
          Konfirmasi & Simpan Jadwal
        </Button>
      </div>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Course Row
// ---------------------------------------------------------------------------

interface CourseRowProps {
  course: ExtractedCourse;
  index: number;
  isEditing: boolean;
  onEdit: () => void;
  onSave: () => void;
  onUpdate: (updates: Partial<ExtractedCourse>) => void;
  onRemove: () => void;
}

function CourseRow({
  course,
  index,
  isEditing,
  onEdit,
  onSave,
  onUpdate,
  onRemove,
}: CourseRowProps) {
  const colorOption = SCHEDULE_COLORS[index % SCHEDULE_COLORS.length];

  if (isEditing) {
    return (
      <div className="rounded-lg border border-primary/30 bg-primary-soft/30 p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Nama Mata Kuliah *
            </label>
            <Input
              value={course.name}
              onChange={(e) => onUpdate({ name: e.target.value })}
              placeholder="cth: Algoritma & Pemrograman"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Kode MK
            </label>
            <Input
              value={course.code ?? ""}
              onChange={(e) => onUpdate({ code: e.target.value })}
              placeholder="cth: MK101"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Dosen
            </label>
            <Input
              value={course.lecturer ?? ""}
              onChange={(e) => onUpdate({ lecturer: e.target.value })}
              placeholder="cth: Dr. Budi Santoso"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Hari
            </label>
            <select
              value={course.dayOfWeek}
              onChange={(e) =>
                onUpdate({ dayOfWeek: parseInt(e.target.value) as DayOfWeek })
              }
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-800"
            >
              {DAYS_OF_WEEK.map((d) => (
                <option key={d.index} value={d.index}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Waktu Mulai
            </label>
            <Input
              type="time"
              value={course.startTime}
              onChange={(e) => onUpdate({ startTime: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Waktu Selesai
            </label>
            <Input
              type="time"
              value={course.endTime}
              onChange={(e) => onUpdate({ endTime: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Ruangan
            </label>
            <Input
              value={course.room ?? ""}
              onChange={(e) => onUpdate({ room: e.target.value })}
              placeholder="cth: Lab Komputer A"
            />
          </div>
        </div>
        <div className="mt-3 flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={onRemove}>
            <Trash2 className="h-4 w-4 text-red-500" />
          </Button>
          <Button size="sm" onClick={onSave}>
            <Check className="h-4 w-4" />
            Simpan
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-lg border px-4 py-3 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/50",
        course.needsReview
          ? "border-amber-200 bg-amber-50/30 dark:border-amber-800/50 dark:bg-amber-950/10"
          : "border-zinc-200 dark:border-zinc-700"
      )}
    >
      {/* Color dot */}
      <div
        className="h-3 w-3 shrink-0 rounded-full"
        style={{ backgroundColor: colorOption.hex }}
      />

      {/* Info */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="font-medium text-zinc-900 dark:text-zinc-100">
            {course.name || "Tanpa Nama"}
          </span>
          {course.code && (
            <Badge variant="secondary" className="text-[10px]">
              {course.code}
            </Badge>
          )}
          {course.needsReview && (
            <Badge variant="warning" className="text-[10px]">
              <AlertTriangle className="mr-1 h-3 w-3" />
              Perlu Konfirmasi
            </Badge>
          )}
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-zinc-500 dark:text-zinc-400">
          <span>{DAYS_OF_WEEK[course.dayOfWeek]?.name ?? "-"}</span>
          <span>
            {course.startTime} - {course.endTime}
          </span>
          {course.room && <span>{course.room}</span>}
          {course.lecturer && <span>{course.lecturer}</span>}
        </div>
      </div>

      {/* Actions */}
      <div className="flex shrink-0 items-center gap-1">
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onEdit}>
          <Edit3 className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={onRemove}
        >
          <Trash2 className="h-3.5 w-3.5 text-red-500" />
        </Button>
      </div>
    </div>
  );
}
