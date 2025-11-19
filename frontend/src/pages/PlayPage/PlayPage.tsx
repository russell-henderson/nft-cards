import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useProfile } from '../../hooks/useProfile';
import { startRun } from '../../services/api';
import ArchivistGrid from './ArchivistGrid';
import RunModePanel from './RunModePanel';
import LoadingState from '../../components/common/LoadingState';
import ErrorBanner from '../../components/common/ErrorBanner';

type Status = 'loading' | 'no_archivists' | 'ready' | 'error';
type StartRunStatus = 'idle' | 'starting' | 'error';

export default function PlayPage() {
  const navigate = useNavigate();
  const { isAuthenticated, login } = useAuth();
  const { archivists, isLoading: profileLoading, error: profileError, refresh } = useProfile();
  const [status, setStatus] = useState<Status>('loading');
  const [selectedArchivistId, setSelectedArchivistId] = useState<string | null>(null);
  const [runMode, setRunMode] = useState<'standard' | 'demo'>('demo');
  const [startRunStatus, setStartRunStatus] = useState<StartRunStatus>('idle');
  const [error, setError] = useState<string | null>(null);

  // Update status based on profile loading and archivists
  useEffect(() => {
    if (profileLoading) {
      setStatus('loading');
      return;
    }

    if (profileError) {
      setStatus('error');
      setError(profileError);
      return;
    }

    if (archivists.length === 0 && isAuthenticated) {
      setStatus('no_archivists');
    } else if (archivists.length > 0) {
      setStatus('ready');
    } else {
      setStatus('no_archivists');
    }
  }, [profileLoading, profileError, archivists.length, isAuthenticated]);

  // Auto-select first archivist if available
  useEffect(() => {
    if (status === 'ready' && archivists.length > 0 && !selectedArchivistId) {
      setSelectedArchivistId(archivists[0].token_id);
    }
  }, [status, archivists, selectedArchivistId]);

  const handleEnterShard = async () => {
    if (runMode !== 'standard' || !selectedArchivistId || !isAuthenticated) {
      return;
    }

    setStartRunStatus('starting');
    setError(null);

    try {
      const response = await startRun({
        tokenId: selectedArchivistId,
        mode: 'standard',
      });

      // Navigate to RunInterface with runId and initialNode
      navigate(`/play/run/${response.run_id}`, {
        state: {
          initialNode: response.node,
          mode: 'standard',
          tokenId: selectedArchivistId,
        },
      });
    } catch (err: any) {
      setStartRunStatus('error');
      if (err.code === 'OWNERSHIP_CHECK_FAILED') {
        setError('You no longer own this Archivist. Please refresh your profile.');
        refresh();
      } else if (err.code === 'RATE_LIMITED') {
        setError('Shard servers are overloaded. Try again in a moment.');
      } else {
        setError(err.message || 'Failed to start run. Please try again.');
      }
    }
  };

  const handleRunDemo = async () => {
    setStartRunStatus('starting');
    setError(null);

    try {
      const response = await startRun({
        mode: 'demo',
      });

      // Navigate to RunInterface with demo mode
      navigate(`/play/run/${response.run_id}`, {
        state: {
          initialNode: response.node,
          mode: 'demo',
        },
      });
    } catch (err: any) {
      setStartRunStatus('error');
      setError(err.message || 'Failed to start demo run. Please try again.');
    }
  };

  const handleArchivistSelect = (tokenId: string) => {
    setSelectedArchivistId(tokenId);
  };

  if (status === 'loading') {
    return (
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Choose your Archivist</h1>
        <LoadingState message="Loading Archivists from the Archive..." />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-2">Choose your Archivist</h1>
      <p className="text-gray-400 mb-6">Select an Archivist to begin an Archive Run</p>

      {error && (
        <div className="mb-6">
          <ErrorBanner message={error} onClose={() => setError(null)} />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content area */}
        <div className="lg:col-span-2">
          {status === 'no_archivists' && isAuthenticated && (
            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-8 text-center">
              <p className="text-gray-300 mb-4">
                You have no Archivists yet. You can run a Demo or recruit one on the Mint page.
              </p>
              <div className="flex gap-4 justify-center">
                <button
                  onClick={handleRunDemo}
                  disabled={startRunStatus === 'starting'}
                  className="px-6 py-3 bg-neon-primary text-neon-dark font-semibold rounded-lg hover:bg-neon-primary/80 transition disabled:opacity-50"
                >
                  {startRunStatus === 'starting' ? 'Starting...' : 'Run Demo'}
                </button>
                <a
                  href="/mint"
                  className="px-6 py-3 border-2 border-neon-primary text-neon-primary font-semibold rounded-lg hover:bg-neon-primary/10 transition"
                >
                  Go to Mint
                </a>
              </div>
            </div>
          )}

          {status === 'no_archivists' && !isAuthenticated && (
            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-8 text-center">
              <p className="text-gray-300 mb-4">
                Sign in to use real Archivists or run a Demo without sign in.
              </p>
              <div className="flex gap-4 justify-center">
                <button
                  onClick={handleRunDemo}
                  disabled={startRunStatus === 'starting'}
                  className="px-6 py-3 bg-neon-primary text-neon-dark font-semibold rounded-lg hover:bg-neon-primary/80 transition disabled:opacity-50"
                >
                  {startRunStatus === 'starting' ? 'Starting...' : 'Run Demo'}
                </button>
                <button
                  onClick={login}
                  className="px-6 py-3 border-2 border-neon-primary text-neon-primary font-semibold rounded-lg hover:bg-neon-primary/10 transition"
                >
                  Sign In
                </button>
              </div>
            </div>
          )}

          {status === 'ready' && (
            <>
              <ArchivistGrid
                archivists={archivists}
                selectedId={selectedArchivistId}
                onSelect={handleArchivistSelect}
              />

              {selectedArchivistId && (
                <div className="mt-6">
                  <button
                    onClick={handleEnterShard}
                    disabled={startRunStatus === 'starting' || runMode !== 'standard'}
                    className="w-full px-6 py-4 bg-neon-primary text-neon-dark font-bold text-lg rounded-lg hover:bg-neon-primary/80 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {startRunStatus === 'starting' ? 'Connecting to shard...' : 'Enter Shard'}
                  </button>
                </div>
              )}

              {runMode === 'demo' && (
                <div className="mt-6">
                  <button
                    onClick={handleRunDemo}
                    disabled={startRunStatus === 'starting'}
                    className="w-full px-6 py-4 border-2 border-neon-primary text-neon-primary font-bold text-lg rounded-lg hover:bg-neon-primary/10 transition disabled:opacity-50"
                  >
                    {startRunStatus === 'starting' ? 'Starting demo...' : 'Run Demo'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Side panel */}
        <div className="space-y-6">
          {/* Archivist Detail Panel */}
          {selectedArchivistId && status === 'ready' && (() => {
            const selectedArchivist = archivists.find(a => a.token_id === selectedArchivistId);
            if (!selectedArchivist) return null;

            const stats = selectedArchivist.stats || {
              focus: 10,
              resolve: 10,
              glitch_control: 10,
            };

            return (
              <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
                <h3 className="text-xl font-bold mb-4 text-neon-primary">Archivist Details</h3>
                
                <div className="space-y-4">
                  <div>
                    <div className="text-sm text-gray-400 mb-1">Archivist ID</div>
                    <div className="text-lg font-mono text-white">#{selectedArchivist.token_id}</div>
                  </div>

                  {selectedArchivist.order && (
                    <div>
                      <div className="text-sm text-gray-400 mb-1">Order</div>
                      <div className="text-lg font-semibold text-neon-primary">{selectedArchivist.order}</div>
                    </div>
                  )}

                  <div>
                    <div className="text-sm text-gray-400 mb-1">Level & XP</div>
                    <div className="text-lg font-semibold text-white">
                      Level {selectedArchivist.level} • {selectedArchivist.xp} XP
                    </div>
                  </div>

                  <div>
                    <div className="text-sm text-gray-400 mb-2">Stats</div>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="text-center p-2 bg-gray-900/50 rounded">
                        <div className="text-xs text-gray-400 mb-1">Focus</div>
                        <div className="text-lg font-bold text-neon-primary">{stats.focus}</div>
                      </div>
                      <div className="text-center p-2 bg-gray-900/50 rounded">
                        <div className="text-xs text-gray-400 mb-1">Resolve</div>
                        <div className="text-lg font-bold text-neon-secondary">{stats.resolve}</div>
                      </div>
                      <div className="text-center p-2 bg-gray-900/50 rounded">
                        <div className="text-xs text-gray-400 mb-1">Glitch</div>
                        <div className="text-lg font-bold text-neon-accent">{stats.glitch_control}</div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-gray-700/50">
                    <p className="text-xs text-gray-500 italic">
                      A skilled Archivist ready to descend into corrupted shards and preserve the truth.
                    </p>
                  </div>
                </div>
              </div>
            );
          })()}

          <RunModePanel
            mode={runMode}
            onModeChange={setRunMode}
            isAuthenticated={isAuthenticated}
            hasArchivists={archivists.length > 0}
          />
        </div>
      </div>
    </div>
  );
}

