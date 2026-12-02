"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  ShieldAlert,
  Users,
  UserCheck,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";

import { useAppStore } from "@/stores/app-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { UserRole } from "@/lib/types";

interface AdminUserRow {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  createdAt: string;
}

export default function AdminPage() {
  const router = useRouter();
  const user = useAppStore((state) => state.user);
  const [users, setUsers] = React.useState<AdminUserRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [forbidden, setForbidden] = React.useState(false);

  const fetchUsers = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/users");
      if (res.status === 403) {
        setForbidden(true);
        setLoading(false);
        return;
      }
      const data = await res.json();
      if (data.success) {
        setUsers(data.users);
        setForbidden(false);
      }
    } catch {
      toast.error("Gagal memuat daftar pengguna.");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      void fetchUsers();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchUsers]);

  const handleToggleRole = async (target: AdminUserRow) => {
    const nextRole: UserRole = target.role === "admin" ? "user" : "admin";
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: target.email, role: nextRole }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.error || "Gagal mengubah role pengguna.");
        return;
      }
      setUsers((prev) =>
        prev.map((u) => (u.email === target.email ? { ...u, role: nextRole } : u))
      );
      toast.success(`Role ${target.email} diubah menjadi ${nextRole.toUpperCase()}.`);
    } catch {
      toast.error("Terjadi kesalahan saat memperbarui role.");
    }
  };

  if (!loading && (forbidden || user?.role !== "admin")) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Card className="max-w-md text-center">
          <CardHeader>
            <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-destructive-soft text-destructive">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <CardTitle>Akses Ditolak</CardTitle>
            <CardDescription>
              Halaman ini hanya dapat diakses oleh akun dengan peran <strong>Admin</strong>.
              Silakan masuk menggunakan akun Admin Anda.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center gap-2">
            <Button variant="outline" onClick={() => router.push("/dashboard")}>
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Dashboard
            </Button>
            <Button variant="primary" onClick={() => router.push("/masuk")}>
              Masuk sebagai Admin
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const adminCount = users.filter((u) => u.role === "admin").length;
  const userCount = users.filter((u) => u.role === "user").length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-h1 text-foreground">Panel Admin</h2>
            <Badge variant="primary">Admin</Badge>
          </div>
          <p className="text-xs text-muted-foreground sm:text-sm">
            Kelola akun pengguna, hak akses, dan pantau status sistem EduFlow.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchUsers} disabled={loading}>
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Muat Ulang
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="rounded-lg bg-primary-soft p-2.5 text-primary">
              <Users className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Akun Terdaftar</p>
              <p className="text-xl font-semibold text-foreground">{users.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="rounded-lg bg-warning-soft p-2.5 text-warning">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Administrator</p>
              <p className="text-xl font-semibold text-foreground">{adminCount}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="rounded-lg bg-secondary-soft p-2.5 text-secondary">
              <UserCheck className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Pengguna Biasa</p>
              <p className="text-xl font-semibold text-foreground">{userCount}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* User table */}
      <Card>
        <CardHeader>
          <CardTitle>Daftar Pengguna & Hak Akses</CardTitle>
          <CardDescription>
            Semua pengguna baru yang mendaftar melalui halaman Daftar otomatis menjadi pengguna biasa (user).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {users.map((u) => (
            <div
              key={u.id}
              className="flex flex-col gap-3 rounded-lg border border-border p-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-foreground">
                    {u.fullName}
                  </span>
                  <Badge variant={u.role === "admin" ? "primary" : "secondary"}>
                    {u.role === "admin" ? "Admin" : "Pengguna Biasa"}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">{u.email}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                disabled={u.email === user?.email}
                onClick={() => handleToggleRole(u)}
              >
                {u.role === "admin" ? "Jadikan Pengguna Biasa" : "Jadikan Admin"}
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </motion.div>
  );
}
