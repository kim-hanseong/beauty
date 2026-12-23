import { createContext, useContext } from "react";

export type ToastStatus = "success" | "failure" | "error";
export type ToastPosition = "top" | "bottom";

interface ToastOptions {
  message: string;
  status: ToastStatus;
  position?: ToastPosition;
  duration?: number;
}

interface ToastContextType {
  showToast: (options: ToastOptions) => void;
}

export const ToastContext = createContext<ToastContextType | null>(null);

export const useToast = () => {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast는 ToastProvider 내부에서 사용해야 합니다.");
  }

  return context;
};
