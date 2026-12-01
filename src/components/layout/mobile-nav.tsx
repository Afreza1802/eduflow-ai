"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";
import { NAVIGATION_ITEMS } from "@/lib/constants";
import { useMounted } from "@/hooks/use-mounted";
import { useAppStore } from "@/stores/app-store";

const MOBILE_NAV_ITEMS = NAVIGATION_ITEMS.slice(0, 5);

export function MobileNav() {
  const pathname = usePathname();
  const mounted = useMounted();
  const unreadCount = useAppStore((state) => state.unreadCount);

  return (
    <nav
      aria-label="Navigasi seluler"
      className={cn(
        "md:hidden fixed inset-x-0 bottom-0 z-40",
        "border-t border-border bg-surface/95 backdrop-blur-md",
        "pb-[env(safe-area-inset-bottom)]"
      )}
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-5 items-center px-1">
        {MOBILE_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          const showBadge =
            item.id === "reminders" && mounted && unreadCount > 0;
          const isAI = item.id === "ai-assistant";
          const shortLabel =
            item.id === "progress"
              ? "Progres"
              : item.id === "ai-assistant"
                ? "AI"
                : item.label;

          return (
            <Link
              key={item.id}
              href={item.href}
              className={cn(
                "relative flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-medium transition-colors",
                isActive
                  ? isAI
                    ? "text-ai"
                    : "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {isActive && (
                <span
                  className={cn(
                    "absolute top-0 h-0.5 w-8 rounded-full",
                    isAI ? "bg-ai" : "bg-primary"
                  )}
                />
              )}

              <span className="relative flex h-6 w-9 items-center justify-center rounded-md">
                <Icon
                  className={cn(
                    "h-[18px] w-[18px]",
                    isActive ? "stroke-[2.2]" : "stroke-[1.75]"
                  )}
                  aria-hidden="true"
                />
                {showBadge && (
                  <span
                    className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground ring-2 ring-surface"
                    aria-label={`${unreadCount} pengingat belum dibaca`}
                  >
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </span>

              <span className="truncate leading-none">{shortLabel}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
