import { Choice } from '../../services/api';
import ChoiceCard from './ChoiceCard';

interface ChoiceListProps {
  choices: Choice[];
  canChoose: boolean;
  onChoose: (choiceId: string) => void;
  resolvingChoiceId: string | null;
}

export default function ChoiceList({
  choices,
  canChoose,
  onChoose,
  resolvingChoiceId,
}: ChoiceListProps) {
  return (
    <div className="space-y-3">
      {choices.map((choice) => (
        <ChoiceCard
          key={choice.choice_id}
          choice={choice}
          disabled={!canChoose}
          isResolving={resolvingChoiceId === choice.choice_id}
          onClick={() => onChoose(choice.choice_id)}
        />
      ))}
    </div>
  );
}

