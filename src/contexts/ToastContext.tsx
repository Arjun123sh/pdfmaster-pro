"use client";

import * as React from "react";
import { ToastContainer, Toast, ToastType } from "@/components/ui/Toast";
import { generateId } from "@/lib/utils";

interface ToastContextType {
  toasts: Toast[];
  showToast: (type: ToastType, title: string, message?: string, duration?: number) => void;
  showSuccess: (title: string, message?: string) => void;
  showError: (title: string, message?: string) => void;
  showInfo: (title: string, message?: string) => void;
  showWarning: (title: string, message?: string) => void;
  dismissToast: (id: string) => void;
  dismissAll: () => void;
}

const ToastContext = React.createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<Toast[]>([]);

  const dismissToast = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const dismissAll = React.useCallback(() => {
    setToasts([]);
  }, []);

  const showToast = React.useCallback(
    (type: ToastType, title: string, message?: string, duration?: number) => {
      const id = generateId();
      const toast: Toast = { id, type, title, message, duration };
      setToasts((prev) => [...prev, toast]);
    },
    []
  );

  const showSuccess = React.useCallback(
    (title: string, message?: string) => showToast("success", title, message),
    [showToast]
  );

  const showError = React.useCallback(
    (title: string, message?: string) => showToast("error", title, message, 7000),
    [showToast]
  );

  const showInfo = React.useCallback(
    (title: string, message?: string) => showToast("info", title, message),
    [showToast]
  );

  const showWarning = React.useCallback(
    (title: string, message?: string) => showToast("warning", title, message),
    [showToast]
  );

  return (
    <ToastContext.Provider
      value={{
        toasts,
        showToast,
        showSuccess,
        showError,
        showInfo,
        showWarning,
        dismissToast,
        dismissAll,
      }}
    >
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = React.useContext(ToastContext);
  if (context === undefined) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}
