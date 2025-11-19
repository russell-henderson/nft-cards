// Simple X icon component since we don't have lucide-react
function XIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  );
}

interface ErrorBannerProps {
  message: string;
  onClose?: () => void;
  onRetry?: () => void;
  variant?: 'network' | 'backend' | 'rate-limit' | 'default';
}

export default function ErrorBanner({ message, onClose, onRetry, variant = 'default' }: ErrorBannerProps) {
  const variantStyles = {
    network: {
      bg: 'bg-red-900/20',
      border: 'border-red-500/50',
      title: 'Network Error',
      titleColor: 'text-red-400',
      messageColor: 'text-red-300',
      icon: '⚠',
    },
    backend: {
      bg: 'bg-red-900/20',
      border: 'border-red-500/50',
      title: 'Archive Error',
      titleColor: 'text-red-400',
      messageColor: 'text-red-300',
      icon: '✗',
    },
    'rate-limit': {
      bg: 'bg-yellow-900/20',
      border: 'border-yellow-500/50',
      title: 'Rate Limited',
      titleColor: 'text-yellow-400',
      messageColor: 'text-yellow-300',
      icon: '⏱',
    },
    default: {
      bg: 'bg-red-900/20',
      border: 'border-red-500/50',
      title: 'Archive link lost',
      titleColor: 'text-red-400',
      messageColor: 'text-red-300',
      icon: '⚠',
    },
  };

  const style = variantStyles[variant];

  // Auto-detect rate limit from message
  const detectedVariant = message.includes('429') || message.toLowerCase().includes('rate limit') 
    ? 'rate-limit' 
    : message.toLowerCase().includes('network') || message.toLowerCase().includes('fetch')
    ? 'network'
    : variant;

  const finalStyle = variantStyles[detectedVariant];

  return (
    <div className={`${finalStyle.bg} border ${finalStyle.border} rounded-lg p-4 flex items-start gap-4`}>
      <div className="flex-1">
        <p className={`${finalStyle.titleColor} font-medium flex items-center gap-2`}>
          <span>{finalStyle.icon}</span>
          <span>{finalStyle.title}</span>
        </p>
        <p className={`${finalStyle.messageColor} text-sm mt-1`}>
          {detectedVariant === 'rate-limit' && !message.includes('Try again')
            ? `${message} Try again after a moment.`
            : message}
        </p>
      </div>
      <div className="flex gap-2">
        {onRetry && (
          <button
            onClick={onRetry}
            className={`px-3 py-1 text-sm ${finalStyle.bg} hover:opacity-80 ${finalStyle.messageColor} rounded transition focus:outline-none focus:ring-2 focus:ring-neon-primary`}
          >
            Retry
          </button>
        )}
        {onClose && (
          <button
            onClick={onClose}
            className={`${finalStyle.titleColor} hover:opacity-80 transition focus:outline-none focus:ring-2 focus:ring-neon-primary rounded`}
            aria-label="Close"
          >
            <XIcon size={20} />
          </button>
        )}
      </div>
    </div>
  );
}

