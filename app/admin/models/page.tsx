"use client";

import { useState, useEffect } from "react";
import { adminApi } from "@/lib/api";
import { ModelConfig } from "@/types";
import { ModelCard } from "@/components/admin/ModelCard";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Plus, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { clsx } from "clsx";

const defaultForm = {
  display_name: "",
  ollama_name: "",
  description: "",
  system_prompt: "",
  tier: 1,
  sort_order: 0,
  max_tokens: 8192,
  is_active: true,
  is_default: false,
  search_enabled: false,
  think_enabled: false,
  supports_vision: false,
  supports_files: true,
  think_default: false,
  search_default: false,
};

export default function AdminModelsPage() {
  const [models, setModels] = useState<ModelConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(defaultForm);

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getModels();
      setModels(res.data ?? []);
    } catch {
      toast.error("Gagal memuat models");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, []);

  const handleCreate = async () => {
    if (!form.display_name || !form.ollama_name) {
      toast.error("Display name dan ollama name wajib diisi");
      return;
    }
    setCreating(true);
    try {
      // Safety: kalau capability mati, default-nya pastiin juga mati
      const payload = {
        ...form,
        think_default: form.think_enabled ? form.think_default : false,
        search_default: form.search_enabled ? form.search_default : false,
      };
      await adminApi.createModel(payload);
      toast.success("Model berhasil dibuat");
      setCreateOpen(false);
      setForm(defaultForm);
      fetch();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setCreating(false);
    }
  };

  const handleUpdate = async (id: number, data: Partial<ModelConfig>) => {
    try {
      await adminApi.updateModel(id, data);
      toast.success("Model diperbarui");
      fetch();
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await adminApi.deleteModel(id);
      toast.success("Model dihapus");
      fetch();
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[var(--foreground)]">Models</h1>
          <p className="text-sm text-[var(--muted)] mt-1">Kelola model LLM yang tersedia</p>
        </div>
        <Button onClick={() => setCreateOpen(true)} size="sm">
          <Plus className="w-4 h-4" /> Tambah Model
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-[var(--muted)]" />
        </div>
      ) : (
        <div className="space-y-3">
          {[...models]
            .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0) || a.id - b.id)
            .map((m) => (
              <ModelCard key={m.id} model={m} onUpdate={handleUpdate} onDelete={handleDelete} />
            ))}
        </div>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Tambah Model" size="lg">
        <div className="flex flex-col gap-5">
          {/* BASIC INFO */}
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Display Name"
              placeholder="Karina 4.0"
              value={form.display_name}
              onChange={(e) => setForm((f) => ({ ...f, display_name: e.target.value }))}
            />
            <Input
              label="Ollama Model"
              placeholder="gemma4:31b-cloud"
              value={form.ollama_name}
              onChange={(e) => setForm((f) => ({ ...f, ollama_name: e.target.value }))}
            />
          </div>

          <Input
            label="Description"
            placeholder="Model ringan untuk percakapan sehari-hari"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />

          <div className="grid grid-cols-3 gap-4">
            <Input
              label="Tier"
              type="number"
              min={1}
              max={4}
              value={form.tier}
              onChange={(e) => setForm((f) => ({ ...f, tier: Number(e.target.value) }))}
            />
            <Input
              label="Max Tokens"
              type="number"
              value={form.max_tokens}
              onChange={(e) => setForm((f) => ({ ...f, max_tokens: Number(e.target.value) }))}
            />
            <Input
              label="Sort Order"
              type="number"
              min={0}
              value={form.sort_order}
              onChange={(e) => setForm((f) => ({ ...f, sort_order: Number(e.target.value) }))}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-[var(--foreground)]">System Prompt</label>
            <textarea
              value={form.system_prompt}
              onChange={(e) => setForm((f) => ({ ...f, system_prompt: e.target.value }))}
              rows={4}
              placeholder="Kamu adalah asisten AI bernama..."
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
            />
          </div>

          {/* SECTION 1: STATUS */}
          <div className="flex flex-col gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
            <p className="text-xs font-semibold text-[var(--foreground)] uppercase tracking-wide">Status</p>
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              <ToggleItem
                label="Aktif"
                description="Model bisa dipakai user"
                checked={form.is_active}
                onChange={(v) => setForm((f) => ({ ...f, is_active: v }))}
              />
              <ToggleItem
                label="Default"
                description="Model default untuk guest"
                checked={form.is_default}
                onChange={(v) => setForm((f) => ({ ...f, is_default: v }))}
              />
            </div>
          </div>

          {/* SECTION 2: CAPABILITIES */}
          <div className="flex flex-col gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
            <p className="text-xs font-semibold text-[var(--foreground)] uppercase tracking-wide">Kapabilitas Model</p>
            <p className="text-[11px] text-[var(--muted)] -mt-1">Centang fitur yang didukung model ini</p>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2 mt-1">
              <ToggleItem
                label="🌐 Support Web Search"
                description="Bisa cari di web"
                checked={form.search_enabled}
                onChange={(v) =>
                  setForm((f) => ({
                    ...f,
                    search_enabled: v,
                    // Kalau di-off, pastiin default juga di-off
                    search_default: v ? f.search_default : false,
                  }))
                }
              />
              <ToggleItem
                label="🧠 Support Think Mode"
                description="Bisa pakai thinking"
                checked={form.think_enabled}
                onChange={(v) =>
                  setForm((f) => ({
                    ...f,
                    think_enabled: v,
                    think_default: v ? f.think_default : false,
                  }))
                }
              />
              <ToggleItem
                label="👁️ Support Vision"
                description="Bisa terima image"
                checked={form.supports_vision}
                onChange={(v) => setForm((f) => ({ ...f, supports_vision: v }))}
              />
              <ToggleItem
                label="📎 Support File Upload"
                description="Bisa terima PDF/DOCX"
                checked={form.supports_files}
                onChange={(v) => setForm((f) => ({ ...f, supports_files: v }))}
              />
            </div>
          </div>

          {/* SECTION 3: DEFAULTS */}
          <div className="flex flex-col gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
            <p className="text-xs font-semibold text-[var(--foreground)] uppercase tracking-wide">Default Saat User Buka Chat</p>
            <p className="text-[11px] text-[var(--muted)] -mt-1">
              Otomatis ON saat user pilih model ini. Cuma aktif kalau kapabilitasnya di-on
            </p>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2 mt-1">
              <ToggleItem
                label="🌐 Search Default ON"
                description={
                  form.search_enabled
                    ? "Web search auto-on"
                    : "Aktifkan Support Search dulu"
                }
                checked={form.search_default}
                onChange={(v) => setForm((f) => ({ ...f, search_default: v }))}
                disabled={!form.search_enabled}
              />
              <ToggleItem
                label="🧠 Think Default ON"
                description={
                  form.think_enabled
                    ? "Think mode auto-on"
                    : "Aktifkan Support Think dulu"
                }
                checked={form.think_default}
                onChange={(v) => setForm((f) => ({ ...f, think_default: v }))}
                disabled={!form.think_enabled}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Batal</Button>
            <Button onClick={handleCreate} loading={creating}>Buat Model</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

// ===== Reusable toggle item =====
function ToggleItem({
  label,
  description,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label
      className={clsx(
        "flex items-start gap-2.5 py-1",
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4 mt-0.5 accent-brand-500 shrink-0 disabled:cursor-not-allowed"
      />
      <div className="flex flex-col">
        <span className="text-sm font-medium text-[var(--foreground)] leading-tight">{label}</span>
        {description && (
          <span className="text-[11px] text-[var(--muted)] leading-tight mt-0.5">{description}</span>
        )}
      </div>
    </label>
  );
}