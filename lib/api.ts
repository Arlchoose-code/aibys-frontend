class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const fetcher = async (url: string, options: RequestInit = {}) => {
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await res.json();

  if (!res.ok) {
    throw new ApiError(data.error || "Something went wrong", res.status);
  }

  return data;
};

export const authApi = {
  login: (email: string, password: string) =>
    fetcher("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  register: (name: string, email: string, password: string) =>
    fetcher("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),

  me: () => fetcher("/api/auth/me"),

  logout: () => fetcher("/api/auth/logout", { method: "POST" }),

  changePassword: (old_password: string, new_password: string) =>
    fetcher("/api/auth/change-password", {
      method: "POST",
      body: JSON.stringify({ old_password, new_password }),
    }),
};

export const modelsApi = {
  getAll: () => fetcher("/api/models"),
};

export const personasApi = {
  getAll: () => fetcher("/api/personas"),
};

export const sessionsApi = {
  getAll: (page = 1, search = "") =>
    fetcher(`/api/sessions?page=${page}&search=${encodeURIComponent(search)}`),

  getDetail: (sessionId: string) =>
    fetcher(`/api/sessions/${sessionId}`),

  delete: (sessionId: string) =>
    fetcher(`/api/sessions/${sessionId}`, { method: "DELETE" }),

  rename: (sessionId: string, title: string) =>
    fetcher(`/api/sessions/${sessionId}/title`, {
      method: "PUT",
      body: JSON.stringify({ title }),
    }),

  pin: (sessionId: string) =>
    fetcher(`/api/sessions/${sessionId}/pin`, { method: "POST" }),

  export: (sessionId: string, format: "md" | "txt" | "html") =>
  fetch(`/api/sessions/${sessionId}/export?format=${format}`),

// Helper: trigger download (for md/txt)
downloadExport: async (sessionId: string, format: "md" | "txt", filename: string) => {
  const res = await fetch(`/api/sessions/${sessionId}/export?format=${format}`);
  if (!res.ok) throw new Error("Export failed");
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
},

// Helper: open HTML export in new tab (for PDF via browser print)
openHtmlExport: (sessionId: string) => {
  window.open(`/api/sessions/${sessionId}/export?format=html`, "_blank");
},
};

export const chatApi = {
  // Hapus message + semua setelahnya (buat edit message flow)
  deleteHistoryFrom: (messageId: number) =>
    fetcher(`/api/chat/history/from/${messageId}`, { method: "DELETE" }),
};

export const adminApi = {
  getModels: () => fetcher("/api/admin/models"),
  createModel: (data: any) =>
    fetcher("/api/admin/models", { method: "POST", body: JSON.stringify(data) }),
  updateModel: (id: number, data: any) =>
    fetcher(`/api/admin/models/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteModel: (id: number) =>
    fetcher(`/api/admin/models/${id}`, { method: "DELETE" }),

  getUsers: () => fetcher("/api/admin/users"),
  updateUser: (id: number, data: any) =>
    fetcher(`/api/admin/users/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  updateUserTier: (id: number, tier: number) =>
    fetcher(`/api/admin/users/${id}/tier`, { method: "PUT", body: JSON.stringify({ tier }) }),
  deleteUser: (id: number) =>
    fetcher(`/api/admin/users/${id}`, { method: "DELETE" }),

  getPersonas: () => fetcher("/api/admin/personas"),
  createPersona: (data: any) =>
    fetcher("/api/admin/personas", { method: "POST", body: JSON.stringify(data) }),
  updatePersona: (id: number, data: any) =>
    fetcher(`/api/admin/personas/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deletePersona: (id: number) =>
    fetcher(`/api/admin/personas/${id}`, { method: "DELETE" }),

  getSettings: () => fetcher("/api/admin/settings"),
  updateSetting: (key: string, value: string) =>
    fetcher(`/api/admin/settings/${key}`, { method: "PUT", body: JSON.stringify({ value }) }),

  getAPIKeys: () => fetcher("/api/admin/apikeys"),
  createAPIKey: (data: any) =>
    fetcher("/api/admin/apikeys", { method: "POST", body: JSON.stringify(data) }),
  deleteAPIKey: (id: number) =>
    fetcher(`/api/admin/apikeys/${id}`, { method: "DELETE" }),

  getHistory: () => fetcher("/api/admin/history"),
  getHistoryDetail: (sessionId: string) =>
    fetcher(`/api/admin/history/${sessionId}`),

  getStats: () => fetcher("/api/admin/stats"),
};