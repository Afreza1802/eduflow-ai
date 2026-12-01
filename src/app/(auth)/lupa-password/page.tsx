"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, KeyRound, Mail, Send } from "lucide-react";
import { toast } from "sonner";

import { createClient } from "@/lib/supabase/client";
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

export default function LupaPasswordPage() {
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState<string | undefined>();
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isSent, setIsSent] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setError("Email wajib diisi.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Format email tidak valid.");
      return;
    }

    setError(undefined);
    setIsSubmitting(true);

    try {
      const supabase = createClient();
      const appUrl =
        process.env.NEXT_PUBLIC_APP_URL ||
        (typeof window !== "undefined" ? window.location.origin : "");

      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        trimmedEmail,
        {
          redirectTo: appUrl ? `${appUrl}/pengaturan` : undefined,
        }
      );

      if (resetError) {
        toast.error("Gagal mengirim link reset", {
          description:
            resetError.message ||
            "Pastikan email terdaftar dan coba beberapa saat lagi.",
        });
        return;
      }

      setIsSent(true);
      toast.success("Link reset terkirim!", {
        description: "Silakan periksa kotak masuk email Anda.",
      });
    } catch (err) {
      toast.error("Terjadi kesalahan", {
        description:
          err instanceof Error
            ? err.message
            : "Gagal mengirim permintaan reset kata sandi.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="border-border bg-card shadow-sm">
      <CardHeader className="space-y-2 pb-4 text-center">
        <div
          className={
            isSent
              ? "mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-secondary-soft text-secondary"
              : "mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary"
          }
        >
          {isSent ? (
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          ) : (
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          )}
        </div>
        <CardTitle className="text-lg font-semibold tracking-tight">
          {isSent ? "Tautan Reset Terkirim" : "Lupa Kata Sandi?"}
        </CardTitle>
        <CardDescription className="leading-relaxed">
          {isSent
            ? `Kami telah mengirimkan tautan pemulihan kata sandi ke ${email.trim()}. Periksa kotak masuk atau folder spam Anda.`
            : "Masukkan email akun Anda dan kami akan mengirimkan tautan untuk mengatur ulang kata sandi."}
        </CardDescription>
      </CardHeader>

      <CardContent>
        {isSent ? (
          <div className="space-y-3">
            <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-3.5 text-xs leading-relaxed text-emerald-800 dark:border-emerald-500/25 dark:bg-emerald-950/30 dark:text-emerald-200">
              Tautan reset berlaku terbatas. Jika belum menerima email dalam
              beberapa menit, Anda dapat mengirim ulang permintaan.
            </div>
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="w-full"
              onClick={() => setIsSent(false)}
            >
              Kirim Ulang ke Email Lain
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="relative">
              <Input
                id="email"
                name="email"
                type="email"
                label="Email Terdaftar"
                placeholder="nama@universitas.ac.id"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(undefined);
                }}
                error={error}
                disabled={isSubmitting}
                className="pl-9"
              />
              <Mail
                className="pointer-events-none absolute left-3 top-[31px] h-4 w-4 text-zinc-400"
                aria-hidden="true"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={isSubmitting}
              className="w-full"
            >
              {!isSubmitting && <Send className="h-4 w-4" aria-hidden="true" />}
              <span>
                {isSubmitting ? "Mengirim..." : "Kirim Link Reset"}
              </span>
            </Button>
          </form>
        )}
      </CardContent>

      <div className="px-5">
        <Separator />
      </div>

      <CardFooter className="justify-center border-t-0 py-4">
        <Link
          href="/masuk"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Kembali ke halaman Masuk</span>
        </Link>
      </CardFooter>
    </Card>
  );
}
