import { NodeResult } from '../../services/api';

interface ResultPanelProps {
  result: NodeResult | null;
  status: string;
}

export default function ResultPanel({ result, status }: ResultPanelProps) {
  if (!result) {
    return (
      <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
        <p className="text-gray-400 text-center">Choose an action to continue the run.</p>
      </div>
    );
  }

  const outcomeColors = {
    success: 'text-green-400 border-green-500/50 bg-green-900/20',
    partial_success: 'text-yellow-400 border-yellow-500/50 bg-yellow-900/20',
    failure: 'text-red-400 border-red-500/50 bg-red-900/20',
  };

  const outcomeTitles = {
    success: 'Success',
    partial_success: 'Partial Breach',
    failure: 'Failure',
  };

  const outcomeIcons = {
    success: '✓',
    partial_success: '~',
    failure: '✗',
  };

  return (
    <div
      className={`
        border-2 rounded-lg p-6 transition-opacity duration-300
        ${outcomeColors[result.result]}
      `}
    >
      {/* Header Row - Outcome Label */}
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-700/50">
        <div className="text-2xl">{outcomeIcons[result.result]}</div>
        <h3 className="text-xl font-bold">{outcomeTitles[result.result]}</h3>
      </div>

      {/* Middle Section - Stat Checks */}
      {result.stat_checks && result.stat_checks.length > 0 && (
        <div className="mb-6 space-y-3">
          <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">
            Stat Checks
          </h4>
          {result.stat_checks.map((check, index) => {
            // Calculate roll from value and difficulty
            const roll = check.passed
              ? check.difficulty - check.value
              : Math.max(1, check.difficulty - check.value - 5);
            const total = check.value + roll;

            return (
              <div
                key={index}
                className="bg-gray-900/50 rounded-lg p-3 text-sm border border-gray-700/30"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-300 capitalize font-medium">{check.stat}</span>
                  <span className={`flex items-center gap-1.5 ${check.passed ? 'text-success' : 'text-failure'}`}>
                    {check.passed ? (
                      <>
                        <span>✓</span>
                        <span className="font-semibold">Passed</span>
                      </>
                    ) : (
                      <>
                        <span>✗</span>
                        <span className="font-semibold">Failed</span>
                      </>
                    )}
                  </span>
                </div>
                <div className="text-gray-400 text-xs font-mono bg-gray-800/50 rounded px-2 py-1 mt-1">
                  Roll {roll} + {check.value} (stat) = {total} vs DC {check.difficulty}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Section - Narration */}
      <div className="border-t border-gray-700/50 pt-4">
        <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">
          Archive Log
        </h4>
        <div className="bg-gray-900/30 rounded-lg p-4 border border-gray-700/20">
          <p className="text-gray-200 leading-relaxed max-w-prose" style={{ maxWidth: '65ch' }}>
            {result.narration}
          </p>
        </div>
      </div>
    </div>
  );
}

