"use client";

import { useState, useEffect, useCallback } from "react";
import { Sun, Moon, Monitor } from "lucide-react";
import { clsx } from "clsx";

type Theme = "light" | "dark" | "system";

/**
 * Apply theme ke <html>. Dipanggil dari:
 * 1. onChange radio button
 * 2. onMount (kalo inline script di layout.tsx belum nge-cover edge case)
 * 3. OS theme change listener (kalo mode = system)
 */
function applyThemeToDOM(theme: Theme) {
  const root = document.documentElement;
  if (theme === "system") {
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    root.classList.toggle("dark", prefersDark);
  } else {
    root.classList.toggle("dark", theme === "dark");
  }
}

export function GeneralSettings() {
  const [theme, setTheme] = useState<Theme>("system");
  const [timezone, setTimezone] = useState<string>("");

  useEffect(() => {
    const savedTheme = (localStorage.getItem("aibys-theme") as Theme) || "system";
    const savedTz = localStorage.getItem("aibys-timezone") || Intl.DateTimeFormat().resolvedOptions().timeZone;
    setTheme(savedTheme);
    setTimezone(savedTz);
  }, []);

  // Kalo theme = system, listen ke OS theme change (user ganti OS dari light ke dark)
  useEffect(() => {
    if (theme !== "system") return;

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => applyThemeToDOM("system");
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [theme]);

  const handleThemeChange = useCallback((t: Theme) => {
    setTheme(t);
    localStorage.setItem("aibys-theme", t);
    applyThemeToDOM(t);
  }, []);

  const handleTimezoneChange = (tz: string) => {
    setTimezone(tz);
    localStorage.setItem("aibys-timezone", tz);
  };

  const timezones: readonly string[] = (typeof Intl !== "undefined" && "supportedValuesOf" in Intl)
    ? (Intl as any).supportedValuesOf("timeZone")
    : ["UTC", "Asia/Jakarta", "Asia/Singapore", "Asia/Tokyo", "America/New_York", "America/Los_Angeles", "Europe/London", "Europe/Paris", "Australia/Sydney"];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h4 className="text-xs font-semibold text-[var(--foreground)] mb-2">Appearance</h4>
        <p className="text-xs text-[var(--muted)] mb-3">Pilih tema tampilan aplikasi.</p>
        <div className="grid grid-cols-3 gap-2">
          {[
            { value: "light" as const, label: "Light", icon: Sun },
            { value: "dark" as const, label: "Dark", icon: Moon },
            { value: "system" as const, label: "System", icon: Monitor },
          ].map((opt) => {
            const Icon = opt.icon;
            return (
              <button
                key={opt.value}
                onClick={() => handleThemeChange(opt.value)}
                className={clsx(
                  "flex flex-col items-center gap-1.5 p-3 rounded-lg border transition-colors",
                  theme === opt.value
                    ? "border-[var(--foreground)] bg-[var(--surface-2)]"
                    : "border-[var(--border)] hover:bg-[var(--surface-2)]"
                )}
              >
                <Icon className="w-4 h-4 text-[var(--foreground)]" />
                <span className="text-xs text-[var(--foreground)]">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h4 className="text-xs font-semibold text-[var(--foreground)] mb-2">Time zone</h4>
        <p className="text-xs text-[var(--muted)] mb-3">Tampilan waktu di timestamp akan mengikuti time zone ini.</p>
        <select
          value={timezone}
          onChange={(e) => handleTimezoneChange(e.target.value)}
          className="w-full max-w-xs px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-sm text-[var(--foreground)] focus:outline-none focus:ring-1 focus:ring-zinc-400"
        >
          {timezones.map((tz) => (
            <option key={tz} value={tz}>
              {tz}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}