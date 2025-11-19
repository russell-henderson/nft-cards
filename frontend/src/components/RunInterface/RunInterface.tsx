import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { useRunState } from '../../hooks/useRunState';
import { Node } from '../../services/api';
import RunTopBar from './RunTopBar';
import NodePanel from './NodePanel';
import ChoiceList from './ChoiceList';
import ResultPanel from './ResultPanel';
import RunSummary from './RunSummary';
import LoadingState from '../common/LoadingState';
import ErrorBanner from '../common/ErrorBanner';
import { startRun } from '../../services/api';

export default function RunInterface() {
  const { runId } = useParams<{ runId: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  // Get initial node and mode from router state
  const initialNode = (location.state?.initialNode as Node) || null;
  const mode = (location.state?.mode as 'standard' | 'demo') || 'standard';
  const tokenId = (location.state?.tokenId as string) || null;

  const runState = useRunState(runId || '', initialNode, mode);

  const handleChoice = async (choiceId: string) => {
    runState.selectChoice(choiceId);
    // Immediately submit the choice
    await runState.submitChoice(choiceId);
  };

  const handleRestartWithSameArchivist = async () => {
    if (!runState.summary) return;

    try {
      const response = await startRun({
        tokenId: runState.summary.token_id,
        mode: 'standard',
      });

      navigate(`/play/run/${response.run_id}`, {
        state: {
          initialNode: response.node,
          mode: 'standard',
        },
        replace: true,
      });
    } catch (error) {
      console.error('Failed to restart run:', error);
    }
  };

  const handleChangeArchivist = () => {
    navigate('/play');
  };

  const handleViewProfile = () => {
    navigate('/profile');
  };

  // Loading state
  if (runState.status === 'init') {
    return (
      <div className="max-w-4xl mx-auto">
        <LoadingState message="Loading shard data..." />
      </div>
    );
  }

  // Error state
  if (runState.status === 'error') {
    return (
      <div className="max-w-4xl mx-auto">
        <ErrorBanner
          message={runState.error || 'An error occurred during the run'}
          onRetry={() => navigate('/play')}
        />
        <div className="mt-4 text-center">
          <button
            onClick={() => navigate('/play')}
            className="px-6 py-3 border-2 border-neon-primary text-neon-primary font-semibold rounded-lg hover:bg-neon-primary/10 transition"
          >
            Return to Archivist Selection
          </button>
        </div>
      </div>
    );
  }

  // Expired state
  if (runState.status === 'expired') {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-red-900/20 border-2 border-red-500/50 rounded-lg p-8 text-center">
          <h2 className="text-2xl font-bold mb-4 text-red-400">This shard has collapsed.</h2>
          <p className="text-gray-300 mb-6">
            The run has expired. Shards remain stable for 30 minutes.
          </p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={handleRestartWithSameArchivist}
              className="px-6 py-3 bg-neon-primary text-neon-dark font-semibold rounded-lg hover:bg-neon-primary/80 transition"
            >
              Start a new run with this Archivist
            </button>
            <button
              onClick={handleChangeArchivist}
              className="px-6 py-3 border-2 border-neon-primary text-neon-primary font-semibold rounded-lg hover:bg-neon-primary/10 transition"
            >
              Return to Archivist Selection
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Completed state - show summary
  if (runState.status === 'completed' && runState.summary) {
    return (
      <div className="max-w-4xl mx-auto">
        <RunSummary
          summary={runState.summary}
          onRunAgain={handleRestartWithSameArchivist}
          onChangeArchivist={handleChangeArchivist}
          onViewProfile={handleViewProfile}
          isDemo={mode === 'demo'}
        />
      </div>
    );
  }

  // In progress state - show node and choices
  if (
    runState.status === 'in_progress' ||
    runState.status === 'choice_pending' ||
    runState.status === 'resolving_choice'
  ) {
    if (!runState.currentNode) {
      return (
        <div className="max-w-4xl mx-auto">
          <LoadingState message="Loading node..." />
        </div>
      );
    }

    const canChoose = runState.status === 'in_progress';
    const resolvingChoiceId =
      runState.status === 'resolving_choice' && runState.lastResult
        ? runState.lastResult.choice_id
        : null;

    return (
      <div className="max-w-4xl mx-auto">
        <RunTopBar
          archivistInfo={tokenId ? { tokenId } : undefined}
          runId={runState.runId}
          mode={mode}
          status={runState.status}
          currentNodeIndex={runState.nodeHistory.length}
          totalNodes={runState.nodeHistory.length + 1} // Approximate
        />

        <div className="mt-6 space-y-6">
          <NodePanel node={runState.currentNode} status={runState.status} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="min-w-0">
              <h3 className="text-lg font-bold mb-4 text-neon-primary">Choose an Action</h3>
              <ChoiceList
                choices={runState.currentNode.choices}
                canChoose={canChoose}
                onChoose={handleChoice}
                resolvingChoiceId={resolvingChoiceId}
              />
            </div>

            <div className="min-w-0">
              <h3 className="text-lg font-bold mb-4 text-neon-primary">Outcome</h3>
              <ResultPanel result={runState.lastResult} status={runState.status} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

