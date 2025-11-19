import { Link } from 'react-router-dom';

interface RunModePanelProps {
  mode: 'standard' | 'demo';
  onModeChange: (mode: 'standard' | 'demo') => void;
  isAuthenticated: boolean;
  hasArchivists: boolean;
}

export default function RunModePanel({
  mode,
  onModeChange,
  isAuthenticated,
  hasArchivists,
}: RunModePanelProps) {
  const canUseStandard = isAuthenticated && hasArchivists;
  const shouldRecommendDemo = !isAuthenticated || !hasArchivists;

  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
      <h3 className="text-xl font-bold mb-4 text-neon-primary">Select Run Mode</h3>

      <div className="space-y-4 mb-6">
        {/* Standard Mode Block */}
        <button
          onClick={() => onModeChange('standard')}
          disabled={!canUseStandard}
          className={`
            w-full p-4 rounded-lg border-2 text-left transition-all
            ${mode === 'standard'
              ? 'border-neon-primary bg-neon-primary/10 shadow-glow'
              : canUseStandard
              ? 'border-gray-700 bg-gray-800/50 hover:border-neon-primary/50 hover:bg-neon-primary/5'
              : 'border-gray-700/50 bg-gray-800/30 opacity-60 cursor-not-allowed'
            }
          `}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="font-semibold text-white text-lg">Standard Run</div>
            {mode === 'standard' && (
              <span className="text-neon-primary text-sm">Selected</span>
            )}
          </div>
          <div className="text-sm text-gray-400 mb-3">
            Uses your owned Archivists and saves permanent progress
          </div>
          <ul className="text-xs text-gray-500 space-y-1 list-disc list-inside">
            <li>Progress counts toward Archivist levels</li>
            <li>Items are saved to your inventory</li>
            <li>XP and achievements are permanent</li>
            <li>Requires wallet connection and sign in</li>
          </ul>
        </button>

        {/* Demo Mode Block */}
        <button
          onClick={() => onModeChange('demo')}
          className={`
            w-full p-4 rounded-lg border-2 text-left transition-all
            ${mode === 'demo'
              ? 'border-neon-primary bg-neon-primary/10 shadow-glow'
              : 'border-gray-700 bg-gray-800/50 hover:border-neon-primary/50 hover:bg-neon-primary/5'
            }
            ${shouldRecommendDemo ? 'ring-2 ring-warning/50' : ''}
          `}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="font-semibold text-white text-lg">Demo Run</div>
            {mode === 'demo' && (
              <span className="text-neon-primary text-sm">Selected</span>
            )}
            {shouldRecommendDemo && (
              <span className="text-warning text-xs font-semibold">Recommended</span>
            )}
          </div>
          <div className="text-sm text-gray-400 mb-3">
            Try the game with a loaner Archivist, no wallet required
          </div>
          <ul className="text-xs text-gray-500 space-y-1 list-disc list-inside">
            <li>No wallet connection needed</li>
            <li>No permanent progress saved</li>
            <li>Perfect for trying the game</li>
            <li>No XP, items, or achievements</li>
          </ul>
        </button>
      </div>

      {/* Status Messages */}
      {!isAuthenticated && (
        <div className="bg-blue-900/20 border border-blue-500/50 rounded-lg p-4 mb-4">
          <p className="text-sm text-blue-300 font-medium mb-1">Not Signed In</p>
          <p className="text-xs text-blue-400">
            Sign in to use real Archivists and save your progress.
          </p>
        </div>
      )}

      {isAuthenticated && !hasArchivists && (
        <div className="bg-yellow-900/20 border border-yellow-500/50 rounded-lg p-4 mb-4">
          <p className="text-sm text-yellow-300 font-medium mb-2">
            No Archivists Owned
          </p>
          <p className="text-xs text-yellow-400 mb-3">
            You have no Archivists yet. Try a demo or recruit one!
          </p>
          <Link
            to="/mint"
            className="inline-block px-4 py-2 bg-neon-primary text-neon-dark font-semibold rounded-lg hover:bg-neon-primary/80 transition text-sm"
          >
            Go to Mint
          </Link>
        </div>
      )}

      {/* Primary CTA Hint */}
      <div className="mt-6 pt-4 border-t border-gray-700/50">
        {canUseStandard && mode === 'standard' && (
          <div className="text-sm text-neon-primary font-semibold text-center">
            Ready to enter the shard
          </div>
        )}
        {mode === 'demo' && (
          <div className="text-sm text-neon-primary font-semibold text-center">
            Ready to run demo
          </div>
        )}
      </div>
    </div>
  );
}

