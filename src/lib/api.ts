"use client";

import type { Category, Log } from "@/types";

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "ApiError";
  }
}

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (res.status === 401) {
    window.location.href = "/auth/signin";
    throw new ApiError(401, "Unauthorized");
  }

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new ApiError(res.status, data.error || `HTTP ${res.status}`);
  }

  return res.json();
}

export const api = {
  // Logs
  getLogs: (limit?: number, favorite?: boolean) =>
    fetchJson<Log[]>(`/api/logs?${new URLSearchParams({
      ...(limit && { limit: String(limit) }),
      ...(favorite && { favorite: "true" }),
    })}`),

  getLog: (id: number) => fetchJson<Log>(`/api/logs/${id}`),

  createLog: (data: {
    title: string;
    content: string;
    mood?: string | null;
    categoryId?: number | null;
    isFavorite?: boolean;
  }) => fetchJson<Log>("/api/logs", { method: "POST", body: JSON.stringify(data) }),

  updateLog: (id: number, data: Partial<{
    title: string;
    content: string;
    mood: string | null;
    categoryId: number | null;
    isFavorite: boolean;
  }>) => fetchJson<Log>(`/api/logs/${id}`, { method: "PATCH", body: JSON.stringify(data) }),

  deleteLog: (id: number) =>
    fetchJson<{ message: string }>(`/api/logs/${id}`, { method: "DELETE" }),

  // Categories
  getCategories: () => fetchJson<Category[]>("/api/categories"),

  createCategory: (data: { name: string; icon: string; color: string }) =>
    fetchJson<Category>("/api/categories", { method: "POST", body: JSON.stringify(data) }),

  // Auth
  signup: (data: { email: string; password: string; name: string }) =>
    fetchJson<{ message: string }>("/api/auth/signup", { method: "POST", body: JSON.stringify(data) }),
};
