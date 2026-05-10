"use client";

import { useState } from "react";
import { X, Sliders, User as UserIcon, Database, Info } from "lucide-react";
import { clsx } from "clsx";
import { User } from "@/types";
import { GeneralSettings } from "./sections/GeneralSettings";
import { ProfileSettings } from "./sections/ProfileSettings";
import { DataSettings } from "./sections/DataSettings";
import { AboutSettings } from "./sections/AboutSettings";

type SettingsSection = "general" | "profile" | "data" | "about";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  user: User;
  onLogout: () => void;
}

const SECTIONS: { id: SettingsSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "general", label: "General", icon: Sliders },
  { id: "profile", label: "Profile", icon: UserIcon },
  { id: "data", label: "Data", icon: Database },
  { id: "about", label: "About", icon: Info },
];

export function SettingsModal({ open, onClose, user, onLogout }: SettingsModalProps) {
  const [active, setActive] = useState<SettingsSection>("general");

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl h-full sm:h-[600px] sm:max-h-[85vh] rounded-2xl bg-[var(--background)] border border-[var(--border)] shadow-2xl flex flex-col sm:flex-row overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <aside className="sm:w-48 shrink-0 border-b sm:border-b-0 sm:border-r border-[var(--border)] bg-[var(--surface)]">
          <div className="flex items-center justify-between px-4 py-3 sm:py-4 border-b border-[var(--border)]">
            <h2 className="text-sm font-semibold text-[var(--foreground)]">Settings</h2>
            <button
              onClick={onClose}
              className="sm:hidden p-1 rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <nav className="flex sm:flex-col gap-0.5 p-2 overflow-x-auto sm:overflow-x-visible">
            {SECTIONS.map((s) => {
              const Icon = s.icon;
              const isActive = active === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => setActive(s.id)}
                  className={clsx(
                    "shrink-0 flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors",
                    isActive
                      ? "bg-[var(--surface-2)] text-[var(--foreground)]"
                      : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)]"
                  )}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {s.label}
                </button>
              );
            })}
          </nav>
        </aside>

        <main className="flex-1 flex flex-col overflow-hidden">
          <div className="hidden sm:flex items-center justify-between px-6 py-4 border-b border-[var(--border)]">
            <h3 className="text-sm font-semibold text-[var(--foreground)]">
              {SECTIONS.find((s) => s.id === active)?.label}
            </h3>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            {active === "general" && <GeneralSettings />}
            {active === "profile" && <ProfileSettings user={user} />}
            {active === "data" && <DataSettings />}
            {active === "about" && <AboutSettings />}
          </div>

          <div className="border-t border-[var(--border)] px-6 py-3">
            <button
              onClick={onLogout}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-medium text-red-500 hover:bg-red-500/10 transition-colors border border-red-200"
            >
              Log Out
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}