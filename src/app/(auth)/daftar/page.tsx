"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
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

interface PasswordStrength {
  score: number; // 0 - 4
  label: string;
  barColor: string;
  textColor: string;
  checks: {
    minLength: boolean;
    hasLowercase: boolean;
    hasUppercase: boolean;
    hasNumber: boolean;
    hasSymbol: boolean;
  };
}

function evaluatePasswordStrength(password: string): PasswordStrength {
  const checks = {
    minLength: password.length >= 8,
    hasLowercase: /[a-z]/.test(password),
    hasUppercase: /[A-Z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSymbol: /[^A-Za-z0-9]/.test(password),
  };

  if (!password) {
    return {
      score: 0,
      label: "Belum diisi",
      barColor: "bg-zinc-200 dark:bg-zinc-800",
      textColor: "text-zinc-400",
      checks,
    };
  }

  let points = 0;
  if (checks.minLength) points += 1;
  if (checks.hasLowercase && checks.hasUppercase) points += 1;
  if (checks.hasNumber) points += 1;
  if (checks.hasSymbol) points += 1;
  if (password.length >= 12) points += 1;

  const score = Math.min(4, Math.max(1, points));

  switch (score) {
    case 1:
      return {
        score,
        label: "Lemah",
        barColor: "bg-red-500",
        textColor: "text-red-600 dark:text-red-400",
        checks,
      };
    case 2:
      return {
        score,
        label: "Cukup",
        barColor: "bg-amber-500",
        textColor: "text-amber-600 dark:text-amber-400",
        checks,
      };
    case 3:
      return {
        score,
        label: "Kuat",
        barColor: "bg-emerald-500",
        textColor: "text-emerald-600 dark:text-emerald-400",
        checks,
      };
    default:
      return {
        score: 4,
        label: "Sangat Kuat",
        barColor: "bg-primary",
        textColor: "text-primary",
        checks,
      };
  }
}

function mapRegisterError(message: string): string {
  const lower = message.toLowerCase();
  if (
    lower.includes("user already registered") ||
    lower.includes("already been registered")
  ) {
    return "Email ini sudah terdaftar. Silakan masuk atau gunakan email lain.";
  }
  if (lower.includes("password should be at least")) {
    return "Kata sandi minimal harus terdiri dari 6 karakter.";
  }
  if (lower.includes("unable to validate email address")) {
    return "Format alamat email tidak valid.";
  }
  if (lower.includes("rate limit")) {
    return "Terlalu banyak permintaan pendaftaran. Coba beberapa saat lagi.";
  }
  return message || "Terjadi kesalahan saat mendaftar. Silakan coba lagi.";
}

export default function DaftarPage() {
  const router = useRouter();
  const setUser = useAppStore((state) => state.setUser);

  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isSuccessConfirmation, setIsSuccessConfirmation] = React.useState(false);
  const [errors, setErrors] = React.useState<{
    fullName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});

  const strength = React.useMemo(
    () => evaluatePasswordStrength(password),
    [password]
  );

  const validate = (): boolean => {
    const nextErrors: typeof errors = {};

    if (!fullName.trim()) {
      nextErrors.fullName = "Nama lengkap wajib diisi.";
    } else if (fullName.trim().length < 2) {
      nextErrors.fullName = "Nama lengkap minimal 2 karakter.";
    }

    if (!email.trim()) {
      nextErrors.email = "Email wajib diisi.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Format email tidak valid.";
    }

    if (!password) {
      nextErrors.password = "Kata sandi wajib diisi.";
    } else if (password.length < 8) {
      nextErrors.password = "Kata sandi minimal 8 karakter.";
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = "Konfirmasi kata sandi wajib diisi.";
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = "Konfirmasi kata sandi tidak cocok.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        const message = mapRegisterError(data.error || "Pendaftaran gagal.");
        toast.error("Pendaftaran gagal", { description: message });
        return;
      }

      if (!data.needsConfirmation && data.user) {
        setUser(data.user);
        toast.success("Akun berhasil dibuat!", {
          description: "Selamat datang di EduFlow AI (Pengguna Biasa).",
        });
        router.push("/dashboard");
        router.refresh();
        return;
      }

      setIsSuccessConfirmation(true);
      toast.success("Pendaftaran berhasil!", {
        description: "Silakan periksa email Anda untuk verifikasi akun.",
      });
    } catch (err) {
      const msg =
        err instanceof Error
          ? mapRegisterError(err.message)
          : "Terjadi kesalahan yang tidak terduga.";
      toast.error("Pendaftaran gagal", { description: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccessConfirmation) {
    return (
      <Card className="border-border bg-card shadow-sm">
        <CardHeader className="space-y-3 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-secondary-soft text-secondary">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <CardTitle className="text-lg font-semibold">
            Verifikasi Email Anda
          </CardTitle>
          <CardDescription className="text-xs leading-relaxed">
            Kami telah mengirimkan tautan aktivasi ke{" "}
            <span className="font-semibold text-foreground">
              {email.trim()}
            </span>
            . Silakan buka kotak masuk Anda untuk mengaktifkan akun.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button
            asChild
            variant="primary"
            size="lg"
            className="w-full"
          >
            <Link href="/masuk">Lanjut ke Halaman Masuk</Link>
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="w-full"
            onClick={() => setIsSuccessConfirmation(false)}
          >
            Gunakan email lain
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border bg-card shadow-sm">
      <CardHeader className="space-y-1.5 pb-4 text-center">
        <CardTitle className="text-lg font-semibold tracking-tight">
          Buat Akun Baru
        </CardTitle>
        <CardDescription>
          Mulai atur jadwal kuliah dan belajar lebih cerdas bersama EduFlow AI.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="relative">
            <Input
              id="fullName"
              name="fullName"
              type="text"
              label="Nama Lengkap"
              placeholder="Contoh: Budi Santoso"
              autoComplete="name"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (errors.fullName) {
                  setErrors((prev) => ({ ...prev, fullName: undefined }));
                }
              }}
              error={errors.fullName}
              disabled={isSubmitting}
              className="pl-9"
            />
            <User
              className="pointer-events-none absolute left-3 top-[31px] h-4 w-4 text-zinc-400"
              aria-hidden="true"
            />
          </div>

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
                if (errors.email) {
                  setErrors((prev) => ({ ...prev, email: undefined }));
                }
              }}
              error={errors.email}
              disabled={isSubmitting}
              className="pl-9"
            />
            <Mail
              className="pointer-events-none absolute left-3 top-[31px] h-4 w-4 text-zinc-400"
              aria-hidden="true"
            />
          </div>

          <div className="space-y-2">
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                label="Kata Sandi"
                placeholder="Minimal 8 karakter"
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) {
                    setErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                error={errors.password}
                disabled={isSubmitting}
                className="pl-9 pr-10"
              />
              <Lock
                className="pointer-events-none absolute left-3 top-[31px] h-4 w-4 text-zinc-400"
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
                }
                className="absolute right-2.5 top-[29px] rounded-md p-0.5 text-zinc-400 transition-colors hover:text-zinc-700 dark:hover:text-zinc-200"
                tabIndex={-1}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>

            {/* Indikator Kekuatan Kata Sandi */}
            {password.length > 0 && (
              <div className="space-y-2 rounded-lg border border-zinc-200/70 bg-zinc-50/70 p-2.5 dark:border-zinc-800/70 dark:bg-zinc-900/40">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-500 dark:text-zinc-400">
                    Kekuatan kata sandi:
                  </span>
                  <span className={cn("font-semibold", strength.textColor)}>
                    {strength.label}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((level) => (
                    <div
                      key={level}
                      className={cn(
                        "h-1.5 rounded-full transition-colors duration-200",
                        strength.score >= level
                          ? strength.barColor
                          : "bg-zinc-200 dark:bg-zinc-800"
                      )}
                    />
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-x-2 gap-y-1 pt-0.5 text-[11px]">
                  {[
                    {
                      ok: strength.checks.minLength,
                      text: "Minimal 8 karakter",
                    },
                    {
                      ok:
                        strength.checks.hasUppercase &&
                        strength.checks.hasLowercase,
                      text: "Huruf besar & kecil",
                    },
                    {
                      ok: strength.checks.hasNumber,
                      text: "Mengandung angka",
                    },
                    {
                      ok: strength.checks.hasSymbol,
                      text: "Mengandung simbol",
                    },
                  ].map((item) => (
                    <span
                      key={item.text}
                      className={cn(
                        "inline-flex items-center gap-1 transition-colors",
                        item.ok
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-zinc-400 dark:text-zinc-500"
                      )}
                    >
                      <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                      {item.text}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              label="Konfirmasi Kata Sandi"
              placeholder="Ulangi kata sandi Anda"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (errors.confirmPassword) {
                  setErrors((prev) => ({
                    ...prev,
                    confirmPassword: undefined,
                  }));
                }
              }}
              error={errors.confirmPassword}
              disabled={isSubmitting}
              className="pl-9 pr-10"
            />
            <Lock
              className="pointer-events-none absolute left-3 top-[31px] h-4 w-4 text-zinc-400"
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={
                showConfirmPassword
                  ? "Sembunyikan konfirmasi kata sandi"
                  : "Tampilkan konfirmasi kata sandi"
              }
              className="absolute right-2.5 top-[29px] rounded-md p-0.5 text-zinc-400 transition-colors hover:text-zinc-700 dark:hover:text-zinc-200"
              tabIndex={-1}
            >
              {showConfirmPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={isSubmitting}
            className="w-full"
          >
            {!isSubmitting && (
              <UserPlus className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{isSubmitting ? "Mendaftarkan..." : "Daftar"}</span>
          </Button>
        </form>
      </CardContent>

      <div className="px-5">
        <Separator />
      </div>

      <CardFooter className="justify-center border-t-0 py-4">
        <p className="text-center text-xs text-muted-foreground">
          Sudah punya akun?{" "}
          <Link
            href="/masuk"
            className="font-semibold text-primary transition-colors hover:underline"
          >
            Masuk
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
