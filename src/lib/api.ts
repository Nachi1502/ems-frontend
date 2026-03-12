import axios, { type AxiosResponse } from "axios";
import { useAuthStore } from "@/lib/authStore";

const baseURL = process.env.NEXT_PUBLIC_API_URL ?? "";

export const api = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  if (typeof document === "undefined") return config;
  const token = document.cookie
    .split("; ")
    .find((row) => row.startsWith("ems-token="))
    ?.split("=")[1];
  if (token) {
    config.headers.Authorization = `Bearer ${decodeURIComponent(token)}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== "undefined") {
        useAuthStore.getState().logout();
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

/** Backend wraps all responses as { success, data?, meta? }. Use these to unwrap. */
export interface BackendResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  meta?: { page: number; limit: number; total: number; totalPages: number };
}

export function unwrap<T>(response: AxiosResponse<BackendResponse<T>>): T {
  const body = response.data;
  if (body?.success && "data" in body && body.data !== undefined) {
    return body.data as T;
  }
  return (body ?? response.data) as unknown as T;
}

export function unwrapPaginated<T>(
  response: AxiosResponse<BackendResponse<T[]>>
): { data: T[]; total: number; page: number; limit: number } {
  const body = response.data;
  if (body?.success && Array.isArray(body.data)) {
    return {
      data: body.data,
      total: body.meta?.total ?? body.data.length,
      page: body.meta?.page ?? 1,
      limit: body.meta?.limit ?? body.data.length,
    };
  }
  return { data: [], total: 0, page: 1, limit: 10 };
}
