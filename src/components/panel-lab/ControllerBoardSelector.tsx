import { useElevatorStore, controllerBoards, type ControllerBoardId } from '@/store/elevatorStore';
import { Cpu } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const ControllerBoardSelector = () => {
  const controllerBoard = useElevatorStore(s => s.controllerBoard);
  const setControllerBoard = useElevatorStore(s => s.setControllerBoard);

  const current = controllerBoards.find(b => b.id === controllerBoard);

  return (
    <div className="flex items-center gap-2">
      <Cpu className="w-4 h-4 text-muted-foreground" />
      <Select value={controllerBoard} onValueChange={(v) => setControllerBoard(v as ControllerBoardId)}>
        <SelectTrigger className="w-[180px] h-8 text-xs font-mono bg-secondary border-border">
          <SelectValue placeholder="Kumanda Kartı" />
        </SelectTrigger>
        <SelectContent>
          {controllerBoards.map(board => (
            <SelectItem key={board.id} value={board.id} className="text-xs">
              <div className="flex flex-col">
                <span className="font-mono font-bold">{board.brand} {board.name}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default ControllerBoardSelector;
