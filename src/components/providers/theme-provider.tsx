"use client";

import * as React from "react";
import {
  ThemeProvider as NextThemesProvider,
  useTheme,
  type ThemeProviderProps,
} from "next-themes";
import { THEME_PRESETS } from "@/lib/constants";
import type { ThemePresetId } from "@/lib/types";
import { useAppStore } from "@/stores/app-store";

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return hex;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function darkenHex(hex: string, amount = 0.15): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return hex;
  const r = Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * (1 - amount)));
  const g = Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * (1 - amount)));
  const b = Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * (1 - amount)));
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

interface PresetSurfaceTokens {
  light: {
    background: string;
    card: string;
    muted: string;
    border: string;
    foreground: string;
  };
  dark: {
    background: string;
    card: string;
    muted: string;
    border: string;
    foreground: string;
  };
}

const PRESET_SURFACES: Record<ThemePresetId, PresetSurfaceTokens> = {
  minimalist: {
    light: {
      background: "#ffffff",
      card: "#ffffff",
      muted: "#f8fafc",
      border: "#e2e8f0",
      foreground: "#0f172a",
    },
    dark: {
      background: "#090d16",
      card: "#111827",
      muted: "#1e293b",
      border: "#1f2937",
      foreground: "#f1f5f9",
    },
  },
  professional: {
    light: {
      background: "#f1f5f9",
      card: "#ffffff",
      muted: "#e2e8f0",
      border: "#cbd5e1",
      foreground: "#0f172a",
    },
    dark: {
      background: "#0b1120",
      card: "#131c31",
      muted: "#1e293b",
      border: "#25334d",
      foreground: "#f1f5f9",
    },
  },
  pastel: {
    light: {
      background: "#f7f3ff",
      card: "#ffffff",
      muted: "#efe6ff",
      border: "#e2d4fc",
      foreground: "#2e1065",
    },
    dark: {
      background: "#161024",
      card: "#201736",
      muted: "#2b1f47",
      border: "#3b2c5e",
      foreground: "#f5f3ff",
    },
  },
  "dark-academia": {
    light: {
      background: "#f5f0e6",
      card: "#fcfaf5",
      muted: "#ebe3d5",
      border: "#d6cbb8",
      foreground: "#1c1917",
    },
    dark: {
      background: "#161311",
      card: "#1f1b18",
      muted: "#292420",
      border: "#3a332d",
      foreground: "#f5f5f4",
    },
  },
  colorful: {
    light: {
      background: "#eef2ff",
      card: "#ffffff",
      muted: "#e0e7ff",
      border: "#c7d2fe",
      foreground: "#1e1b4b",
    },
    dark: {
      background: "#111328",
      card: "#1a1d3b",
      muted: "#252952",
      border: "#31376b",
      foreground: "#eef2ff",
    },
  },
  monochrome: {
    light: {
      background: "#f4f4f5",
      card: "#ffffff",
      muted: "#e4e4e7",
      border: "#d4d4d8",
      foreground: "#18181b",
    },
    dark: {
      background: "#09090b",
      card: "#18181b",
      muted: "#27272a",
      border: "#3f3f46",
      foreground: "#fafafa",
    },
  },
  "modern-university": {
    light: {
      background: "#fafafb",
      card: "#ffffff",
      muted: "#f1f5f9",
      border: "#e2e8f0",
      foreground: "#0f172a",
    },
    dark: {
      background: "#0b0f17",
      card: "#111827",
      muted: "#1a2234",
      border: "#1f2937",
      foreground: "#f1f5f9",
    },
  },
};

function ThemePresetSync() {
  const themePreset = useAppStore((state) => state.themePreset);
  const { resolvedTheme } = useTheme();

  React.useEffect(() => {
    const preset = THEME_PRESETS[themePreset] ?? THEME_PRESETS["modern-university"];
    const surfaces = PRESET_SURFACES[preset.id] ?? PRESET_SURFACES["modern-university"];
    const isDark = resolvedTheme === "dark";
    const palette = isDark ? surfaces.dark : surfaces.light;
    const root = document.documentElement;

    root.setAttribute("data-theme-preset", preset.id);

    // Primary & Ring
    const primary =
      preset.id === "monochrome" && isDark ? "#fafafa" : preset.primaryColor;
    const primaryForeground =
      preset.id === "monochrome" && isDark ? "#18181b" : "#ffffff";

    root.style.setProperty("--primary", primary);
    root.style.setProperty("--primary-hover", darkenHex(primary, 0.14));
    root.style.setProperty("--primary-foreground", primaryForeground);
    root.style.setProperty(
      "--primary-soft",
      hexToRgba(preset.primaryColor, isDark ? 0.2 : 0.12)
    );
    root.style.setProperty("--ring", primary);

    // Secondary
    root.style.setProperty("--secondary", preset.secondaryColor);
    root.style.setProperty("--secondary-hover", darkenHex(preset.secondaryColor, 0.14));
    root.style.setProperty(
      "--secondary-soft",
      hexToRgba(preset.secondaryColor, isDark ? 0.2 : 0.12)
    );

    // Surfaces, Cards, Borders & Foreground
    root.style.setProperty("--background", palette.background);
    root.style.setProperty("--surface", palette.card);
    root.style.setProperty("--surface-elevated", palette.card);
    root.style.setProperty("--card", palette.card);
    root.style.setProperty("--card-foreground", palette.foreground);
    root.style.setProperty("--popover", palette.card);
    root.style.setProperty("--popover-foreground", palette.foreground);
    root.style.setProperty("--foreground", palette.foreground);
    root.style.setProperty("--muted", palette.muted);
    root.style.setProperty("--accent", palette.muted);
    root.style.setProperty("--accent-foreground", palette.foreground);
    root.style.setProperty("--border", palette.border);
    root.style.setProperty("--glass-border", palette.border);
  }, [themePreset, resolvedTheme]);

  return null;
}

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange={false}
      {...props}
    >
      <ThemePresetSync />
      {children}
    </NextThemesProvider>
  );
}
