import StatBar from '../../components/common/StatBar';

interface ArchivistCardProps {
  archivist: {
    token_id: string;
    level: number;
    xp: number;
    order?: string;
    stats?: {
      focus: number;
      resolve: number;
      glitch_control: number;
    };
  };
  isSelected: boolean;
  onClick: () => void;
}

export default function ArchivistCard({ archivist, isSelected, onClick }: ArchivistCardProps) {
  const stats = archivist.stats || {
    focus: 10,
    resolve: 10,
    glitch_control: 10,
  };

  // Calculate XP progress (assuming level thresholds)
  const levelThresholds = [0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200];
  const currentLevelXP = levelThresholds[archivist.level - 1] || 0;
  const nextLevelXP = levelThresholds[archivist.level] || 3200;
  const xpProgress = nextLevelXP > currentLevelXP
    ? ((archivist.xp - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100
    : 100;

  return (
    <div
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`Select Archivist ${archivist.token_id}`}
      className={`
        relative p-5 rounded-lg border-2 cursor-pointer transition-all duration-200
        focus:outline-none focus:ring-2 focus:ring-neon-primary focus:ring-offset-2
        ${isSelected
          ? 'border-neon-primary bg-neon-primary/10 shadow-glow scale-[1.02]'
          : 'border-gray-700 bg-gray-800/50 hover:border-neon-primary/50 hover:bg-neon-primary/5 hover:shadow-md hover:scale-[1.01]'
        }
      `}
    >
      {/* Order Badge */}
      {archivist.order && (
        <div className="absolute top-3 right-3 px-2.5 py-1 text-xs font-semibold bg-neon-primary/20 text-neon-primary rounded border border-neon-primary/30">
          {archivist.order}
        </div>
      )}

      {/* Token ID */}
      <div className="text-sm text-gray-400 mb-3 font-mono">#{archivist.token_id}</div>

      {/* Level and XP */}
      <div className="mb-4">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-gray-300 font-semibold">Level {archivist.level}</span>
          <span className="text-neon-primary font-semibold">{archivist.xp} XP</span>
        </div>
        <div className="w-full bg-gray-700/50 rounded-full h-2.5 overflow-hidden">
          <div
            className="bg-gradient-to-r from-neon-primary to-neon-secondary h-full rounded-full transition-all duration-500"
            style={{ width: `${xpProgress}%` }}
          />
        </div>
      </div>

      {/* Stats - Compact horizontal display */}
      <div className="grid grid-cols-3 gap-2">
        <div className="text-center">
          <div className="text-xs text-gray-400 mb-1">Focus</div>
          <div className="text-lg font-bold text-neon-primary">{stats.focus}</div>
        </div>
        <div className="text-center">
          <div className="text-xs text-gray-400 mb-1">Resolve</div>
          <div className="text-lg font-bold text-neon-secondary">{stats.resolve}</div>
        </div>
        <div className="text-center">
          <div className="text-xs text-gray-400 mb-1">Glitch</div>
          <div className="text-lg font-bold text-neon-accent">{stats.glitch_control}</div>
        </div>
      </div>

      {/* Selection indicator */}
      {isSelected && (
        <div className="absolute inset-0 border-2 border-neon-primary rounded-lg pointer-events-none" 
             style={{ boxShadow: '0 0 20px rgba(56, 232, 255, 0.4)' }} />
      )}
    </div>
  );
}

