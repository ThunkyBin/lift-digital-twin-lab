import { useElevatorStore } from '@/store/elevatorStore';
import { ArrowUp, ArrowDown, DoorOpen, DoorClosed, Gauge, Volume2, VolumeX } from 'lucide-react';
import { soundEngine } from '@/lib/soundEngine';
import { useState } from 'react';

const AnimationControls = () => {
  const { elevatorStatus, animationState, goToFloor, toggleDoor, toggleMultimeter, multimeter } = useElevatorStore();
  const [soundOn, setSoundOn] = useState(soundEngine.isEnabled);
  const floors = [-1, 0, 1, 2, 3];

  const handleSoundToggle = () => {
    const next = !soundOn;
    setSoundOn(next);
    soundEngine.setEnabled(next);
  };

  return (
    <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-10">
      {/* Floor buttons */}
      <div className="bg-card/90 backdrop-blur-sm border border-border rounded-lg p-1.5 flex flex-col gap-1">
        <span className="text-[8px] font-mono text-muted-foreground text-center">KAT</span>
        {floors.reverse().map(f => (
          <button
            key={f}
            onClick={() => goToFloor(f)}
            disabled={animationState.isMoving || !elevatorStatus.safetyChainOk}
            className={`w-8 h-7 rounded text-[10px] font-mono font-bold transition-colors ${
              elevatorStatus.floor === f
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80 disabled:opacity-30'
            }`}
          >
            {f === -1 ? 'B' : f}
          </button>
        ))}
      </div>

      {/* Door control */}
      <button
        onClick={toggleDoor}
        disabled={animationState.isMoving}
        className="bg-card/90 backdrop-blur-sm border border-border rounded-lg p-2 flex items-center justify-center gap-1 hover:bg-secondary/50 transition-colors disabled:opacity-30"
      >
        {elevatorStatus.doorState === 'open' || elevatorStatus.doorState === 'opening' ? (
          <DoorClosed className="w-3.5 h-3.5 text-foreground" />
        ) : (
          <DoorOpen className="w-3.5 h-3.5 text-foreground" />
        )}
        <span className="text-[8px] font-mono text-muted-foreground">
          {elevatorStatus.doorState === 'open' || elevatorStatus.doorState === 'opening' ? 'KAPAT' : 'AÇ'}
        </span>
      </button>

      {/* Multimeter toggle */}
      <button
        onClick={toggleMultimeter}
        className={`bg-card/90 backdrop-blur-sm border rounded-lg p-2 flex items-center justify-center gap-1 transition-colors ${
          multimeter.isActive ? 'border-primary bg-primary/10' : 'border-border hover:bg-secondary/50'
        }`}
      >
        <Gauge className={`w-3.5 h-3.5 ${multimeter.isActive ? 'text-primary' : 'text-foreground'}`} />
        <span className="text-[8px] font-mono text-muted-foreground">ÖLÇÜM</span>
      </button>

      {/* Sound toggle */}
      <button
        onClick={handleSoundToggle}
        className={`bg-card/90 backdrop-blur-sm border rounded-lg p-2 flex items-center justify-center gap-1 transition-colors ${
          soundOn ? 'border-safety-green/50 bg-safety-green/5' : 'border-border hover:bg-secondary/50'
        }`}
      >
        {soundOn ? (
          <Volume2 className="w-3.5 h-3.5 text-safety-green" />
        ) : (
          <VolumeX className="w-3.5 h-3.5 text-muted-foreground" />
        )}
        <span className="text-[8px] font-mono text-muted-foreground">{soundOn ? 'SES' : 'SES'}</span>
      </button>
    </div>
  );
};

export default AnimationControls;
