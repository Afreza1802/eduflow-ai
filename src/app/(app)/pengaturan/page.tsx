"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { motion } from "framer-motion";
import {
  Bell,
  Bot,
  Check,
  Database,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  Sun,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { THEME_PRESET_LIST } from "@/lib/constants";
import type { ThemeMode } from "@/lib/types";
import {
  AI_PROVIDER_OPTIONS,
  clearUserAIConfig,
  loadUserAIConfig,
  saveUserAIConfig,
  type UserAIProvider,
} from "@/lib/user-storage";
import { useMounted } from "@/hooks/use-mounted";
import { useAppStore } from "@/stores/app-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";

const THEME_MODES: Array<{
  value: ThemeMode;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { value: "light", label: "Terang", icon: Sun },
  { value: "dark", label: "Gelap", icon: Moon },
  { value: "system", label: "Sistem", icon: Monitor },
];

const AI_STYLES = [
  {
    id: "ringkas",
    label: "Ringkas & Padat",
    description: "Poin-poin utama untuk review cepat",
  },
  {
    id: "mendalam",
    label: "Mendalam",
    description: "Penjelasan lengkap dengan contoh kasus",
  },
  {
    id: "bertahap",
    label: "Langkah demi Langkah",
    description: "Cocok untuk soal hitungan dan algoritma",
  },
] as const;

export default function PengaturanPage() {
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();

  const user = useAppStore((state) => state.user);
  const profile = useAppStore((state) => state.profile);
  const themePreset = useAppStore((state) => state.themePreset);
  const setMode = useAppStore((state) => state.setMode);
  const setThemePreset = useAppStore((state) => state.setThemePreset);
  const resetAppState = useAppStore((state) => state.resetAppState);

  const [fullName, setFullName] = React.useState(
    profile?.fullName || user?.fullName || ""
  );
  const [university, setUniversity] = React.useState(
    profile?.university || ""
  );
  const [major, setMajor] = React.useState(
    profile?.major || ""
  );

  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmNewPassword, setConfirmNewPassword] = React.useState("");
  const [isUpdatingPassword, setIsUpdatingPassword] = React.useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      toast.error("Semua kolom kata sandi wajib diisi.");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("Kata sandi baru minimal harus 8 karakter.");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      toast.error("Konfirmasi kata sandi baru tidak cocok.");
      return;
    }

    setIsUpdatingPassword(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.error || "Gagal memperbarui kata sandi.");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      toast.success("Kata sandi berhasil diperbarui.");
    } catch {
      toast.error("Terjadi kesalahan saat memperbarui kata sandi.");
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const [notifInApp, setNotifInApp] = React.useState(true);
  const [notifClass, setNotifClass] = React.useState(true);
  const [notifDeadline, setNotifDeadline] = React.useState(true);
  const [notifDigest, setNotifDigest] = React.useState(false);

  const [aiStyle, setAiStyle] =
    React.useState<(typeof AI_STYLES)[number]["id"]>("mendalam");
  const [aiCitations, setAiCitations] = React.useState(true);

  // BYOK AI Provider & API Key state (scoped to current user)
  const userId = user?.id ?? null;
  const [aiProvider, setAiProvider] = React.useState<UserAIProvider>("gemini");
  const [aiModel, setAiModel] = React.useState<string>("gemini-3.5-flash-lite");
  const [aiApiKey, setAiApiKey] = React.useState<string>("");
  const [showApiKey, setShowApiKey] = React.useState<boolean>(false);
  const [hasSavedApiKey, setHasSavedApiKey] = React.useState<boolean>(false);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      const saved = loadUserAIConfig(userId);
      if (saved) {
        setAiProvider(saved.provider);
        setAiModel(saved.model);
        setAiApiKey(saved.apiKey);
        setHasSavedApiKey(true);
      } else {
        setAiProvider("gemini");
        setAiModel("gemini-3.5-flash-lite");
        setAiApiKey("");
        setHasSavedApiKey(false);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [userId]);

  const selectedProviderMeta =
    AI_PROVIDER_OPTIONS.find((p) => p.id === aiProvider) ?? AI_PROVIDER_OPTIONS[0];

  const handleProviderSelect = (providerId: UserAIProvider) => {
    setAiProvider(providerId);
    const meta = AI_PROVIDER_OPTIONS.find((p) => p.id === providerId);
    if (meta) {
      setAiModel(meta.defaultModel);
    }
  };

  const handleSaveAIConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiApiKey.trim()) {
      toast.error("Masukkan API key Anda terlebih dahulu.");
      return;
    }
    saveUserAIConfig(userId, {
      provider: aiProvider,
      apiKey: aiApiKey.trim(),
      model: aiModel || selectedProviderMeta.defaultModel,
    });
    setHasSavedApiKey(true);
    toast.success(
      `API key ${selectedProviderMeta.name} berhasil disimpan untuk akun Anda.`
    );
  };

  const handleClearAIConfig = () => {
    clearUserAIConfig(userId);
    setAiApiKey("");
    setHasSavedApiKey(false);
    toast.info("API key AI telah dihapus dari akun Anda.");
  };

  const activeTheme = mounted ? theme ?? "system" : "system";

  const handleModeChange = (mode: ThemeMode) => {
    setTheme(mode);
    setMode(mode);
    toast.success(`Tema diubah ke mode ${mode === "light" ? "Terang" : mode === "dark" ? "Gelap" : "Sistem"}.`);
  };

  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Perubahan profil akun disimpan (pratinjau lokal).");
  };

  const handleExportData = () => {
    toast.info("Ekspor data akademik akan tersedia setelah sinkronisasi aktif.");
  };

  const handleResetData = () => {
    resetAppState();
    setTheme("system");
    toast.success("Preferensi lokal aplikasi berhasil diatur ulang.");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto max-w-4xl space-y-6"
    >
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
          Pengaturan
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Sesuaikan profil akun, tema tampilan, notifikasi, preferensi Asisten AI, dan data Anda.
        </p>
      </div>

      {/* Section 1: Akun */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-soft text-primary">
              <UserIcon className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <CardTitle>Akun</CardTitle>
              <CardDescription>
                Informasi dasar profil mahasiswa Anda
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveAccount} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Nama Lengkap"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nama Anda"
              />
              <Input
                label="Email"
                type="email"
                value={user?.email || "mahasiswa@eduflow.id"}
                disabled
                helperText="Email akun dikelola melalui sistem autentikasi"
              />
              <Input
                label="Universitas / Kampus"
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                placeholder="Nama universitas"
              />
              <Input
                label="Program Studi"
                value={major}
                onChange={(e) => setMajor(e.target.value)}
                placeholder="Jurusan / Prodi"
              />
            </div>
            <div className="flex justify-end">
              <Button type="submit" size="sm">
                Simpan Profil
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Section 1b: Keamanan Akun / Ubah Kata Sandi */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400">
              <KeyRound className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <CardTitle>Keamanan Akun</CardTitle>
              <CardDescription>
                Ubah kata sandi akun Anda secara berkala untuk menjaga keamanan
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Input
                label="Kata Sandi Saat Ini"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
              />
              <Input
                label="Kata Sandi Baru"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimal 8 karakter"
                autoComplete="new-password"
              />
              <Input
                label="Konfirmasi Kata Sandi Baru"
                type="password"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                placeholder="Ulangi kata sandi baru"
                autoComplete="new-password"
              />
            </div>
            <div className="flex justify-end">
              <Button type="submit" size="sm" loading={isUpdatingPassword}>
                Ubah Kata Sandi
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Section 2: Tema */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
              <Palette className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <CardTitle>Tema</CardTitle>
              <CardDescription>
                Pilih mode tampilan dan preset warna antarmuka
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Mode selector */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Mode Tampilan
            </p>
            <div className="grid grid-cols-3 gap-2.5">
              {THEME_MODES.map((item) => {
                const Icon = item.icon;
                const isSelected = activeTheme === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => handleModeChange(item.value)}
                    className={cn(
                      "flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition-all",
                      isSelected
                        ? "border-primary bg-primary-soft text-primary"
                        : "border-border bg-card text-foreground hover:bg-muted/50"
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <Separator />

          {/* Theme Presets */}
          <div className="space-y-2.5">
            <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Preset Tema Jadwal & Aplikasi
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {THEME_PRESET_LIST.map((preset) => {
                const isSelected = mounted && themePreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setThemePreset(preset.id);
                      if (preset.recommendedMode !== "system") {
                        setTheme(preset.recommendedMode);
                        setMode(preset.recommendedMode);
                      }
                      toast.success(`Preset tema "${preset.name}" diterapkan.`);
                    }}
                    className={cn(
                      "flex cursor-pointer flex-col gap-2 rounded-xl border p-3 text-left transition-all",
                      isSelected
                        ? "border-primary bg-primary-soft/50 ring-1 ring-primary/30"
                        : "border-border bg-card hover:border-input"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-foreground">
                        {preset.name}
                      </span>
                      {isSelected && (
                        <Check className="h-3.5 w-3.5 text-primary" />
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      {preset.previewColors.map((color, idx) => (
                        <span
                          key={`${preset.id}-${idx}`}
                          className="h-3.5 w-3.5 rounded-full border border-zinc-200 dark:border-zinc-700"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Section 3: Notifikasi */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
              <Bell className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <CardTitle>Notifikasi</CardTitle>
              <CardDescription>
                Atur cara Anda menerima pengingat kelas dan tugas
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                Notifikasi Dalam Aplikasi
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Tampilkan lencana dan pemberitahuan langsung di EduFlow
              </p>
            </div>
            <Switch
              checked={notifInApp}
              onCheckedChange={setNotifInApp}
              aria-label="Notifikasi dalam aplikasi"
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                Pengingat Kelas (15 Menit Sebelumnya)
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Kirim pengingat sebelum mata kuliah dimulai
              </p>
            </div>
            <Switch
              checked={notifClass}
              onCheckedChange={setNotifClass}
              aria-label="Pengingat kelas 15 menit sebelumnya"
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                Pengingat Tenggat Tugas & Ujian
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Peringatan bertahap H-3, H-1, dan H-0 sebelum tenggat
              </p>
            </div>
            <Switch
              checked={notifDeadline}
              onCheckedChange={setNotifDeadline}
              aria-label="Pengingat tenggat tugas dan ujian"
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                Ringkasan Jadwal Harian
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Kirim rangkuman jadwal hari ini setiap pukul 07:00 WIB
              </p>
            </div>
            <Switch
              checked={notifDigest}
              onCheckedChange={setNotifDigest}
              aria-label="Ringkasan jadwal harian"
            />
          </div>
        </CardContent>
      </Card>

      {/* Section 4: Provider & API Key AI (BYOK) */}
      <Card id="ai">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-ai-soft text-ai">
                <KeyRound className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <CardTitle>Provider & API Key AI</CardTitle>
                <CardDescription>
                  Pilih layanan AI pilihan Anda dan masukkan API key pribadi untuk mengaktifkan Asisten AI & ekstraksi jadwal.
                </CardDescription>
              </div>
            </div>
            <Badge variant={hasSavedApiKey ? "success" : "warning"}>
              {hasSavedApiKey ? "Terkonfigurasi" : "Belum Diatur"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveAIConfig} className="space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-medium text-foreground">
                Pilih Provider AI
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {AI_PROVIDER_OPTIONS.map((prov) => {
                  const isSelected = aiProvider === prov.id;
                  return (
                    <button
                      key={prov.id}
                      type="button"
                      onClick={() => handleProviderSelect(prov.id)}
                      className={cn(
                        "flex cursor-pointer flex-col gap-1 rounded-xl border p-3 text-left transition-all",
                        isSelected
                          ? "border-ai bg-ai-soft/50 ring-1 ring-ai/30"
                          : "border-border bg-card hover:bg-muted/50"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-foreground">
                          {prov.name}
                        </span>
                        {isSelected && <Check className="h-3.5 w-3.5 text-ai" />}
                      </div>
                      <span className="text-[11px] leading-snug text-muted-foreground">
                        {prov.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="ai-model-select"
                  className="text-xs font-medium text-foreground"
                >
                  Model ({selectedProviderMeta.name})
                </label>
                <select
                  id="ai-model-select"
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  value={aiModel}
                  onChange={(e) => setAiModel(e.target.value)}
                >
                  {selectedProviderMeta.models.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="ai-api-key-input"
                  className="text-xs font-medium text-foreground"
                >
                  API Key Pribadi
                </label>
                <div className="relative flex items-center">
                  <Input
                    id="ai-api-key-input"
                    type={showApiKey ? "text" : "password"}
                    value={aiApiKey}
                    onChange={(e) => setAiApiKey(e.target.value)}
                    placeholder={selectedProviderMeta.placeholder}
                    className="pr-9 font-mono text-xs"
                    autoComplete="off"
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKey((v) => !v)}
                    className="absolute right-2.5 text-muted-foreground hover:text-foreground"
                    aria-label={showApiKey ? "Sembunyikan API key" : "Tampilkan API key"}
                  >
                    {showApiKey ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-[11px] text-muted-foreground">
                API key disimpan terisolasi per akun di browser Anda dan hanya dikirim saat memanggil layanan AI pilihan Anda.
              </p>
              <div className="flex items-center gap-2">
                {hasSavedApiKey && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleClearAIConfig}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Hapus Key
                  </Button>
                )}
                <Button type="submit" variant="ai" size="sm">
                  Simpan API Key
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Section 5: Preferensi AI */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
              <Bot className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <CardTitle>Preferensi AI</CardTitle>
              <CardDescription>
                Atur gaya jawaban dan referensi materi dari Asisten AI
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Gaya Penjelasan Asisten AI
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {AI_STYLES.map((style) => {
                const isSelected = aiStyle === style.id;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => setAiStyle(style.id)}
                    className={cn(
                      "flex cursor-pointer flex-col gap-1 rounded-xl border p-3 text-left transition-all",
                      isSelected
                        ? "border-ai bg-ai-soft/50"
                        : "border-border bg-card hover:bg-muted/50"
                    )}
                  >
                    <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      {style.label}
                    </span>
                    <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      {style.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <Separator />

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                Sertakan Sitasi Dokumen Materi
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Tampilkan rujukan halaman dan berkas saat menjawab pertanyaan
              </p>
            </div>
            <Switch
              checked={aiCitations}
              onCheckedChange={setAiCitations}
              aria-label="Sertakan sitasi dokumen materi"
            />
          </div>
        </CardContent>
      </Card>

      {/* Section 5: Data */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              <Database className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <CardTitle>Data</CardTitle>
              <CardDescription>
                Kelola cadangan data akademik dan preferensi penyimpanan lokal
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Unduh salinan jadwal dan catatan belajar Anda atau atur ulang preferensi lokal aplikasi.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleExportData}
            >
              <Download className="h-4 w-4" />
              <span>Ekspor Data</span>
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={handleResetData}
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset Preferensi</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
