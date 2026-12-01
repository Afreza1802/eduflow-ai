"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Bell,
  GraduationCap,
  LogOut,
  Moon,
  Search,
  Settings,
  Sun,
  User as UserIcon,
} from "lucide-react";
import { toast } from "sonner";

import { cn, getInitials } from "@/lib/utils";
import { APP_NAME, NAVIGATION_ITEMS } from "@/lib/constants";
import { useMounted } from "@/hooks/use-mounted";
import { useAppStore } from "@/stores/app-store";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

function resolvePageMeta(pathname: string) {
  if (pathname === "/admin") {
    return {
      title: "Panel Admin",
      description: "Kelola akun pengguna dan peran akses sistem.",
    };
  }

  const matched = NAVIGATION_ITEMS.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  );

  if (matched) {
    return {
      title: matched.label,
      description: matched.description,
    };
  }

  return {
    title: APP_NAME,
    description: "Platform produktivitas mahasiswa berbasis AI.",
  };
}

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useMounted();
  const [searchQuery, setSearchQuery] = React.useState("");

  const unreadCount = useAppStore((state) => state.unreadCount);
  const user = useAppStore((state) => state.user);
  const profile = useAppStore((state) => state.profile);
  const setMode = useAppStore((state) => state.setMode);
  const clearAuth = useAppStore((state) => state.clearAuth);

  const { title, description } = resolvePageMeta(pathname);
  const isDark = mounted && resolvedTheme === "dark";

  const displayName =
    profile?.displayName || profile?.fullName || user?.fullName || "Mahasiswa";
  const displayEmail = user?.email || "mahasiswa@eduflow.id";
  const avatarUrl = profile?.avatarUrl || user?.avatarUrl || undefined;

  const handleToggleTheme = () => {
    const nextTheme = isDark ? "light" : "dark";
    setTheme(nextTheme);
    setMode(nextTheme);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    toast.info(`Pencarian "${searchQuery.trim()}" akan segera tersedia.`);
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    clearAuth();
    toast.success("Berhasil keluar dari akun.");
    router.push("/masuk");
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex h-14 w-full items-center justify-between gap-3 px-4 sm:px-6 lg:px-8",
        "border-b border-border bg-surface/90 backdrop-blur-md"
      )}
    >
      {/* Left: Mobile Logo + Dynamic Page Title */}
      <div className="flex min-w-0 items-center gap-3">
        <Link
          href="/dashboard"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground md:hidden"
          aria-label={APP_NAME}
        >
          <GraduationCap className="h-4 w-4" aria-hidden="true" />
        </Link>

        <div className="flex min-w-0 flex-col">
          <h1 className="truncate text-sm font-semibold tracking-tight text-foreground sm:text-base">
            {title}
          </h1>
          <p className="hidden truncate text-[11px] text-muted-foreground lg:block">
            {description}
          </p>
        </div>
      </div>

      {/* Right: Search, Notification Bell, Theme Toggle, User Avatar */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="relative hidden sm:flex items-center"
        >
          <Search
            className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari jadwal atau materi..."
            aria-label="Cari jadwal atau materi"
            className={cn(
              "h-8 w-44 lg:w-56 rounded-lg border border-border bg-muted/50 pl-8 pr-10 text-xs text-foreground placeholder:text-muted-foreground",
              "transition-all duration-150 focus:w-56 lg:focus:w-64 focus:border-primary focus:bg-card focus:outline-none focus:ring-2 focus:ring-primary/15"
            )}
          />
          <kbd className="pointer-events-none absolute right-2 hidden rounded border border-border bg-card px-1 py-0.5 text-[10px] font-medium text-muted-foreground lg:inline-block">
            ⌘K
          </kbd>
        </form>

        {/* Theme Toggle */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleToggleTheme}
              aria-label={isDark ? "Beralih ke mode terang" : "Beralih ke mode gelap"}
              className="h-8 w-8 rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground"
            >
              {isDark ? (
                <Moon className="h-3.5 w-3.5" />
              ) : (
                <Sun className="h-3.5 w-3.5" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {isDark ? "Mode Terang" : "Mode Gelap"}
          </TooltipContent>
        </Tooltip>

        {/* Notification Bell */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => router.push("/pengingat")}
              aria-label="Lihat pengingat dan notifikasi"
              className="relative h-8 w-8 rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground"
            >
              <Bell className="h-3.5 w-3.5" />
              {mounted && unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground ring-2 ring-surface">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {mounted && unreadCount > 0
              ? `${unreadCount} pengingat belum dibaca`
              : "Pengingat"}
          </TooltipContent>
        </Tooltip>

        {/* User Avatar Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Menu akun pengguna"
              className="flex items-center gap-2 rounded-full p-0.5 transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer"
            >
              <Avatar size="sm">
                {avatarUrl && <AvatarImage src={avatarUrl} alt={displayName} />}
                <AvatarFallback className="bg-primary-soft text-primary text-xs font-semibold">
                  {getInitials(displayName, "MH")}
                </AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-0.5">
                <p className="text-sm font-medium text-foreground">
                  {displayName}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {displayEmail}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push("/pengaturan")}>
              <UserIcon className="h-4 w-4" />
              <span>Profil Saya</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push("/pengaturan")}>
              <Settings className="h-4 w-4" />
              <span>Pengaturan</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
              <span>Keluar</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
