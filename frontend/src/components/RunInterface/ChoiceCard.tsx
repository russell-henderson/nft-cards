import { Choice } from '../../services/api';

interface ChoiceCardProps {
  choice: Choice;
  disabled: boolean;
  isResolving: boolean;
  onClick: () => void;
}

export default function ChoiceCard({
  choice,
  disabled,
  isResolving,
  onClick,
}: ChoiceCardProps) {
  const difficulty = choice.hints?.difficulty || 'unknown';
  const difficultyColors = {
    easy: 'text-green-400',
    normal: 'text-yellow-400',
    hard: 'text-red-400',
    extreme: 'text-red-600',
    unknown: 'text-gray-400',
  };

  const statRequirements = choice.requires_stats || [];

  return (
    <button
      onClick={onClick}
      disabled={disabled || isResolving}
      className={`
        w-full p-4 rounded-lg border-2 text-left transition-all duration-200
        ${disabled
          ? 'border-gray-700 bg-gray-800/30 opacity-50 cursor-not-allowed'
          : isResolving
          ? 'border-neon-primary bg-neon-primary/20 shadow-glow cursor-wait'
          : 'border-gray-700 bg-gray-800/50 hover:border-neon-primary hover:bg-neon-primary/10 hover:shadow-md hover:scale-[1.02] cursor-pointer focus:outline-none focus:ring-2 focus:ring-neon-primary focus:ring-offset-2'
        }
      `}
    >
      <div className="font-semibold text-white mb-2">{choice.label}</div>

      <div className="flex flex-wrap gap-2 text-xs">
        {statRequirements.length > 0 && (
          <div className="flex gap-1 items-center">
            <span className="text-gray-400">Requires:</span>
            {statRequirements.map((stat, index) => (
              <span
                key={index}
                className="px-2 py-0.5 bg-blue-900/30 text-blue-300 rounded"
              >
                {stat}
              </span>
            ))}
          </div>
        )}

        {difficulty !== 'unknown' && (
          <span className={`px-2 py-0.5 rounded ${difficultyColors[difficulty]}`}>
            {difficulty} difficulty
          </span>
        )}
      </div>

      {isResolving && (
        <div className="mt-3 flex items-center gap-2 text-sm text-neon-primary">
          <div className="w-4 h-4 border-2 border-neon-primary border-t-transparent rounded-full animate-spin" />
          <span>Resolving...</span>
        </div>
      )}
    </button>
  );
}

