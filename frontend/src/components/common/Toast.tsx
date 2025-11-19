import { useEffect, useState } from 'react';

export type ToastType = 'success' | 'error' | 'info';

interface ToastProps {
  message: string;
  type?: ToastType;
  duration?: number;
  onClose?: () => void;
}

export default function Toast({ message, type = 'info', duration = 3000, onClose }: ToastProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(() => onClose?.(), 300); // Wait for fade out
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  const typeStyles = {
    success: {
      bg: 'bg-success/20',
      border: 'border-success/50',
      text: 'text-success',
      icon: '✓',
    },
    error: {
      bg: 'bg-failure/20',
      border: 'border-failure/50',
      text: 'text-failure',
      icon: '✗',
    },
    info: {
      bg: 'bg-neon-primary/20',
      border: 'border-neon-primary/50',
      text: 'text-neon-primary',
      icon: 'ℹ',
    },
  };

  const style = typeStyles[type];

  if (!isVisible) return null;

  return (
    <div
      className={`
        ${style.bg} border ${style.border} rounded-lg p-4 shadow-lg
        flex items-center gap-3 min-w-[300px] max-w-md
        transition-opacity duration-300
        ${isVisible ? 'opacity-100' : 'opacity-0'}
      `}
      role="alert"
    >
      <span className={`${style.text} text-lg`}>{style.icon}</span>
      <p className={`${style.text} text-sm flex-1`}>{message}</p>
      {onClose && (
        <button
          onClick={() => {
            setIsVisible(false);
            setTimeout(() => onClose(), 300);
          }}
          className={`${style.text} hover:opacity-80 transition focus:outline-none focus:ring-2 focus:ring-neon-primary rounded`}
          aria-label="Close"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      )}
    </div>
  );
}

// Toast Container Component
interface ToastContainerProps {
  toasts: Array<{ id: string; message: string; type?: ToastType }>;
  onRemove: (id: string) => void;
}

export function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-20 right-4 z-50 space-y-2">
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          onClose={() => onRemove(toast.id)}
        />
      ))}
    </div>
  );
}

