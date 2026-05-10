"use client";

import { useState, useEffect } from "react";
import { personasApi } from "@/lib/api";
import { Persona } from "@/types";

export function usePersonas() {
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    personasApi.getAll()
      .then((res) => setPersonas(res.data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return { personas, loading };
}