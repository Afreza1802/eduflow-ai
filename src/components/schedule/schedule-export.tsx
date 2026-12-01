"use client";

import * as React from "react";
import { Download, FileImage, FileText, Printer, Share2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ExtractedCourse } from "@/lib/types";

interface ScheduleExportProps {
  courses: ExtractedCourse[];
  className?: string;
}

export function ScheduleExport({ courses, className }: ScheduleExportProps) {
  const handlePrint = () => {
    window.print();
  };

  const handleExportJSON = () => {
    const data = JSON.stringify(courses, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `jadwal-eduflow-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Jadwal berhasil diunduh dalam format JSON.");
  };

  const handleExportPNG = async () => {
    try {
      // Find the timetable element to capture
      const el = document.querySelector("[data-timetable]") as HTMLElement | null;
      if (!el) {
        toast.info(
          "Tampilkan jadwal dalam mode Mingguan terlebih dahulu untuk mengekspor sebagai gambar."
        );
        return;
      }

      // Use html2canvas dynamically
      const { default: html2canvas } = await import("html2canvas").catch(() => ({
        default: null,
      }));

      if (!html2canvas) {
        // Fallback: open print dialog
        toast.info(
          "Library ekspor gambar belum tersedia. Gunakan Print (Ctrl+P) → Save as PDF sebagai alternatif."
        );
        window.print();
        return;
      }

      const canvas = await html2canvas(el, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
      });

      const link = document.createElement("a");
      link.download = `jadwal-eduflow-${Date.now()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      toast.success("Jadwal berhasil diunduh sebagai gambar PNG.");
    } catch {
      toast.error("Gagal mengekspor gambar. Gunakan Print sebagai alternatif.");
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Jadwal Kuliah - EduFlow AI",
          text: `Jadwal kuliah saya (${courses.length} mata kuliah)`,
          url: window.location.href,
        });
      } catch {
        // User cancelled sharing
      }
    } else {
      // Fallback: copy link
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link jadwal berhasil disalin ke clipboard.");
    }
  };

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Download className="h-4 w-4" />
          Ekspor & Bagikan
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="h-4 w-4" />
            Cetak / PDF
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportPNG}>
            <FileImage className="h-4 w-4" />
            Unduh PNG
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportJSON}>
            <FileText className="h-4 w-4" />
            Unduh JSON
          </Button>
          <Button variant="outline" size="sm" onClick={handleShare}>
            <Share2 className="h-4 w-4" />
            Bagikan
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
