import { useEffect, useState } from 'react';
import { Node } from '../../services/api';

interface NodePanelProps {
  node: Node;
  status: string;
}

export default function NodePanel({ node, status }: NodePanelProps) {
  const [isAnimating, setIsAnimating] = useState(false);

  // Trigger animation when node changes
  useEffect(() => {
    setIsAnimating(true);
    const timer = setTimeout(() => setIsAnimating(false), 300);
    return () => clearTimeout(timer);
  }, [node.node_id]);

  const isGlitchHeavy = node.encounter_tags.some(
    (tag) => tag.includes('glitch') || tag.includes('hazard')
  );

  // Node type styling
  const nodeTypeStyles = {
    story: {
      border: 'border-gray-600/50',
      bg: 'bg-gray-800/30',
      accent: 'text-neon-primary/70',
    },
    challenge: {
      border: 'border-neon-primary/50',
      bg: 'bg-gray-800/50',
      accent: 'text-neon-primary',
    },
    hazard: {
      border: 'border-neon-secondary/60',
      bg: 'bg-gray-800/50',
      accent: 'text-neon-secondary',
      effect: 'border-dashed animate-pulse',
    },
    puzzle: {
      border: 'border-neon-accent/50',
      bg: 'bg-gray-800/50',
      accent: 'text-neon-accent',
    },
    social: {
      border: 'border-neon-primary/40',
      bg: 'bg-gray-800/40',
      accent: 'text-neon-primary/90',
    },
    boss: {
      border: 'border-neon-secondary/80',
      bg: 'bg-gray-800/60',
      accent: 'text-neon-secondary',
      effect: 'shadow-glow',
    },
  };

  const style = nodeTypeStyles[node.type as keyof typeof nodeTypeStyles] || nodeTypeStyles.story;

  return (
    <div
      className={`
        ${style.bg} ${style.border} border-2 rounded-lg p-6
        transition-all duration-300
        ${status === 'resolving_choice' ? 'opacity-50' : 'opacity-100'}
        ${isAnimating ? 'scale-[0.98] opacity-0' : 'scale-100 opacity-100'}
        ${style.effect || ''}
      `}
      style={{
        maxWidth: '100%',
        minHeight: '200px', // Prevent layout shift
      }}
    >
      {/* Title */}
      <h2 className={`text-2xl font-bold mb-3 ${style.accent}`}>{node.title}</h2>

      {/* Description */}
      <div className="max-w-prose">
        <p className="text-gray-300 mb-4 leading-relaxed">{node.description}</p>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2">
        <span className={`px-2 py-1 text-xs font-semibold ${style.accent} rounded`} style={{
          backgroundColor: style.accent.includes('primary') ? 'rgba(56, 232, 255, 0.2)' :
                          style.accent.includes('secondary') ? 'rgba(255, 60, 190, 0.2)' :
                          style.accent.includes('accent') ? 'rgba(255, 159, 64, 0.2)' :
                          'rgba(160, 164, 184, 0.2)'
        }}>
          {node.type}
        </span>
        {node.encounter_tags.map((tag, index) => (
          <span
            key={index}
            className="px-2 py-1 text-xs bg-gray-700/50 text-gray-300 rounded"
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Optional glitch effect indicator */}
      {isGlitchHeavy && (
        <div className="mt-4 text-xs text-neon-secondary flex items-center gap-2">
          <span className="animate-pulse">⚠</span>
          <span>High glitch interference detected</span>
        </div>
      )}
    </div>
  );
}

