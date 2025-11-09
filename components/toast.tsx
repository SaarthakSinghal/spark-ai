"use client"

import { createContext, useContext, useState, useCallback, ReactNode } from "react"
import { logger } from "@/lib/logger"
import { X } from "lucide-react"
import { Button } from "./ui/button"

export type ToastType = "success" | "error" | "info" | "warning"

interface Toast {
  id: string
  type: ToastType
  title?: string
  message?: string
  duration?: number
}

interface ToastContextType {
  toasts: Toast[]
  addToast: (toast: Omit<Toast, "id">) => void
  removeToast: (id: string) => void
  clearAll: () => void
}

const ToastContext = createContext<ToastContextType | undefined>(undefined)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const addToast = useCallback((toast: Omit<Toast, "id">) => {
    const id = Math.random().toString(36).substring(2, 9)
    const newToast = { ...toast, id }
    setToasts((prev) => [...prev, newToast])

    logger.info(
      `Toast added: ${toast.title}`,
      { type: toast.type, message: toast.message },
      'ToastProvider'
    )

    // Auto remove after duration
    const duration = toast.duration ?? 5000
    if (duration > 0) {
      setTimeout(() => {
        removeToast(id)
      }, duration)
    }
  }, [])

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
    logger.debug(`Toast removed: ${id}`, undefined, 'ToastProvider')
  }, [])

  const clearAll = useCallback(() => {
    setToasts([])
    logger.info('All toasts cleared', undefined, 'ToastProvider')
  }, [])

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast, clearAll }}>
      {children}
      <ToastContainer />
    </ToastContext.Provider>
  )
}

function ToastContainer() {
  const { toasts, removeToast } = useToast()

  if (toasts.length === 0) return null

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onRemove={removeToast} />
      ))}
    </div>
  )
}

function ToastItem({ toast, onRemove }: { toast: Toast; onRemove: (id: string) => void }) {
  const getToastStyles = () => {
    switch (toast.type) {
      case "error":
        return "bg-red-50 border-red-200 text-red-900"
      case "success":
        return "bg-green-50 border-green-200 text-green-900"
      case "warning":
        return "bg-yellow-50 border-yellow-200 text-yellow-900"
      case "info":
        return "bg-blue-50 border-blue-200 text-blue-900"
      default:
        return "bg-white border-slate-200"
    }
  }

  return (
    <div className={`p-4 rounded-lg border shadow-lg ${getToastStyles()}`}>
      <div className="flex items-start gap-3">
        <div className="flex-1">
          <h4 className="font-semibold text-sm">{toast.title}</h4>
          {toast.message && <p className="text-sm mt-1 opacity-90">{toast.message}</p>}
        </div>
        <button
          onClick={() => onRemove(toast.id)}
          className="opacity-60 hover:opacity-100 transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error("useToast must be used within ToastProvider")
  }
  return context
}

// Export utility functions for easy use
export const createToast = {
  success: (title: string, message?: string) => ({ type: "success" as const, title, message }),
  error: (title: string, message?: string) => ({ type: "error" as const, title, message }),
  info: (title: string, message?: string) => ({ type: "info" as const, title, message }),
  warning: (title: string, message?: string) => ({ type: "warning" as const, title, message }),
}
