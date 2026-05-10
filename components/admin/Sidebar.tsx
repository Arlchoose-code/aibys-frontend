"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Cpu, Users, MessageSquare,
  Settings, Key, Sparkles, Bot, ArrowLeft, X,
} from "lucide-react";
import { clsx } from "clsx";

const nav = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/models", label: "Models", icon: Cpu },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/personas", label: "Personas", icon: Bot },
  { href: "/admin/history", label: "History", icon: MessageSquare },
  { href: "/admin/apikeys", label: "API Keys", icon: Key },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

interface AdminSidebarProps {
  open?: boolean;
  onClose?: () => void;
}

export function AdminSidebar({ open, onClose }: AdminSidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-20 bg-black/20 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={clsx(
          "fixed md:relative z-30 md:z-auto flex flex-col h-full w-56 bg-[var(--surface)] border-r border-[var(--border)] shrink-0 transition-transform duration-300",
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}
      >
        <div className="flex items-center justify-between px-4 py-4 border-b border-[var(--border)]">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[var(--foreground)]/10 border border-[var(--foreground)]/20 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-[var(--foreground)]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--foreground)]">Aibys</p>
              <p className="text-[10px] text-[var(--muted)]">Admin Panel</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="md:hidden p-1 rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
          {nav.map(({ href, label, icon: Icon, exact }) => (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              className={clsx(
                "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive(href, exact)
                  ? "bg-[var(--foreground)] text-[var(--background)]"
                  : "text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--foreground)]"
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="px-2 py-3 border-t border-[var(--border)]">
          <Link
            href="/chat"
            onClick={onClose}
            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--foreground)] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            Back to Chat
          </Link>
        </div>
      </aside>
    </>
  );
}