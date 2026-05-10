"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { modelsApi } from "@/lib/api";
import { ModelConfig } from "@/types";

const STORAGE_KEY = "aibys_selected_model_id";

export function useModels() {
  const [models, setModels] = useState<ModelConfig[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    modelsApi.getAll()
      .then((res) => setModels(res.data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const defaultModel = useMemo(
    () => models.find((m) => m.is_default) ?? models[0] ?? null,
    [models]
  );

  // Ambil model yg sebelumnya dipilih user (kalau ada)
  const persistedModel = useMemo(() => {
    if (typeof window === "undefined") return null;
    const savedId = sessionStorage.getItem(STORAGE_KEY);
    if (!savedId) return null;
    return models.find((m) => String(m.id) === savedId) ?? null;
  }, [models]);

  const persistModelChoice = useCallback((modelId: number) => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem(STORAGE_KEY, String(modelId));
    }
  }, []);

  return { models, defaultModel, persistedModel, loading, persistModelChoice };
}