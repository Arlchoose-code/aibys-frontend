"use client";

import { useState, useRef, useEffect } from "react";
import { Shield, LogOut, Settings as SettingsIcon, HelpCircle } from "lucide-react";
import { User } from "@/types";
import { clsx } from "clsx";

interface ProfileMenuProps {
  user: User;
  onOpenSettings: () => void;
  onOpenHelp: () => void;
  onOpenAdmin: () => void;
  onLogout: () => void;
}

export function ProfileMenu({
  user,
  onOpenSettings,
  onOpenHelp,
  onOpenAdmin,
  onLogout,
}: ProfileMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setOpen((v) => !v)}
        className={clsx(
          "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg transition-colors",
          "hover:bg-[var(--surface-2)]",
          open && "bg-[var(--surface-2)]"
        )}
      >
        <div className="w-6 h-6 rounded-full bg-[var(--foreground)] flex items-center justify-center shrink-0">
          <span className="text-[var(--background)] text-[10px] font-bold">
            {user.name[0].toUpperCase()}
          </span>
        </div>
        <div className="min-w-0 flex-1 text-left">
          <p className="text-xs font-medium text-[var(--foreground)] truncate">{user.name}</p>
          <p className="text-[10px] text-[var(--muted)]">Tier {user.tier}</p>
        </div>
      </button>

      {open && (
        <div
          className={clsx(
            "absolute bottom-full left-0 mb-2 w-full z-30",
            "rounded-xl border border-[var(--border)] bg-[var(--background)] shadow-xl overflow-hidden py-1"
          )}
        >
          <button
            onClick={() => { setOpen(false); onOpenHelp(); }}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors"
          >
            <HelpCircle className="w-3.5 h-3.5 text-[var(--muted)]" />
            Help & Feedback
          </button>

          <button
            onClick={() => { setOpen(false); onOpenSettings(); }}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors"
          >
            <SettingsIcon className="w-3.5 h-3.5 text-[var(--muted)]" />
            Settings
          </button>

          {user.role === "admin" && (
            <>
              <div className="my-1 border-t border-[var(--border)]" />
              <button
                onClick={() => { setOpen(false); onOpenAdmin(); }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors"
              >
                <Shield className="w-3.5 h-3.5 text-[var(--muted)]" />
                Admin Panel
              </button>
            </>
          )}

          <div className="my-1 border-t border-[var(--border)]" />

          <button
            onClick={() => { setOpen(false); onLogout(); }}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-500 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Log out
          </button>
        </div>
      )}
    </div>
  );
}