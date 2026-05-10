"use client";

import { useState, useEffect } from "react";
import { adminApi } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Loader2 } from "lucide-react";
import { clsx } from "clsx";
import toast from "react-hot-toast";

const settingMeta: Record<string, { label: string; description: string; type: "toggle" | "text" }> = {
  maintenance_mode: { label: "Maintenance Mode", description: "Disable public access to the app", type: "toggle" },
  maintenance_message: { label: "Maintenance Message", description: "Message shown during maintenance", type: "text" },
  api_enabled: { label: "External API", description: "Allow access via API key", type: "toggle" },
  registration_enabled: { label: "Registration", description: "Allow new users to register", type: "toggle" },
};

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [textValues, setTextValues] = useState<Record<string, string>>({});

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getSettings();
      const data: Record<string, string> = res.data || {};
      setSettings(data);
      setTextValues(data);
    } catch {
      toast.error("Failed to load settings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleToggle = async (key: string) => {
    const current = settings[key] === "true";
    const newVal = current ? "false" : "true";
    setSaving(key);
    try {
      await adminApi.updateSetting(key, newVal);
      setSettings((prev) => ({ ...prev, [key]: newVal }));
      toast.success("Setting updated");
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setSaving(null);
    }
  };

  const handleTextSave = async (key: string) => {
    setSaving(key);
    try {
      await adminApi.updateSetting(key, textValues[key] ?? "");
      setSettings((prev) => ({ ...prev, [key]: textValues[key] ?? "" }));
      toast.success("Setting saved");
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setSaving(null);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[var(--foreground)]">Settings</h1>
        <p className="text-sm text-[var(--muted)] mt-1">Manage application settings</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-5 h-5 animate-spin text-[var(--muted)]" />
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--border)] overflow-hidden divide-y divide-[var(--border)]">
          {Object.entries(settingMeta).map(([key, meta]) => (
            <div key={key} className="flex items-center justify-between px-5 py-4 bg-[var(--surface)]">
              <div className="flex-1 mr-4">
                <p className="text-sm font-medium text-[var(--foreground)]">{meta.label}</p>
                <p className="text-xs text-[var(--muted)] mt-0.5">{meta.description}</p>
                {meta.type === "text" && (
                  <input
                    value={textValues[key] ?? ""}
                    onChange={(e) =>
                      setTextValues((prev) => ({ ...prev, [key]: e.target.value }))
                    }
                    className="mt-2 w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-1.5 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-1 focus:ring-zinc-400"
                    placeholder="Enter value..."
                  />
                )}
              </div>

              {meta.type === "toggle" ? (
                <button
                  onClick={() => handleToggle(key)}
                  disabled={saving === key}
                  className={clsx(
                    "relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none",
                    settings[key] === "true"
                      ? "bg-[var(--foreground)]"
                      : "bg-[var(--border)]"
                  )}
                >
                  <span
                    className={clsx(
                      "inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200",
                      settings[key] === "true" ? "translate-x-5" : "translate-x-0"
                    )}
                  />
                </button>
              ) : (
                <Button
                  size="sm"
                  variant="secondary"
                  loading={saving === key}
                  onClick={() => handleTextSave(key)}
                >
                  Save
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}