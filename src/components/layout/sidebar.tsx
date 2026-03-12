"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "./nav-config";
import type { UserRole } from "@/types";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  /** Placeholder: when set, nav items with `roles` filter by this role. */
  userRole?: UserRole | null;
}

export function Sidebar({ open, onClose, userRole }: SidebarProps) {
  const pathname = usePathname();

  const visibleItems = NAV_ITEMS.filter((item) => {
    if (!item.roles) return true;
    return userRole && item.roles.includes(userRole);
  });

  return (
    <>
      {/* Overlay on mobile */}
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-foreground/20 backdrop-blur-sm transition-opacity duration-200 lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
      />

      <aside
        className={`fixed left-0 top-0 z-50 flex h-full w-64 flex-col border-r border-border bg-surface shadow-[var(--shadow-soft-lg)] transition-transform duration-200 ease-out lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-14 shrink-0 items-center border-b border-border px-6">
          <Link
            href="/dashboard"
            className="text-xl font-semibold tracking-tight text-foreground"
            onClick={onClose}
          >
            EMS
          </Link>
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto p-4" aria-label="Main">
          {visibleItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[var(--primary)]/10 text-[var(--primary)]"
                    : "text-foreground-muted hover:bg-background/80 hover:text-foreground"
                }`}
                data-role-visibility={item.roles ? item.roles.join(",") : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
