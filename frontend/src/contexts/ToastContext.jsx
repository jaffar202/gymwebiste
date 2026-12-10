import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useTheme } from './ThemeContext.jsx';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const { isDark } = useTheme();

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((message, type = 'success', duration = 3800) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    if (duration > 0) {
      setTimeout(() => removeToast(id), duration);
    }
    return id;
  }, [removeToast]);

  const toast = useMemo(() => ({
    success: (msg, dur) => addToast(msg, 'success', dur),
    error: (msg, dur) => addToast(msg, 'error', dur),
    info: (msg, dur) => addToast(msg, 'info', dur),
  }), [addToast]);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      {/* Toast Viewport */}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      >
        {toasts.map((t) => {
          const isError = t.type === 'error';
          const isInfo = t.type === 'info';
          return (
            <div
              key={t.id}
              className={`pointer-events-auto flex items-start gap-3 px-4 py-3.5 rounded-xl backdrop-blur-xl border animate-page-enter ${
                isDark
                  ? 'bg-[#171C17]/95 shadow-[0_18px_40px_-10px_rgba(0,0,0,0.85)]'
                  : 'bg-white/95 shadow-[0_12px_32px_-8px_rgba(17,17,21,0.12)]'
              } ${
                isError
                  ? 'border-red-500/45'
                  : isInfo
                  ? 'border-[#292F29]'
                  : 'border-[#B6FF00]/45 shadow-[0_0_20px_rgba(182,255,0,0.12)]'
              }`}
            >
              {isError ? (
                <AlertCircle size={17} className="text-red-400 shrink-0 mt-0.5" />
              ) : isInfo ? (
                <Info size={17} className="text-[#A1A1AA] shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 size={17} className="text-[#B6FF00] shrink-0 mt-0.5" />
              )}
              <p className={`text-xs font-medium leading-relaxed flex-1 ${isDark ? 'text-white' : 'text-[#111115]'}`}>{t.message}</p>
              <button
                onClick={() => removeToast(t.id)}
                className="text-[#A1A1AA] hover:text-white transition-colors shrink-0 cursor-pointer"
                aria-label="Dismiss notification"
              >
                <X size={14} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      success: () => {},
      error: () => {},
      info: () => {},
    };
  }
  return ctx;
}
