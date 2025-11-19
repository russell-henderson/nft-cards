import ArchivistCard from './ArchivistCard';

interface Archivist {
  token_id: string;
  level: number;
  xp: number;
  order?: string;
  stats?: {
    focus: number;
    resolve: number;
    glitch_control: number;
  };
}

interface ArchivistGridProps {
  archivists: Archivist[];
  selectedId: string | null;
  onSelect: (tokenId: string) => void;
}

export default function ArchivistGrid({ archivists, selectedId, onSelect }: ArchivistGridProps) {
  if (archivists.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-400">No Archivists found</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {archivists.map((archivist) => (
        <ArchivistCard
          key={archivist.token_id}
          archivist={archivist}
          isSelected={selectedId === archivist.token_id}
          onClick={() => onSelect(archivist.token_id)}
        />
      ))}
    </div>
  );
}

