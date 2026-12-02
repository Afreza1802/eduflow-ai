"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Eye, EyeOff, Lock, LogIn, Mail } from "lucide-react";
import { toast } from "sonner";

import { useAppStore } from "@/stores/app-store";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

function mapLoginError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "Email atau kata sandi yang Anda masukkan salah.";
  }
  if (lower.includes("email not confirmed")) {
    return "Email Anda belum dikonfirmasi. Silakan cek kotak masuk atau folder spam.";
  }
  if (lower.includes("too many requests")) {
    return "Terlalu banyak percobaan masuk. Silakan tunggu beberapa saat lagi.";
  }
  if (lower.includes("network") || lower.includes("fetch")) {
    return "Gagal terhubung ke server. Periksa koneksi internet Anda.";
  }
  return message || "Terjadi kesalahan saat masuk. Silakan coba lagi.";
}

export default function MasukPage() {
  const router = useRouter();
  const setUser = useAppStore((state) => state.setUser);
  const setLoading = useAppStore((state) => state.setLoading);

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [errors, setErrors] = React.useState<{
    email?: string;
    password?: string;
  }>({});

  const validate = (): boolean => {
    const nextErrors: { email?: string; password?: string } = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      nextErrors.email = "Email wajib diisi.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Format email tidak valid.";
    }

    if (!password) {
      nextErrors.password = "Kata sandi wajib diisi.";
    } else if (password.length < 6) {
      nextErrors.password = "Kata sandi minimal 6 karakter.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        const message = mapLoginError(data.error || "Email atau kata sandi salah.");
        toast.error("Gagal masuk", { description: message });
        return;
      }

      if (data.user) {
        setUser(data.user);
        setLoading(false);
      }

      toast.success("Berhasil masuk!", {
        description:
          data.user?.role === "admin"
            ? "Selamat datang, Administrator EduFlow."
            : "Selamat datang kembali di EduFlow.",
      });

      const params = new URLSearchParams(window.location.search);
      const redirectTo = params.get("redirectTo");
      const defaultTarget = data.user?.role === "admin" ? "/admin" : "/dashboard";
      const safeTarget =
        redirectTo && redirectTo.startsWith("/") && !redirectTo.startsWith("//")
          ? redirectTo
          : defaultTarget;

      router.push(safeTarget);
      router.refresh();
    } catch (err) {
      const msg =
        err instanceof Error
          ? mapLoginError(err.message)
          : "Terjadi kesalahan yang tidak terduga.";
      toast.error("Gagal masuk", { description: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  const [btnGlow, setBtnGlow] = React.useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
    >
      <Card className="border-sky-400/20 bg-slate-900/65 text-slate-100 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.75)] ring-1 ring-white/10 backdrop-blur-xl transition-colors duration-300 hover:border-sky-400/35">
        <CardHeader className="space-y-1.5 pb-4 text-center">
          <CardTitle className="text-lg font-semibold tracking-tight text-slate-50">
            Masuk ke Akun Anda
          </CardTitle>
          <CardDescription className="text-slate-400">
            Lanjutkan jadwal kuliah, pengingat, dan sesi belajar bersama Asisten AI.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="relative">
              <Input
                id="email"
                name="email"
                type="email"
                label="Email"
                placeholder="nama@universitas.ac.id"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                error={errors.email}
                disabled={isSubmitting}
                className="border-slate-700/70 bg-slate-950/55 pl-9 text-slate-100 placeholder:text-slate-500 transition-all focus-visible:border-sky-400/80 focus-visible:ring-sky-400/20"
              />
              <Mail
                className="pointer-events-none absolute left-3 top-[31px] h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="text-xs font-medium tracking-tight text-slate-200"
                >
                  Kata Sandi
                </label>
                <Link
                  href="/lupa-password"
                  className="text-xs font-medium text-sky-400 transition-colors hover:text-sky-300 hover:underline"
                >
                  Lupa kata sandi?
                </Link>
              </div>

              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Masukkan kata sandi"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) {
                      setErrors((prev) => ({ ...prev, password: undefined }));
                    }
                  }}
                  error={errors.password}
                  disabled={isSubmitting}
                  className="border-slate-700/70 bg-slate-950/55 pl-9 pr-10 text-slate-100 placeholder:text-slate-500 transition-all focus-visible:border-sky-400/80 focus-visible:ring-sky-400/20"
                />
                <Lock
                  className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400"
                  aria-hidden="true"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
                  }
                  className="absolute right-2.5 top-2 rounded-md p-0.5 text-slate-400 transition-colors hover:text-slate-200 cursor-pointer"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={isSubmitting}
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                setBtnGlow({
                  x: ((e.clientX - rect.left) / rect.width) * 100,
                  y: ((e.clientY - rect.top) / rect.height) * 100,
                  active: true,
                });
              }}
              onMouseLeave={() => setBtnGlow((prev) => ({ ...prev, active: false }))}
              style={
                btnGlow.active
                  ? {
                      backgroundImage: `radial-gradient(circle at ${btnGlow.x}% ${btnGlow.y}%, rgba(56, 189, 248, 0.35), transparent 65%)`,
                    }
                  : undefined
              }
              className="relative w-full overflow-hidden bg-blue-600 text-white shadow-[0_0_24px_rgba(37,99,235,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-500 hover:shadow-[0_0_32px_rgba(56,189,248,0.45)]"
            >
              {!isSubmitting && <LogIn className="h-4 w-4" aria-hidden="true" />}
              <span>{isSubmitting ? "Memproses..." : "Masuk"}</span>
            </Button>
          </form>
        </CardContent>

        <div className="px-5">
          <Separator className="bg-slate-800/80" />
        </div>

        <CardFooter className="justify-center border-t-0 py-4">
          <p className="text-center text-xs text-slate-400">
            Belum punya akun?{" "}
            <Link
              href="/daftar"
              className="font-semibold text-sky-400 transition-colors hover:text-sky-300 hover:underline"
            >
              Daftar
            </Link>
          </p>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
