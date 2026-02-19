'use client';

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  duration?: number;
}

let toastId = 0;
let listeners: ((toast: Toast | null) => void)[] = [];

export function showToast(message: string, type: 'success' | 'error' | 'info' | 'warning' = 'info', duration = 3000) {
  const id = String(toastId++);
  const toast: Toast = { id, message, type, duration };
  
  listeners.forEach(listener => listener(toast));
  
  if (duration > 0) {
    setTimeout(() => {
      listeners.forEach(listener => listener(null));
    }, duration);
  }
}

export function useToast() {
  const [toast, setToast] = useState<Toast | null>(null);

  useEffect(() => {
    const handler = (newToast: Toast | null) => setToast(newToast);
    listeners.push(handler);
    return () => {
      listeners = listeners.filter(l => l !== handler);
    };
  }, []);

  return toast;
}

export function ToastContainer() {
  const toast = useToast();

  if (!toast) return null;

  const bgColor = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    info: 'bg-blue-500',
    warning: 'bg-yellow-500',
  }[toast.type];

  return (
    <div className="fixed bottom-4 right-4 z-50 animate-in fade-in slide-in-from-bottom-4">
      <div className={`${bgColor} text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-3`}>
        <span>{toast.message}</span>
        <button
          onClick={() => listeners.forEach(l => l(null))}
          className="ml-2 hover:opacity-80"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
