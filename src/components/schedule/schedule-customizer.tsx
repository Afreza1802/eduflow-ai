"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Check, Paintbrush, Palette, Sun, Moon, Eye } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { THEME_PRESET_LIST, SCHEDULE_COLORS } from "@/lib/constants";
import type { ThemePresetId } from "@/lib/types";

interface ScheduleCustomizerProps {
  activePreset: ThemePresetId;
  onPresetChange: (preset: ThemePresetId) => void;
  courseColors: Record<string, string>;
  onCourseColorChange: (courseId: string, color: string) => void;
  compact: boolean;
  onCompactChange: (compact: boolean) => void;
  showWeekend: boolean;
  onShowWeekendChange: (show: boolean) => void;
  className?: string;
}

export function ScheduleCustomizer({
  activePreset,
  onPresetChange,
  courseColors,
  onCourseColorChange,
  compact,
  onCompactChange,
  showWeekend,
  onShowWeekendChange,
  className,
}: ScheduleCustomizerProps) {
  return (
    <div className={cn("space-y-4", className)}>
      {/* Theme presets */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Palette className="h-4 w-4" />
            Preset Tema
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {THEME_PRESET_LIST.map((theme) => (
              <button
                key={theme.id}
                onClick={() => {
                  onPresetChange(theme.id);
                  toast.success(`Tema "${theme.name}" diterapkan.`);
                }}
                className={cn(
                  "relative rounded-xl border-2 p-3 text-left transition-all hover:shadow-xs cursor-pointer",
                  activePreset === theme.id
                    ? "border-primary ring-2 ring-primary/20"
                    : "border-border hover:border-input"
                )}
              >
                {activePreset === theme.id && (
                  <div className="absolute -right-1 -top-1 rounded-full bg-primary p-0.5">
                    <Check className="h-3 w-3 text-primary-foreground" />
                  </div>
                )}

                {/* Color preview */}
                <div className="mb-2 flex gap-1">
                  {theme.previewColors.map((color, i) => (
                    <div
                      key={i}
                      className="h-5 flex-1 rounded-sm first:rounded-l-md last:rounded-r-md"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>

                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  {theme.name}
                </p>
                <p className="mt-0.5 text-[11px] leading-tight text-zinc-500 dark:text-zinc-400 line-clamp-2">
                  {theme.description}
                </p>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Layout options */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Eye className="h-4 w-4" />
            Opsi Tampilan
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                Tampilan Kompak
              </p>
              <p className="text-xs text-zinc-500">
                Kurangi jarak antar elemen untuk menampilkan lebih banyak informasi.
              </p>
            </div>
            <Switch checked={compact} onCheckedChange={onCompactChange} />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                Tampilkan Akhir Pekan
              </p>
              <p className="text-xs text-zinc-500">
                Sertakan kolom Sabtu dan Minggu di jadwal mingguan.
              </p>
            </div>
            <Switch checked={showWeekend} onCheckedChange={onShowWeekendChange} />
          </div>
        </CardContent>
      </Card>

      {/* Course color palette */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Paintbrush className="h-4 w-4" />
            Warna Mata Kuliah
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-3 text-xs text-zinc-500">
            Pilih warna untuk masing-masing mata kuliah di jadwal.
          </p>
          <div className="flex flex-wrap gap-2">
            {SCHEDULE_COLORS.map((color) => (
              <button
                key={color.id}
                className="group relative h-8 w-8 rounded-full border-2 border-transparent transition-all hover:scale-110 hover:border-zinc-400"
                style={{ backgroundColor: color.hex }}
                title={color.name}
              >
                <span className="sr-only">{color.name}</span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
