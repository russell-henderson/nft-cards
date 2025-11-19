interface RunTopBarProps {
  archivistInfo?: {
    tokenId: string;
    order?: string;
    level?: number;
  };
  runId: string;
  mode: 'standard' | 'demo';
  status: string;
  currentNodeIndex?: number;
  totalNodes?: number;
}

export default function RunTopBar({
  archivistInfo,
  runId,
  mode,
  status,
  currentNodeIndex = 0,
  totalNodes = 0,
}: RunTopBarProps) {
  const integrityPercentage = totalNodes > 0 ? ((currentNodeIndex + 1) / totalNodes) * 100 : 0;

  return (
    <div className="bg-gray-800/50 border-b border-gray-700 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/* Archivist Info */}
          {archivistInfo && (
            <div className="flex items-center gap-2">
              {archivistInfo.order && (
                <span className="px-2 py-1 text-xs font-semibold bg-neon-primary/20 text-neon-primary rounded">
                  {archivistInfo.order}
                </span>
              )}
              <span className="text-gray-300">
                #{archivistInfo.tokenId}
                {archivistInfo.level && ` • Level ${archivistInfo.level}`}
              </span>
            </div>
          )}

          {/* Run ID */}
          <div className="text-sm text-gray-500">
            Run: {runId.slice(0, 8)}...
          </div>

          {/* Mode indicator */}
          {mode === 'demo' && (
            <span className="px-2 py-1 text-xs font-semibold bg-yellow-900/20 text-yellow-400 border border-yellow-500/50 rounded">
              DEMO
            </span>
          )}
        </div>

        {/* Integrity Bar */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">Integrity</span>
          <div className="w-32 bg-gray-700 rounded-full h-2">
            <div
              className="bg-neon-primary h-full rounded-full transition-all duration-300"
              style={{ width: `${integrityPercentage}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

