import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getArchivist } from '../services/api';
import LoadingState from './common/LoadingState';
import ErrorBanner from './common/ErrorBanner';
import StatBar from './common/StatBar';

export default function ArchivistDetail() {
  const { tokenId } = useParams<{ tokenId: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [archivist, setArchivist] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!tokenId || !isAuthenticated) {
      setError('Token ID required');
      setIsLoading(false);
      return;
    }

    const fetchArchivist = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await getArchivist(tokenId);
        setArchivist(data);
      } catch (err: any) {
        setError(err.message || 'Failed to load Archivist');
      } finally {
        setIsLoading(false);
      }
    };

    fetchArchivist();
  }, [tokenId, isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="max-w-4xl mx-auto">
        <ErrorBanner message="Please connect your wallet to view Archivist details" />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto">
        <LoadingState message="Loading Archivist from the Archive..." />
      </div>
    );
  }

  if (error || !archivist) {
    return (
      <div className="max-w-4xl mx-auto">
        <ErrorBanner message={error || 'Archivist not found'} onClose={() => navigate('/profile')} />
        <button
          onClick={() => navigate('/profile')}
          className="mt-4 px-4 py-2 bg-gray-700 rounded hover:bg-gray-600 transition"
        >
          Back to Profile
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <button
          onClick={() => navigate('/profile')}
          className="text-neon-primary hover:text-neon-secondary transition mb-4 focus:outline-none focus:ring-2 focus:ring-neon-primary rounded"
        >
          ← Back to Profile
        </button>
        <h1 className="text-3xl font-bold mb-2">Archivist #{archivist.token_id}</h1>
        <p className="text-neon-gray">Owner: {archivist.owner_address.slice(0, 6)}...{archivist.owner_address.slice(-4)}</p>
      </div>

      {/* Level and XP */}
      <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6 mb-6">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-sm text-neon-gray">Level</div>
            <div className="text-3xl font-bold">{archivist.level}</div>
          </div>
          <div>
            <div className="text-sm text-neon-gray">Total XP</div>
            <div className="text-3xl font-bold">{archivist.xp.toLocaleString()}</div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Stats</h2>
        <div className="space-y-4">
          <StatBar label="Focus" value={archivist.stats.focus} max={18} />
          <StatBar label="Resolve" value={archivist.stats.resolve} max={18} />
          <StatBar label="Glitch Control" value={archivist.stats.glitch_control} max={18} />
          <div className="flex justify-between items-center">
            <span className="text-neon-gray">Link Capacity</span>
            <span className="text-lg font-semibold">{archivist.stats.link_capacity} / 4</span>
          </div>
        </div>
      </div>

      {/* Equipped Items */}
      <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Equipped Items</h2>
        {archivist.equipped_items.length === 0 ? (
          <p className="text-neon-gray">No items equipped</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {archivist.equipped_items.map((item: any) => (
              <div
                key={item.item_id}
                className="bg-gray-700/50 border border-gray-600 rounded-lg p-4 text-center"
              >
                <div className={`text-sm font-semibold mb-2 ${
                  item.rarity === 'legendary'
                    ? 'text-yellow-400'
                    : item.rarity === 'epic'
                    ? 'text-purple-400'
                    : item.rarity === 'rare'
                    ? 'text-blue-400'
                    : item.rarity === 'uncommon'
                    ? 'text-green-400'
                    : 'text-neon-gray'
                }`}>
                  {item.name}
                </div>
                <div className="text-xs text-neon-gray capitalize">{item.rarity}</div>
                {item.slot && (
                  <div className="text-xs text-neon-gray mt-1">Slot: {item.slot}</div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Runs */}
      <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Recent Runs</h2>
        {archivist.recent_runs.length === 0 ? (
          <p className="text-neon-gray">No runs completed yet</p>
        ) : (
          <div className="space-y-3">
            {archivist.recent_runs.map((run: any) => (
              <div
                key={run.run_id}
                className="bg-gray-700/50 border border-gray-600 rounded-lg p-4 hover:border-neon-primary transition cursor-pointer focus:outline-none focus:ring-2 focus:ring-neon-primary"
                onClick={() => navigate(`/play/run/${run.run_id}`)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate(`/play/run/${run.run_id}`);
                  }
                }}
                tabIndex={0}
              >
                <div className="flex justify-between items-center">
                  <div>
                    <div className="font-semibold">Run #{run.run_id.slice(0, 8)}</div>
                    {run.ended_at && (
                      <div className="text-sm text-neon-gray">
                        {new Date(run.ended_at).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    <div className={`px-3 py-1 rounded text-sm font-semibold ${
                      run.outcome === 'success'
                        ? 'bg-green-500/20 text-green-400'
                        : run.outcome === 'partial_success'
                        ? 'bg-yellow-500/20 text-yellow-400'
                        : 'bg-red-500/20 text-red-400'
                    }`}>
                      {run.outcome === 'success' ? 'Success' : run.outcome === 'partial_success' ? 'Partial' : 'Failure'}
                    </div>
                    {run.score !== undefined && (
                      <div className="text-sm text-neon-gray mt-1">Score: {run.score}</div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

