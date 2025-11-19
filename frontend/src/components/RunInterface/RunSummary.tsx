import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RunSummaryPayload } from '../../services/api';

interface RunSummaryProps {
  summary: RunSummaryPayload;
  onRunAgain?: () => void;
  onChangeArchivist?: () => void;
  onViewProfile?: () => void;
  isDemo?: boolean;
}

// Level thresholds from GAME_DESIGN.md
const LEVEL_THRESHOLDS = [0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200];

function AnimatedXPBar({ 
  levelBefore, 
  levelAfter, 
  xpGained, 
  currentXP 
}: { 
  levelBefore: number; 
  levelAfter: number; 
  xpGained: number;
  currentXP: number;
}) {
  const [animatedProgress, setAnimatedProgress] = useState(0);

  useEffect(() => {
    // Calculate XP ranges
    const xpAtLevelBefore = LEVEL_THRESHOLDS[levelBefore - 1] || 0;
    const xpAtLevelAfter = LEVEL_THRESHOLDS[levelAfter - 1] || 0;
    const xpAtNextLevel = LEVEL_THRESHOLDS[levelAfter] || 3200;

    // Calculate progress percentage for current level
    const progressBefore = levelBefore === levelAfter 
      ? ((currentXP - xpGained - xpAtLevelBefore) / (xpAtNextLevel - xpAtLevelBefore)) * 100
      : 0;
    const progressAfter = ((currentXP - xpAtLevelAfter) / (xpAtNextLevel - xpAtLevelAfter)) * 100;

    // Animate from before to after
    setAnimatedProgress(progressBefore);
    const timer = setTimeout(() => {
      setAnimatedProgress(progressAfter);
    }, 100);

    return () => clearTimeout(timer);
  }, [levelBefore, levelAfter, xpGained, currentXP]);

  const xpAtLevelAfter = LEVEL_THRESHOLDS[levelAfter - 1] || 0;
  const xpAtNextLevel = LEVEL_THRESHOLDS[levelAfter] || 3200;
  const xpNeededForNext = xpAtNextLevel - xpAtLevelAfter;
  const xpIntoCurrent = currentXP - xpAtLevelAfter;

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="text-gray-400">Level {levelAfter} Progress</span>
        <span className="text-neon-primary">
          {xpIntoCurrent} / {xpNeededForNext} XP
        </span>
      </div>
      <div className="w-full bg-gray-700 rounded-full h-4 overflow-hidden">
        <div
          className="bg-gradient-to-r from-neon-primary to-neon-secondary h-full rounded-full transition-all duration-1000 ease-out"
          style={{ width: `${Math.min(100, Math.max(0, animatedProgress))}%` }}
        />
      </div>
    </div>
  );
}

export default function RunSummary({
  summary,
  onRunAgain,
  onChangeArchivist,
  onViewProfile,
  isDemo = false,
}: RunSummaryProps) {
  const navigate = useNavigate();

  const outcomeBanners = {
    success: {
      title: 'Shard Preserved',
      icon: '✓',
      color: 'bg-green-900/20 border-green-500/50 text-green-400',
    },
    partial_success: {
      title: 'Shard Rewritten',
      icon: '~',
      color: 'bg-yellow-900/20 border-yellow-500/50 text-yellow-400',
    },
    failure: {
      title: 'Run Failed',
      icon: '✗',
      color: 'bg-red-900/20 border-red-500/50 text-red-400',
    },
  };

  const banner = outcomeBanners[summary.outcome];

  const handleRunAgain = () => {
    if (onRunAgain) {
      onRunAgain();
    } else {
      navigate('/play');
    }
  };

  const handleChangeArchivist = () => {
    if (onChangeArchivist) {
      onChangeArchivist();
    } else {
      navigate('/play');
    }
  };

  const handleViewProfile = () => {
    if (onViewProfile) {
      onViewProfile();
    } else {
      navigate('/profile');
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Outcome Banner */}
      <div className={`${banner.color} border-2 rounded-lg p-8 text-center mb-6`}>
        <div className="text-4xl mb-2">{banner.icon}</div>
        <h2 className="text-3xl font-bold">{banner.title}</h2>
      </div>

      {/* Stats */}
      <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6 mb-6">
        <h3 className="text-xl font-bold mb-4 text-neon-primary">Run Statistics</h3>
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <div className="text-sm text-gray-400">Score</div>
            <div className="text-2xl font-bold text-white">{summary.score}</div>
          </div>
          <div>
            <div className="text-sm text-gray-400">Nodes Visited</div>
            <div className="text-2xl font-bold text-white">{summary.nodes_visited}</div>
          </div>
          <div>
            <div className="text-sm text-gray-400">XP Gained</div>
            <div className="text-2xl font-bold text-neon-primary">
              {isDemo ? '0 (Demo)' : `+${summary.rewards.xp_gained}`}
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-400">Level</div>
            <div className="text-2xl font-bold text-white">
              {summary.rewards.level_before} → {summary.rewards.level_after}
            </div>
          </div>
        </div>

        {/* Animated XP Bar */}
        {!isDemo && summary.rewards.level_before !== undefined && summary.rewards.level_after !== undefined && (
          <div className="border-t border-gray-700/50 pt-6">
            <AnimatedXPBar
              levelBefore={summary.rewards.level_before}
              levelAfter={summary.rewards.level_after}
              xpGained={summary.rewards.xp_gained}
              currentXP={summary.rewards.xp_total || 0}
            />
          </div>
        )}
      </div>

      {/* Items Earned */}
      {summary.rewards.items_gained.length > 0 && (
        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6 mb-6">
          <h3 className="text-xl font-bold mb-4 text-neon-primary">Items Earned</h3>
          <div className="grid grid-cols-2 gap-3">
            {summary.rewards.items_gained.map((item, index) => {
              const rarityColors = {
                common: 'border-gray-500 bg-gray-900/30',
                uncommon: 'border-green-500 bg-green-900/20',
                rare: 'border-blue-500 bg-blue-900/20',
                epic: 'border-purple-500 bg-purple-900/20',
                legendary: 'border-yellow-500 bg-yellow-900/20',
              };

              const rarityTextColors = {
                common: 'text-gray-300',
                uncommon: 'text-green-400',
                rare: 'text-blue-400',
                epic: 'text-purple-400',
                legendary: 'text-yellow-400',
              };

              return (
                <div
                  key={index}
                  className={`border-2 rounded-lg p-4 transition-all hover:scale-105 ${rarityColors[item.rarity as keyof typeof rarityColors] || 'border-gray-500'}`}
                >
                  <div className="font-semibold text-white mb-1">{item.name}</div>
                  <div className={`text-xs font-medium capitalize ${rarityTextColors[item.rarity as keyof typeof rarityTextColors] || 'text-gray-400'}`}>
                    {item.rarity}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="space-y-3">
        {!isDemo && onRunAgain && (
          <button
            onClick={handleRunAgain}
            className="w-full px-6 py-4 bg-neon-primary text-neon-dark font-bold text-lg rounded-lg hover:bg-neon-primary/80 transition"
          >
            Run again with this Archivist
          </button>
        )}

        {isDemo && (
          <div className="bg-yellow-900/20 border border-yellow-500/50 rounded-lg p-4 mb-4">
            <p className="text-yellow-300 text-sm mb-3">
              This was a demo run. Connect your wallet and mint an Archivist to save progress!
            </p>
            <div className="flex gap-3">
              <a
                href="/mint"
                className="flex-1 px-4 py-2 bg-neon-primary text-neon-dark font-semibold rounded-lg hover:bg-neon-primary/80 transition text-center"
              >
                Mint an Archivist
              </a>
              <button
                onClick={() => navigate('/play')}
                className="flex-1 px-4 py-2 border-2 border-neon-primary text-neon-primary font-semibold rounded-lg hover:bg-neon-primary/10 transition"
              >
                Run Another Demo
              </button>
            </div>
          </div>
        )}

        <button
          onClick={handleChangeArchivist}
          className="w-full px-6 py-3 border-2 border-neon-primary text-neon-primary font-semibold rounded-lg hover:bg-neon-primary/10 transition"
        >
          Change Archivist
        </button>

        <button
          onClick={handleViewProfile}
          className="w-full px-6 py-3 border border-gray-600 text-gray-300 font-semibold rounded-lg hover:bg-gray-700/50 transition"
        >
          View Profile
        </button>
      </div>
    </div>
  );
}

