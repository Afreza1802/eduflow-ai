"use client";

import * as React from "react";
import { Toaster } from "sonner";
import { useTheme } from "next-themes";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Loader2,
  XCircle,
} from "lucide-react";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";

function ThemedToaster() {
  const { resolvedTheme } = useTheme();

  return (
    <Toaster
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      position="bottom-right"
      offset={20}
      visibleToasts={1}
      duration={2800}
      closeButton
      icons={{
        success: (
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
          </span>
        ),
        error: (
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-rose-500/15 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400">
            <XCircle className="h-4 w-4" />
          </span>
        ),
        warning: (
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400">
            <AlertTriangle className="h-4 w-4" />
          </span>
        ),
        info: (
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-500/15 text-sky-600 dark:bg-sky-500/20 dark:text-sky-400">
            <Info className="h-4 w-4" />
          </span>
        ),
        loading: (
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
            <Loader2 className="h-4 w-4 animate-spin" />
          </span>
        ),
      }}
      toastOptions={{
        classNames: {
          toast:
            "group relative flex w-full items-center gap-3 rounded-2xl border border-border/80 bg-card/95 px-4 py-3.5 text-card-foreground shadow-[0_12px_36px_-8px_rgba(0,0,0,0.16)] backdrop-blur-xl dark:shadow-[0_14px_40px_-8px_rgba(0,0,0,0.65)] font-sans",
          title: "text-sm font-semibold leading-snug tracking-tight text-foreground",
          description: "text-xs leading-relaxed text-muted-foreground mt-0.5",
          icon: "!m-0 !h-7 !w-7 !shrink-0",
          closeButton:
            "!static !order-last !ml-auto !transform-none !h-6 !w-6 !shrink-0 !rounded-lg !border-0 !bg-transparent !text-muted-foreground hover:!bg-muted hover:!text-foreground transition-colors",
          actionButton:
            "!rounded-lg !bg-primary !px-3 !py-1.5 !text-xs !font-medium !text-primary-foreground hover:!opacity-90",
          cancelButton:
            "!rounded-lg !bg-muted !px-3 !py-1.5 !text-xs !font-medium !text-muted-foreground hover:!text-foreground",
          success: "!border-emerald-500/30 dark:!border-emerald-500/25",
          error: "!border-rose-500/30 dark:!border-rose-500/25",
          warning: "!border-amber-500/30 dark:!border-amber-500/25",
          info: "!border-sky-500/30 dark:!border-sky-500/25",
        },
      }}
    />
  );
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  React.useEffect(() => {
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  return (
    <ThemeProvider>
      <TooltipProvider delayDuration={200}>
        {children}
        <ThemedToaster />
      </TooltipProvider>
    </ThemeProvider>
  );
}
