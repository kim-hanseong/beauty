"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";

import Toast from "./toast";
import { ToastContext } from "./toastContext";

import type { ToastPosition, ToastStatus } from "./toastContext";

interface ToastOptions {
  message: string;
  status: ToastStatus;
  position?: ToastPosition;
  duration?: number;
}

interface ToastData extends ToastOptions {
  id: number;
}

interface ToastProviderProps {
  children: ReactNode;
  position?: ToastPosition;
}

export default function ToastProvider({
  children,
  position = "top",
}: ToastProviderProps) {
  const [toast, setToast] = useState<ToastData | null>(null);

  const showToast = useCallback((options: ToastOptions) => {
    setToast({
      ...options,
      id: Date.now(),
    });
  }, []);

  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(() => {
      setToast(null);
    }, toast.duration ?? 2500);

    return () => window.clearTimeout(timer);
  }, [toast]);

  const toastPosition = toast?.position ?? position;

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      {toast && (
        <div key={toast.id} className={`toast-position-${toastPosition}`}>
          <Toast message={toast.message} status={toast.status} />
        </div>
      )}
    </ToastContext.Provider>
  );
}
