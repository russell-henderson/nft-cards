interface LoadingStateProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function LoadingState({ message, size = 'md' }: LoadingStateProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  const defaultMessage = message || 'Syncing with archives...';

  return (
    <div className="flex flex-col items-center justify-center p-8">
      <div
        className={`${sizeClasses[size]} border-4 border-neon-primary border-t-transparent rounded-full animate-spin`}
        aria-label="Loading"
      />
      {defaultMessage && (
        <p className="mt-4 text-gray-400 text-sm text-center max-w-md">
          {defaultMessage}
        </p>
      )}
    </div>
  );
}

