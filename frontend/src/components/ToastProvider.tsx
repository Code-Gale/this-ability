
"use client";
import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';

interface Toast { id: number; message: string; type?: 'info'|'success'|'error'; }
interface ToastContextValue { push: (message: string, type?: Toast['type']) => void; }

const ToastContext = createContext<ToastContextValue | null>(null);
export function useToast() { const ctx = useContext(ToastContext); if (!ctx) throw new Error('ToastProvider missing'); return ctx; }

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const idRef = useRef(0);
  const push = useCallback((message: string, type: Toast['type']='info') => {
    idRef.current += 1;
    const id = idRef.current;
    setToasts(t => [...t, { id, message, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4000);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key==='Escape') setToasts([]); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-72">
        {toasts.map(t => (
          <div key={t.id} className={`text-sm rounded shadow px-3 py-2 border bg-white flex items-start gap-2 ${t.type==='success' ? 'border-green-400' : t.type==='error' ? 'border-red-400' : 'border-blue-300'}`}> 
            <span className={`font-medium ${t.type==='success'?'text-green-700': t.type==='error'?'text-red-700':'text-blue-700'}`}>{t.type?.toUpperCase()}</span>
            <p className="flex-1 text-gray-700">{t.message}</p>
            <button onClick={() => setToasts(x => x.filter(y => y.id !== t.id))} className="text-gray-400 hover:text-gray-600">×</button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};
