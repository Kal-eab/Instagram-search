"use client";

import { createContext, useContext, useState, useCallback } from "react";

const ToastContext = createContext({ toast: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const toast = useCallback((message, type = "success") => {
    const id =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random()}`;
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => {
      setToasts((t) => t.filter((x) => x.id !== id));
    }, 2600);
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`animate-fadeIn flex items-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium shadow-lg backdrop-blur ${
              t.type === "error"
                ? "border-red-500/40 bg-red-500/15 text-red-200"
                : "border-lime/40 bg-lime/15 text-lime"
            }`}
          >
            <span aria-hidden>{t.type === "error" ? "⚠️" : "✓"}</span>
            <span className="text-neutral-100">{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
