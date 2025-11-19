import { useAuth } from '../hooks/useAuth';
import { useProfile } from '../hooks/useProfile';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import LoadingState from '../components/common/LoadingState';
import ErrorBanner from '../components/common/ErrorBanner';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const navigate = useNavigate();
  const { isAuthenticated, walletAddress } = useAuth();
  const { profile, archivists, playerLevel, playerXp, recentRuns, items, isLoading, error, refresh } = useProfile();

  if (!isAuthenticated) {
    return (
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Your Profile</h1>
        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-8 text-center">
          <p className="text-gray-300 mb-4">Connect your wallet to view your profile</p>
          <ConnectButton />
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Your Profile</h1>
        <LoadingState message="Loading your profile from the Archive..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Your Profile</h1>
        <ErrorBanner message={error} onClose={() => refresh()} />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Player Summary Header */}
      <div className="mb-8">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-4xl font-bold mb-2 text-neon-primary">Archivist Dossier</h1>
            {walletAddress && (
              <p className="text-gray-400 text-sm font-mono">{walletAddress}</p>
            )}
          </div>
          <button
            onClick={() => refresh()}
            className="px-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg hover:bg-gray-700 transition text-sm"
          >
            Refresh Archive
          </button>
        </div>

        {/* Player Summary Stats */}
        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-neon-primary">Player Summary</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center p-4 bg-gray-900/50 rounded-lg border border-gray-700/50">
              <div className="text-sm text-gray-400 mb-2">Account Level</div>
              <div className="text-4xl font-bold text-neon-primary">{playerLevel}</div>
            </div>
            <div className="text-center p-4 bg-gray-900/50 rounded-lg border border-gray-700/50">
              <div className="text-sm text-gray-400 mb-2">Total XP</div>
              <div className="text-4xl font-bold text-white">{playerXp.toLocaleString()}</div>
            </div>
            <div className="text-center p-4 bg-gray-900/50 rounded-lg border border-gray-700/50">
              <div className="text-sm text-gray-400 mb-2">Archivists Owned</div>
              <div className="text-4xl font-bold text-neon-secondary">{archivists.length}</div>
            </div>
            <div className="text-center p-4 bg-gray-900/50 rounded-lg border border-gray-700/50">
              <div className="text-sm text-gray-400 mb-2">Runs Completed</div>
              <div className="text-4xl font-bold text-white">{recentRuns.length}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Archivists Grid */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-neon-primary">Your Archivists</h2>
        {archivists.length === 0 ? (
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-8 text-center">
            <p className="text-gray-300 mb-4">You don't have any Archivists yet.</p>
            <button
              onClick={() => navigate('/mint')}
              className="px-6 py-3 bg-neon-primary text-neon-dark font-semibold rounded-lg hover:bg-neon-primary/80 transition"
            >
              Recruit an Archivist
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {archivists.map((archivist) => (
              <div
                key={archivist.token_id}
                className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 hover:border-neon-primary transition cursor-pointer focus:outline-none focus:ring-2 focus:ring-neon-primary"
                onClick={() => navigate(`/archivists/${archivist.token_id}`)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate(`/archivists/${archivist.token_id}`);
                  }
                }}
                tabIndex={0}
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div className="text-sm text-neon-gray">Token #{archivist.token_id}</div>
                    <div className="text-lg font-semibold">Level {archivist.level}</div>
                  </div>
                  <div className="text-sm text-neon-gray">{archivist.xp} XP</div>
                </div>
                <div className="text-xs text-neon-gray mt-2">
                  {archivist.runs_played} run{archivist.runs_played !== 1 ? 's' : ''} played
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Runs Timeline */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-neon-primary">Recent Runs</h2>
        {recentRuns.length === 0 ? (
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-8 text-center">
            <p className="text-gray-300 mb-4">No runs completed yet.</p>
            <button
              onClick={() => navigate('/play')}
              className="px-6 py-3 bg-neon-primary text-neon-dark font-semibold rounded-lg hover:bg-neon-primary/80 transition"
            >
              Start a Run
            </button>
          </div>
        ) : (
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
            <div className="space-y-4">
              {recentRuns.map((run, index) => (
                <div
                  key={run.run_id}
                  className="relative pl-8 pb-4 border-l-2 border-gray-700 last:border-l-0 last:pb-0"
                >
                  {/* Timeline dot */}
                  <div className="absolute left-0 top-0 w-4 h-4 -translate-x-[9px] rounded-full bg-neon-primary border-2 border-neon-dark" />
                  
                  <div
                    className="bg-gray-900/50 border border-gray-700 rounded-lg p-4 hover:border-neon-primary/50 transition cursor-pointer focus:outline-none focus:ring-2 focus:ring-neon-primary"
                    onClick={() => navigate(`/play/run/${run.run_id}`)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        navigate(`/play/run/${run.run_id}`);
                      }
                    }}
                    tabIndex={0}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <div className="font-semibold text-white mb-1">Run #{run.run_id.slice(0, 8)}</div>
                        <div className="text-sm text-gray-400">
                          Archivist #{run.token_id} • {run.ended_at ? new Date(run.ended_at).toLocaleDateString() : new Date(run.started_at).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`px-3 py-1 rounded-lg text-sm font-semibold border ${
                          run.outcome === 'success'
                            ? 'bg-success/20 text-success border-success/30'
                            : run.outcome === 'partial_success'
                            ? 'bg-warning/20 text-warning border-warning/30'
                            : 'bg-failure/20 text-failure border-failure/30'
                        }`}>
                          {run.outcome === 'success' ? '✓ Success' : run.outcome === 'partial_success' ? '~ Partial' : '✗ Failure'}
                        </div>
                        {run.score !== undefined && (
                          <div className="text-sm text-neon-primary mt-1 font-semibold">Score: {run.score}</div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Items Inventory */}
      <div>
        <h2 className="text-2xl font-semibold mb-4 text-neon-primary">Items & Relics</h2>
        {items.length === 0 ? (
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-8 text-center">
            <p className="text-gray-300">No items collected yet. Complete runs to earn items!</p>
          </div>
        ) : (
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {items.map((item) => {
                const rarityStyles = {
                  common: {
                    border: 'border-gray-500',
                    bg: 'bg-gray-900/30',
                    text: 'text-gray-300',
                  },
                  uncommon: {
                    border: 'border-green-500',
                    bg: 'bg-green-900/20',
                    text: 'text-green-400',
                  },
                  rare: {
                    border: 'border-blue-500',
                    bg: 'bg-blue-900/20',
                    text: 'text-blue-400',
                  },
                  epic: {
                    border: 'border-purple-500',
                    bg: 'bg-purple-900/20',
                    text: 'text-purple-400',
                  },
                  legendary: {
                    border: 'border-yellow-500',
                    bg: 'bg-yellow-900/20',
                    text: 'text-yellow-400',
                  },
                };

                const style = rarityStyles[item.rarity as keyof typeof rarityStyles] || rarityStyles.common;

                return (
                  <div
                    key={item.id}
                    className={`border-2 rounded-lg p-4 text-center transition-all hover:scale-105 ${style.border} ${style.bg}`}
                  >
                    <div className={`text-sm font-semibold mb-2 ${style.text}`}>
                      {item.name}
                    </div>
                    <div className="text-xs text-gray-400 capitalize mb-1">{item.rarity}</div>
                    {item.quantity > 1 && (
                      <div className="text-xs text-gray-500">x{item.quantity}</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
