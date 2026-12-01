"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronUp,
  GraduationCap,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShieldCheck,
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const mounted = useMounted();

  const sidebarCollapsed = useAppStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useAppStore((state) => state.toggleSidebar);
  const unreadCount = useAppStore((state) => state.unreadCount);
  const user = useAppStore((state) => state.user);
  const profile = useAppStore((state) => state.profile);
  const clearAuth = useAppStore((state) => state.clearAuth);

  const collapsed = mounted ? sidebarCollapsed : false;
  const displayName =
    profile?.displayName || profile?.fullName || user?.fullName || "Mahasiswa";
  const displayEmail = user?.email || "mahasiswa@eduflow.id";
  const avatarUrl = profile?.avatarUrl || user?.avatarUrl || undefined;

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    clearAuth();
    toast.success("Berhasil keluar dari akun.");
    router.push("/masuk");
  };

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 68 : 240 }}
      transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
      className={cn(
        "hidden md:flex flex-col shrink-0 sticky top-0 h-screen z-30",
        "border-r border-border bg-surface"
      )}
      aria-label="Navigasi utama"
    >
      {/* Header Brand & Collapse Toggle */}
      <div
        className={cn(
          "flex h-14 items-center border-b border-border px-3",
          collapsed ? "justify-center" : "justify-between"
        )}
      >
        <Link
          href="/dashboard"
          className={cn(
            "flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
            collapsed && "justify-center"
          )}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <GraduationCap className="h-4 w-4" aria-hidden="true" />
          </div>
          <AnimatePresence initial={false}>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.15 }}
                className="flex flex-col overflow-hidden whitespace-nowrap"
              >
                <span className="text-sm font-semibold tracking-tight text-foreground">
                  {APP_NAME}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  Workspace Akademik
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </Link>

        {!collapsed && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={toggleSidebar}
                className="h-7 w-7 text-muted-foreground hover:text-foreground"
                aria-label="Perkecil sidebar"
              >
                <PanelLeftClose className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">Perkecil sidebar</TooltipContent>
          </Tooltip>
        )}
      </div>

      {/* Expand button when collapsed */}
      {collapsed && (
        <div className="flex justify-center pt-2.5 pb-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={toggleSidebar}
                className="h-7 w-7 text-muted-foreground hover:text-foreground"
                aria-label="Perluas sidebar"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">Perluas sidebar</TooltipContent>
          </Tooltip>
        </div>
      )}

      {/* Navigation Links */}
      <ScrollArea className="flex-1 px-2.5 py-3">
        <nav className="flex flex-col gap-0.5">
          {!collapsed && (
            <div className="px-2.5 pb-1.5 pt-0.5">
              <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Menu
              </span>
            </div>
          )}

          {NAVIGATION_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            const showReminderBadge =
              item.id === "reminders" && mounted && unreadCount > 0;
            const isAI = item.id === "ai-assistant";

            const navLink = (
              <Link
                key={item.id}
                href={item.href}
                className={cn(
                  "group relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors duration-150",
                  collapsed && "justify-center px-0 py-2",
                  isActive
                    ? isAI
                      ? "bg-ai-soft text-ai"
                      : "bg-primary-soft text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <span className="relative flex items-center justify-center">
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0 transition-colors",
                      isActive
                        ? isAI
                          ? "text-ai"
                          : "text-primary"
                        : "text-muted-foreground group-hover:text-foreground"
                    )}
                    aria-hidden="true"
                  />
                  {collapsed && showReminderBadge && (
                    <span className="absolute -right-1 -top-1 flex h-2 w-2 rounded-full bg-primary" />
                  )}
                </span>

                {!collapsed && (
                  <span className="flex-1 truncate">{item.label}</span>
                )}

                {!collapsed && showReminderBadge && (
                  <span className="ml-auto inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </Link>
            );

            if (collapsed) {
              return (
                <Tooltip key={item.id}>
                  <TooltipTrigger asChild>{navLink}</TooltipTrigger>
                  <TooltipContent
                    side="right"
                    className="flex items-center gap-2"
                  >
                    <span>{item.label}</span>
                    {showReminderBadge && (
                      <span className="rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-semibold text-primary-foreground">
                        {unreadCount}
                      </span>
                    )}
                  </TooltipContent>
                </Tooltip>
              );
            }

            return navLink;
          })}

          {mounted && user?.role === "admin" && (
            <>
              <Separator className="my-2" />
              <Link
                href="/admin"
                className={cn(
                  "group relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors duration-150",
                  collapsed && "justify-center px-0 py-2",
                  pathname === "/admin"
                    ? "bg-primary-soft text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                {!collapsed && (
                  <span className="flex-1 truncate">Panel Admin</span>
                )}
              </Link>
            </>
          )}
        </nav>
      </ScrollArea>

      <Separator />

      {/* User Profile Dropdown */}
      <div className="p-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className={cn(
                "flex w-full items-center gap-2.5 rounded-lg p-1.5 text-left transition-colors cursor-pointer",
                "hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                collapsed && "justify-center"
              )}
            >
              <Avatar size="sm" className="shrink-0">
                {avatarUrl && <AvatarImage src={avatarUrl} alt={displayName} />}
                <AvatarFallback className="bg-primary-soft text-primary text-xs font-semibold">
                  {getInitials(displayName, "MH")}
                </AvatarFallback>
              </Avatar>

              {!collapsed && (
                <>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-[13px] font-medium text-foreground">
                      {displayName}
                    </span>
                    <span className="truncate text-[11px] text-muted-foreground">
                      {displayEmail}
                    </span>
                  </div>
                  <ChevronUp
                    className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                </>
              )}
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            side={collapsed ? "right" : "top"}
            align={collapsed ? "end" : "center"}
            className="w-56"
          >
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
              <span>Profil Akademik</span>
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
    </motion.aside>
  );
}
