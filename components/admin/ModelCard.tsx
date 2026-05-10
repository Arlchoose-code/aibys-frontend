"use client";

import { useState } from "react";
import { Pencil, Trash2, Cpu } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { ModelConfig } from "@/types";
import { clsx } from "clsx";

interface ModelCardProps {
  model: ModelConfig;
  onUpdate: (id: number, data: Partial<ModelConfig>) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

export function ModelCard({ model, onUpdate, onDelete }: ModelCardProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    display_name: model.display_name,
    ollama_name: model.ollama_name,
    description: model.description ?? "",
    system_prompt: model.system_prompt,
    tier: model.tier,
    sort_order: model.sort_order ?? 0,
    max_tokens: model.max_tokens,
    is_active: model.is_active,
    is_default: model.is_default,
    search_enabled: model.search_enabled,
    think_enabled: model.think_enabled ?? model.think_default,
    supports_vision: model.supports_vision ?? false,
    supports_files: model.supports_files ?? true,
    think_default: model.think_default,
    search_default: model.search_default ?? false,
  });

  const handleUpdate = async () => {
    setLoading(true);
    try {
      // Safety: kalau capability mati, default-nya pastiin juga mati
      const payload = {
        ...form,
        think_default: form.think_enabled ? form.think_default : false,
        search_default: form.search_enabled ? form.search_default : false,
      };
      await onUpdate(model.id, payload);
      setEditOpen(false);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setLoading(true);
    try {
      await onDelete(model.id);
    } finally {
      setLoading(false);
      setDeleteOpen(false);
    }
  };

  return (
    <>
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 flex items-start gap-4">
        <div className="w-9 h-9 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center shrink-0">
          <Cpu className="w-4 h-4 text-brand-500" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-semibold text-sm text-[var(--foreground)]">{model.display_name}</p>
            <Badge variant={model.is_active ? "success" : "default"}>
              {model.is_active ? "Aktif" : "Nonaktif"}
            </Badge>
            {model.is_default && <Badge variant="info">Default</Badge>}
            <Badge>Tier {model.tier}</Badge>
          </div>
          <p className="text-xs text-[var(--muted)] mt-0.5 font-mono">{model.ollama_name}</p>
          {model.description && (
            <p className="text-xs text-[var(--muted)] mt-0.5 italic">{model.description}</p>
          )}
          <div className="flex items-center gap-3 mt-2 text-xs text-[var(--muted)] flex-wrap">
            <span>Max tokens: {model.max_tokens.toLocaleString()}</span>
            {model.think_enabled && <span className="text-brand-500">🧠 Think</span>}
            {model.search_enabled && <span className="text-green-500">🌐 Search</span>}
            {model.supports_vision && <span className="text-purple-500">👁️ Vision</span>}
            {model.supports_files && <span className="text-amber-500">📎 Files</span>}
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => setEditOpen(true)}
            className="p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={() => setDeleteOpen(true)}
            className="p-1.5 rounded-lg text-[var(--muted)] hover:text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Edit Modal */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Model" size="lg">
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Display Name"
              value={form.display_name}
              onChange={(e) => setForm((f) => ({ ...f, display_name: e.target.value }))}
            />
            <Input
              label="Ollama Model"
              value={form.ollama_name}
              onChange={(e) => setForm((f) => ({ ...f, ollama_name: e.target.value }))}
              placeholder="gemma4:31b-cloud"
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
              label="Tier (1–4)"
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
            <Button variant="secondary" onClick={() => setEditOpen(false)}>Batal</Button>
            <Button onClick={handleUpdate} loading={loading}>Simpan</Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirm */}
      <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Hapus Model" size="sm">
        <p className="text-sm text-[var(--muted)]">
          Yakin mau hapus model <span className="font-semibold text-[var(--foreground)]">{model.display_name}</span>? Aksi ini tidak bisa dibatalkan.
        </p>
        <div className="flex justify-end gap-2 mt-6">
          <Button variant="secondary" onClick={() => setDeleteOpen(false)}>Batal</Button>
          <Button variant="danger" onClick={handleDelete} loading={loading}>Hapus</Button>
        </div>
      </Modal>
    </>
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