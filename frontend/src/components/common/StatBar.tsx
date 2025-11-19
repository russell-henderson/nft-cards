interface StatBarProps {
  name: string;
  value: number;
  max?: number;
  type?: 'focus' | 'resolve' | 'glitch_control';
}

const statColors = {
  focus: 'bg-blue-500',
  resolve: 'bg-purple-500',
  glitch_control: 'bg-pink-500',
};

export default function StatBar({ name, value, max = 18, type }: StatBarProps) {
  const percentage = (value / max) * 100;
  const colorClass = type ? statColors[type] : 'bg-neon-primary';

  return (
    <div className="w-full">
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-300">{name}</span>
        <span className="text-neon-primary font-semibold">{value}</span>
      </div>
      <div className="w-full bg-gray-800 rounded-full h-2 overflow-hidden">
        <div
          className={`${colorClass} h-full transition-all duration-300 rounded-full`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

