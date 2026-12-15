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
  UserPlus,
  KeyRound,
  Trash2,
  Search,
} from "lucide-react";
import { toast } from "sonner";

import { useAppStore } from "@/stores/app-store";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

  const [searchQuery, setSearchQuery] = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState<"all" | UserRole>("all");

  // Create user modal
  const [createOpen, setCreateOpen] = React.useState(false);
  const [newFullName, setNewFullName] = React.useState("");
  const [newEmail, setNewEmail] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [newRole, setNewRole] = React.useState<UserRole>("user");
  const [isCreating, setIsCreating] = React.useState(false);

  // Reset password modal
  const [resetTarget, setResetTarget] = React.useState<AdminUserRow | null>(null);
  const [resetPasswordValue, setResetPasswordValue] = React.useState("");
  const [isResetting, setIsResetting] = React.useState(false);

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

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFullName.trim() || !newEmail.trim() || !newPassword) {
      toast.error("Nama lengkap, email, dan kata sandi wajib diisi.");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("Kata sandi minimal 8 karakter.");
      return;
    }

    setIsCreating(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: newFullName.trim(),
          email: newEmail.trim(),
          password: newPassword,
          role: newRole,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.error || "Gagal membuat akun.");
        return;
      }
      setUsers((prev) => [...prev, data.user]);
      setCreateOpen(false);
      setNewFullName("");
      setNewEmail("");
      setNewPassword("");
      setNewRole("user");
      toast.success(`Akun ${data.user.email} berhasil dibuat.`);
    } catch {
      toast.error("Terjadi kesalahan saat membuat akun.");
    } finally {
      setIsCreating(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    if (resetPasswordValue.length < 8) {
      toast.error("Kata sandi baru minimal 8 karakter.");
      return;
    }

    setIsResetting(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: resetTarget.email,
          newPassword: resetPasswordValue,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.error || "Gagal mereset kata sandi.");
        return;
      }
      toast.success(`Kata sandi ${resetTarget.email} berhasil direset.`);
      setResetTarget(null);
      setResetPasswordValue("");
    } catch {
      toast.error("Terjadi kesalahan saat mereset kata sandi.");
    } finally {
      setIsResetting(false);
    }
  };

  const handleDeleteUser = async (target: AdminUserRow) => {
    try {
      const res = await fetch("/api/admin/users", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: target.email }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.error || "Gagal menghapus akun.");
        return;
      }
      setUsers((prev) => prev.filter((u) => u.email !== target.email));
      toast.success(`Akun ${target.email} telah dihapus.`);
    } catch {
      toast.error("Terjadi kesalahan saat menghapus akun.");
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
  const filteredUsers = users.filter((u) => {
    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      u.fullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q);
    return matchesRole && matchesQuery;
  });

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
            Kelola akun pengguna, hak akses, reset kata sandi, dan pantau status sistem EduFlow.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
            <UserPlus className="h-3.5 w-3.5" />
            Tambah Akun
          </Button>
          <Button variant="outline" size="sm" onClick={fetchUsers} disabled={loading}>
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Muat Ulang
          </Button>
        </div>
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
        <CardHeader className="space-y-4">
          <div>
            <CardTitle>Daftar Pengguna & Hak Akses</CardTitle>
            <CardDescription>
              Semua pengguna baru yang mendaftar melalui halaman Daftar otomatis menjadi pengguna biasa (user).
            </CardDescription>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama atau email..."
                className="pl-9"
              />
              <Search
                className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground"
                aria-hidden="true"
              />
            </div>

            <div className="flex items-center gap-1.5">
              {(["all", "admin", "user"] as const).map((roleOption) => (
                <Button
                  key={roleOption}
                  type="button"
                  size="sm"
                  variant={roleFilter === roleOption ? "primary" : "outline"}
                  onClick={() => setRoleFilter(roleOption)}
                >
                  {roleOption === "all"
                    ? "Semua"
                    : roleOption === "admin"
                      ? "Admin"
                      : "Pengguna Biasa"}
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {filteredUsers.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Tidak ada akun yang cocok dengan filter pencarian.
            </p>
          ) : (
            filteredUsers.map((u) => {
              const isSelf = u.email === user?.email;
              return (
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
                      {isSelf && <Badge variant="outline">Anda</Badge>}
                    </div>
                    <p className="text-xs text-muted-foreground">{u.email}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isSelf}
                      onClick={() => handleToggleRole(u)}
                    >
                      {u.role === "admin" ? "Jadikan User" : "Jadikan Admin"}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setResetTarget(u);
                        setResetPasswordValue("");
                      }}
                    >
                      <KeyRound className="h-3.5 w-3.5" />
                      Reset Sandi
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      disabled={isSelf}
                      onClick={() => handleDeleteUser(u)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Dialog: Tambah Akun */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tambah Akun Baru</DialogTitle>
            <DialogDescription>
              Buat akun pengguna atau administrator baru secara langsung.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateUser} className="space-y-3">
            <Input
              label="Nama Lengkap"
              value={newFullName}
              onChange={(e) => setNewFullName(e.target.value)}
              placeholder="Contoh: Budi Santoso"
            />
            <Input
              label="Email"
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="budi@universitas.ac.id"
            />
            <Input
              label="Kata Sandi"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
            />
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Role Akun</label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={newRole === "user" ? "primary" : "outline"}
                  onClick={() => setNewRole("user")}
                >
                  Pengguna Biasa
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={newRole === "admin" ? "primary" : "outline"}
                  onClick={() => setNewRole("admin")}
                >
                  Admin
                </Button>
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" variant="primary" loading={isCreating}>
                Buat Akun
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog: Reset Password */}
      <Dialog
        open={Boolean(resetTarget)}
        onOpenChange={(open) => {
          if (!open) setResetTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset Kata Sandi</DialogTitle>
            <DialogDescription>
              Atur ulang kata sandi untuk akun{" "}
              <strong>{resetTarget?.email}</strong>.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleResetPassword} className="space-y-3">
            <Input
              label="Kata Sandi Baru"
              type="password"
              value={resetPasswordValue}
              onChange={(e) => setResetPasswordValue(e.target.value)}
              placeholder="Minimal 8 karakter"
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setResetTarget(null)}
              >
                Batal
              </Button>
              <Button type="submit" variant="primary" loading={isResetting}>
                Simpan Kata Sandi
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
