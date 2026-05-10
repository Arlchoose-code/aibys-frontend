"use client";

import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Persona } from "@/types";

interface PersonaCardProps {
  persona: Persona;
  onUpdate: (id: number, data: Partial<Persona>) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

export function PersonaCard({ persona, onUpdate, onDelete }: PersonaCardProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: persona.name,
    description: persona.description,
    system_prompt: persona.system_prompt,
    icon: persona.icon,
    is_active: persona.is_active,
  });

  const handleUpdate = async () => {
    setLoading(true);
    try {
      await onUpdate(persona.id, form);
      setEditOpen(false);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setLoading(true);
    try {
      await onDelete(persona.id);
    } finally {
      setLoading(false);
      setDeleteOpen(false);
    }
  };

  return (
    <>
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 flex items-start gap-3">
        <div className="w-9 h-9 rounded-lg bg-[var(--surface-2)] flex items-center justify-center text-xl shrink-0">
          {persona.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-semibold text-sm text-[var(--foreground)]">{persona.name}</p>
            <Badge variant={persona.is_active ? "success" : "default"}>
              {persona.is_active ? "Aktif" : "Nonaktif"}
            </Badge>
          </div>
          <p className="text-xs text-[var(--muted)] mt-0.5 line-clamp-1">{persona.description}</p>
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

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Persona" size="lg">
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Nama" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            <Input label="Icon (emoji)" value={form.icon} onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))} />
          </div>
          <Input label="Deskripsi" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-[var(--foreground)]">System Prompt</label>
            <textarea
              value={form.system_prompt}
              onChange={(e) => setForm((f) => ({ ...f, system_prompt: e.target.value }))}
              rows={5}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
            />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
              className="w-4 h-4 accent-brand-500"
            />
            <span className="text-sm text-[var(--foreground)]">Aktif</span>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setEditOpen(false)}>Batal</Button>
            <Button onClick={handleUpdate} loading={loading}>Simpan</Button>
          </div>
        </div>
      </Modal>

      <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Hapus Persona" size="sm">
        <p className="text-sm text-[var(--muted)]">
          Yakin mau hapus persona <span className="font-semibold text-[var(--foreground)]">{persona.name}</span>?
        </p>
        <div className="flex justify-end gap-2 mt-6">
          <Button variant="secondary" onClick={() => setDeleteOpen(false)}>Batal</Button>
          <Button variant="danger" onClick={handleDelete} loading={loading}>Hapus</Button>
        </div>
      </Modal>
    </>
  );
}