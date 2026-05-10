"use client";

import { useState, useEffect } from "react";
import { adminApi } from "@/lib/api";
import { Persona } from "@/types";
import { PersonaCard } from "@/components/admin/PersonaCard";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Plus, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

const defaultForm = {
  name: "",
  description: "",
  system_prompt: "",
  icon: "🤖",
  is_active: true,
};

export default function AdminPersonasPage() {
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(defaultForm);

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getPersonas();
      setPersonas(res.data ?? []);
    } catch {
      toast.error("Gagal memuat personas");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, []);

  const handleCreate = async () => {
    if (!form.name || !form.system_prompt) {
      toast.error("Nama dan system prompt wajib diisi");
      return;
    }
    setCreating(true);
    try {
      await adminApi.createPersona(form);
      toast.success("Persona berhasil dibuat");
      setCreateOpen(false);
      setForm(defaultForm);
      fetch();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setCreating(false);
    }
  };

  const handleUpdate = async (id: number, data: Partial<Persona>) => {
    try {
      await adminApi.updatePersona(id, data);
      toast.success("Persona diperbarui");
      fetch();
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await adminApi.deletePersona(id);
      toast.success("Persona dihapus");
      fetch();
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[var(--foreground)]">Personas</h1>
          <p className="text-sm text-[var(--muted)] mt-1">Kelola preset persona untuk chat</p>
        </div>
        <Button onClick={() => setCreateOpen(true)} size="sm">
          <Plus className="w-4 h-4" /> Tambah Persona
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-[var(--muted)]" />
        </div>
      ) : (
        <div className="space-y-3">
          {personas.length === 0 ? (
            <p className="text-center text-sm text-[var(--muted)] py-12">Belum ada persona</p>
          ) : (
            personas.map((p) => (
              <PersonaCard key={p.id} persona={p} onUpdate={handleUpdate} onDelete={handleDelete} />
            ))
          )}
        </div>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Tambah Persona" size="lg">
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Nama" placeholder="Tutor Matematika" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            <Input label="Icon (emoji)" value={form.icon} onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))} />
          </div>
          <Input label="Deskripsi" placeholder="Membantu belajar matematika..." value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-[var(--foreground)]">System Prompt</label>
            <textarea
              value={form.system_prompt}
              onChange={(e) => setForm((f) => ({ ...f, system_prompt: e.target.value }))}
              rows={5}
              placeholder="Kamu adalah tutor matematika yang..."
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
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Batal</Button>
            <Button onClick={handleCreate} loading={creating}>Buat Persona</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}