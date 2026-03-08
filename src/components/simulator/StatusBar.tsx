import { useElevatorStore } from '@/store/elevatorStore';
import { ArrowUp, ArrowDown, Minus, DoorOpen, DoorClosed, Shield, AlertTriangle } from 'lucide-react';

const StatusBar = () => {
  const { elevatorStatus } = useElevatorStore();

  const directionIcon = elevatorStatus.direction === 'up' ? ArrowUp
    : elevatorStatus.direction === 'down' ? ArrowDown
    : Minus;

  const DirectionIcon = directionIcon;

  return (
    <div className="h-10 border-t border-border bg-card/80 flex items-center px-4 gap-6 text-[11px] font-mono">
      <div className="flex items-center gap-1.5">
        <span className="text-muted-foreground">KAT:</span>
        <span className="text-foreground font-bold text-sm">{elevatorStatus.floor}</span>
      </div>

      <div className="flex items-center gap-1.5">
        <span className="text-muted-foreground">YÖN:</span>
        <DirectionIcon className="w-3.5 h-3.5 text-primary" />
      </div>

      <div className="flex items-center gap-1.5">
        <span className="text-muted-foreground">HIZ:</span>
        <span className="text-foreground">{elevatorStatus.speed.toFixed(2)} m/s</span>
      </div>

      <div className="flex items-center gap-1.5">
        <span className="text-muted-foreground">KAPI:</span>
        {elevatorStatus.doorState === 'open' || elevatorStatus.doorState === 'opening' ? (
          <DoorOpen className="w-3.5 h-3.5 text-safety-green" />
        ) : (
          <DoorClosed className="w-3.5 h-3.5 text-muted-foreground" />
        )}
        <span className="text-foreground uppercase">{
          elevatorStatus.doorState === 'open' ? 'AÇIK' :
          elevatorStatus.doorState === 'closed' ? 'KAPALI' :
          elevatorStatus.doorState === 'opening' ? 'AÇILIYOR' : 'KAPANIYOR'
        }</span>
      </div>

      <div className="flex items-center gap-1.5">
        <Shield className={`w-3.5 h-3.5 ${elevatorStatus.safetyChainOk ? 'text-safety-green' : 'text-safety-red'}`} />
        <span className={elevatorStatus.safetyChainOk ? 'text-safety-green' : 'text-safety-red'}>
          {elevatorStatus.safetyChainOk ? 'EMNİYET OK' : 'EMNİYET AÇIK'}
        </span>
      </div>

      {elevatorStatus.errorCodes.length > 0 && (
        <div className="flex items-center gap-1.5 ml-auto">
          <AlertTriangle className="w-3.5 h-3.5 text-safety-red animate-pulse-glow" />
          <span className="text-safety-red">{elevatorStatus.errorCodes.join(', ')}</span>
        </div>
      )}
    </div>
  );
};

export default StatusBar;
