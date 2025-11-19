import { useState, useCallback, useEffect } from 'react';
import { submitChoice, getRun, Node, NodeResult, RunSummaryPayload, ApiError } from '../services/api';

type RunStatus = 'init' | 'in_progress' | 'choice_pending' | 'resolving_choice' | 'completed' | 'expired' | 'error';

interface RunState {
  runId: string;
  status: RunStatus;
  currentNode: Node | null;
  nodeHistory: Array<{ node: Node; result: NodeResult | null }>;
  lastResult: NodeResult | null;
  summary: RunSummaryPayload | null;
  error: string | null;
}

interface UseRunStateReturn extends RunState {
  selectChoice: (choiceId: string) => void;
  submitChoice: (choiceId: string) => Promise<void>;
  restartWithSameArchivist: () => Promise<void>;
  resetToPlay: () => void;
}

export function useRunState(
  initialRunId: string,
  initialNode: Node | null,
  mode: 'standard' | 'demo'
): UseRunStateReturn {
  const [state, setState] = useState<RunState>({
    runId: initialRunId,
    status: initialNode ? 'in_progress' : 'init',
    currentNode: initialNode,
    nodeHistory: [],
    lastResult: null,
    summary: null,
    error: null,
  });

  // Load run if no initial node provided
  useEffect(() => {
    if (!initialNode && state.status === 'init') {
      getRun(initialRunId, true)
        .then((runData) => {
          // If run is completed, load summary
          if (runData.state === 'completed' && runData.summary) {
            setState((prev) => ({
              ...prev,
              status: 'completed',
              summary: runData.summary!,
            }));
          } else {
            // For in-progress runs, we'd need to reconstruct current node
            // For now, set error if we can't get initial node
            setState((prev) => ({
              ...prev,
              status: 'error',
              error: 'Could not load run state',
            }));
          }
        })
        .catch((err: ApiError) => {
          setState((prev) => ({
            ...prev,
            status: 'error',
            error: err.message || 'Failed to load run',
          }));
        });
    }
  }, [initialNode, initialRunId, state.status]);

  const handleSelectChoice = useCallback((choiceId: string) => {
    setState((prev) => {
      if (prev.status !== 'in_progress') {
        return prev;
      }
      return {
        ...prev,
        status: 'choice_pending',
      };
    });
  }, []);

  const handleSubmitChoice = useCallback(
    async (choiceId: string) => {
      if (state.status !== 'in_progress' && state.status !== 'choice_pending') {
        return;
      }

      setState((prev) => ({
        ...prev,
        status: 'resolving_choice',
      }));

      try {
        const response = await submitChoice({
          runId: state.runId,
          choiceId,
        });

        // Update with result
        const newResult = response.node_result;
        const currentNode = state.currentNode;

        setState((prev) => {
          const updatedHistory = [
            ...prev.nodeHistory,
            {
              node: currentNode!,
              result: newResult,
            },
          ];

          // Check if run is complete
          if (response.summary) {
            return {
              ...prev,
              status: 'completed',
              lastResult: newResult,
              nodeHistory: updatedHistory,
              summary: response.summary,
            };
          } else if (response.next_node) {
            return {
              ...prev,
              status: 'in_progress',
              currentNode: response.next_node,
              lastResult: newResult,
              nodeHistory: updatedHistory,
            };
          } else {
            // If state is completed but no summary, mark as completed anyway
            if (response.state === 'completed') {
              return {
                ...prev,
                status: 'completed',
                lastResult: newResult,
                nodeHistory: updatedHistory,
              };
            }
            return {
              ...prev,
              status: 'error',
              error: 'Unexpected run response',
            };
          }
        });
      } catch (err: any) {
        if (err.code === 'RUN_EXPIRED') {
          setState((prev) => ({
            ...prev,
            status: 'expired',
            error: err.message,
          }));
        } else {
          setState((prev) => ({
            ...prev,
            status: 'error',
            error: err.message || 'Choice could not be resolved',
          }));
        }
      }
    },
    [state.runId, state.status, state.currentNode]
  );

  const handleRestartWithSameArchivist = useCallback(async () => {
    // This will be handled by the parent component
    // since we need to call startRun again
    throw new Error('restartWithSameArchivist must be handled by parent component');
  }, []);

  const handleResetToPlay = useCallback(() => {
    // This will be handled by navigation
    setState({
      runId: '',
      status: 'init',
      currentNode: null,
      nodeHistory: [],
      lastResult: null,
      summary: null,
      error: null,
    });
  }, []);

  return {
    ...state,
    selectChoice: handleSelectChoice,
    submitChoice: handleSubmitChoice,
    restartWithSameArchivist: handleRestartWithSameArchivist,
    resetToPlay: handleResetToPlay,
  };
}

