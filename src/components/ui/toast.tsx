"use client";

import { createContext, useCallback, useContext, useState, useRef, useEffect } from "react";

type ToastType = "error" | "success" | "info";

interface ToastMessage {
  id: number;
  type: ToastType;
  message: string;
}

interface ToastContextValue {
  toast: (message: string, type?: ToastType) => void;
  error: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

let nextId = 0;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [messages, setMessages] = useState<ToastMessage[]>([]);
  const timeoutRef = useRef<Record<number, ReturnType<typeof setTimeout>>>({});

  const remove = useCallback((id: number) => {
    setMessages((prev) => prev.filter((m) => m.id !== id));
    if (timeoutRef.current[id]) {
      clearTimeout(timeoutRef.current[id]);
      delete timeoutRef.current[id];
    }
  }, []);

  const add = useCallback((message: string, type: ToastType = "info") => {
    const id = ++nextId;
    setMessages((prev) => [...prev, { id, type, message }]);
    const t = setTimeout(() => remove(id), 5000);
    timeoutRef.current[id] = t;
    return () => clearTimeout(t);
  }, [remove]);

  useEffect(() => {
    return () => {
      Object.values(timeoutRef.current).forEach(clearTimeout);
    };
  }, []);

  const toast = useCallback((message: string, type?: ToastType) => {
    add(message, type ?? "info");
  }, [add]);

  const error = useCallback((message: string) => {
    add(message, "error");
  }, [add]);

  return (
    <ToastContext.Provider value={{ toast, error }}>
      {children}
      <div
        className="pointer-events-none fixed bottom-0 left-0 right-0 z-[100] flex flex-col items-center gap-2 p-4"
        aria-live="polite"
      >
        {messages.map((m) => (
          <div
            key={m.id}
            className={`pointer-events-auto w-full max-w-sm rounded-xl border px-4 py-3 text-sm shadow-[var(--shadow-soft-lg)] ${
              m.type === "error"
                ? "border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950/90 dark:text-red-200"
                : m.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/90 dark:text-emerald-200"
                  : "border-border bg-surface text-foreground"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <p>{m.message}</p>
              <button
                type="button"
                onClick={() => remove(m.id)}
                className="shrink-0 rounded p-0.5 opacity-70 hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
                aria-label="Dismiss"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      toast: (message: string) => {},
      error: (message: string) => {},
    };
  }
  return ctx;
}
