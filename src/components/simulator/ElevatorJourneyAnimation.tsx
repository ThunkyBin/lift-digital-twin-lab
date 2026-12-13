import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { soundEngine } from '@/lib/soundEngine';
import { ChevronUp, ChevronDown, DoorOpen, Gauge } from 'lucide-react';

const FLOORS = [5, 4, 3, 2, 1] as const;
const FLOOR_NAMES = ['Zemin', '1. Kat', '2. Kat', '3. Kat', '4. Kat'] as const;
const SHAFT_TOP = 20;
const SHAFT_BOTTOM = 380;
const FLOOR_HEIGHT = (SHAFT_BOTTOM - SHAFT_TOP) / 5;
const CABIN_H = 50;
const DOOR_FULL_W = 22;

type ElevatorState = 'idle' | 'moving' | 'door-opening' | 'door-closing';

const floorY = (f: number) => SHAFT_BOTTOM - f * FLOOR_HEIGHT - CABIN_H / 2;

const ElevatorJourneyAnimation = () => {
  const [currentFloor, setCurrentFloor] = useState(1);
  const [targetFloor, setTargetFloor] = useState<number | null>(null);
  const [state, setState] = useState<ElevatorState>('idle');
  const [doorOpen, setDoorOpen] = useState(0); // 0-1
  const [cabinY, setCabinY] = useState(floorY(1));
  const [direction, setDirection] = useState<'up' | 'down' | null>(null);
  const [tripLog, setTripLog] = useState<string[]>([]);
  const animRef = useRef<number>(0);

  const addLog = (msg: string) => setTripLog(prev => [msg, ...prev].slice(0, 8));

  useEffect(() => () => cancelAnimationFrame(animRef.current), []);

  const handleFloorCall = (floor: number) => {
    if (targetFloor !== null || state !== 'idle' || floor === currentFloor) return;
    setTargetFloor(floor);

    const dir = floor > currentFloor ? 'up' : 'down';
    setDirection(dir);

    // Door close → move → door open
    setState('door-closing');
    addLog(`Kapı kapanıyor... Hedef: ${FLOOR_NAMES[floor - 1]}`);
    soundEngine.doorClose();

    let doorProgress = doorOpen;
    const closeDoor = () => {
      doorProgress -= 0.05;
      if (doorProgress <= 0) {
        doorProgress = 0;
        setDoorOpen(0);
        startMoving(dir);
        return;
      }
      setDoorOpen(doorProgress);
      animRef.current = requestAnimationFrame(closeDoor);
    };

    const startMoving = (d: 'up' | 'down') => {
      setState('moving');
      addLog(`Hareket: ${d === 'up' ? '▲ Yukarı' : '▼ Aşağı'}`);

      const target = floorY(floor);
      const speed = 3; // px per frame
      let y = floorY(currentFloor);

      const moveStep = () => {
        const diff = target - y;
        if (Math.abs(diff) < speed) {
          y = target;
          setCabinY(y);
          soundEngine.floorArrival();
          setCurrentFloor(floor);
          setDirection(null);
          openDoors();
          return;
        }
        y += diff > 0 ? speed : -speed;
        setCabinY(y);
        animRef.current = requestAnimationFrame(moveStep);
      };
      animRef.current = requestAnimationFrame(moveStep);
    };

    const openDoors = () => {
      setState('door-opening');
      addLog(`${FLOOR_NAMES[floor - 1]} — Kapı açılıyor`);
      soundEngine.doorOpen();
      let dp = 0;
      const open = () => {
        dp += 0.04;
        if (dp >= 1) {
          dp = 1;
          setDoorOpen(1);
          setState('idle');
          setTargetFloor(null);
          addLog(`✅ ${FLOOR_NAMES[floor - 1]} — Varış tamamlandı`);
          return;
        }
        setDoorOpen(dp);
        animRef.current = requestAnimationFrame(open);
      };
      animRef.current = requestAnimationFrame(open);
    };

    animRef.current = requestAnimationFrame(closeDoor);
  };

  const stateLabel = {
    'idle': '⏸ Beklemede',
    'moving': direction === 'up' ? '▲ Yukarı Hareket' : '▼ Aşağı Hareket',
    'door-opening': '🚪 Kapı Açılıyor',
    'door-closing': '🚪 Kapı Kapanıyor',
  };

  const stateColor = {
    'idle': 'text-muted-foreground',
    'moving': 'text-primary',
    'door-opening': 'text-safety-green',
    'door-closing': 'text-safety-yellow',
  };

  return (
    <div className="industrial-panel p-6">
      <div className="flex items-center gap-2 mb-4">
        <Gauge className="w-4 h-4 text-primary" />
        <h3 className="text-sm font-bold text-foreground font-mono">ASANSÖR YOLCULUK ANİMASYONU</h3>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_200px] gap-6">
        {/* SVG Shaft */}
        <div className="bg-muted/20 rounded-xl border-2 border-dashed border-border p-4">
          <svg viewBox="0 0 160 420" className="w-full max-w-[260px] mx-auto" style={{ height: '380px' }}>
            {/* Shaft */}
            <rect x="30" y={SHAFT_TOP} width="100" height={SHAFT_BOTTOM - SHAFT_TOP} rx="4" fill="hsl(var(--card))"
              stroke="hsl(var(--border))" strokeWidth="2" />

            {/* Guide rails */}
            <line x1="34" y1={SHAFT_TOP} x2="34" y2={SHAFT_BOTTOM} stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" opacity="0.2" />
            <line x1="126" y1={SHAFT_TOP} x2="126" y2={SHAFT_BOTTOM} stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" opacity="0.2" />

            {/* Floor markers */}
            {FLOORS.map(f => {
              const y = SHAFT_BOTTOM - f * FLOOR_HEIGHT;
              const isCurrentFloor = currentFloor === f;
              return (
                <g key={f}>
                  <line x1="30" y1={y} x2="130" y2={y} stroke="hsl(var(--border))" strokeWidth="1" strokeDasharray="4 3" />
                  <text x="140" y={y + 4} fill={isCurrentFloor ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))'} fontSize="9"
                    fontFamily="monospace" fontWeight={isCurrentFloor ? 'bold' : 'normal'}>
                    {f}.Kat
                  </text>
                  {/* Floor door */}
                  <rect x="30" y={y - FLOOR_HEIGHT + 8} width="3" height={FLOOR_HEIGHT - 16} rx="1"
                    fill={isCurrentFloor && doorOpen > 0 ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))'} opacity={0.3} />
                </g>
              );
            })}
            {/* Ground floor */}
            <line x1="30" y1={SHAFT_BOTTOM} x2="130" y2={SHAFT_BOTTOM} stroke="hsl(var(--muted-foreground))" strokeWidth="2" />
            <text x="140" y={SHAFT_BOTTOM + 4} fill="hsl(var(--muted-foreground))" fontSize="9" fontFamily="monospace">Zemin</text>

            {/* Cabin */}
            <g>
              <rect x="42" y={cabinY} width="76" height={CABIN_H} rx="3"
                fill="hsl(var(--primary) / 0.1)" stroke="hsl(var(--primary))" strokeWidth="2" />

              {/* Cabin doors (split left/right) */}
              <rect x={80 - DOOR_FULL_W + doorOpen * DOOR_FULL_W * 0.5} y={cabinY + 6} width={DOOR_FULL_W - doorOpen * DOOR_FULL_W * 0.5} height={CABIN_H - 12} rx="1"
                fill="hsl(var(--primary) / 0.3)" />
              <rect x={80} y={cabinY + 6} width={DOOR_FULL_W - doorOpen * DOOR_FULL_W * 0.5} height={CABIN_H - 12} rx="1"
                fill="hsl(var(--primary) / 0.3)" />

              {/* Direction arrow */}
              {direction === 'up' && (
                <polygon points={`80,${cabinY - 8} 74,${cabinY - 2} 86,${cabinY - 2}`} fill="hsl(var(--primary))" />
              )}
              {direction === 'down' && (
                <polygon points={`80,${cabinY + CABIN_H + 8} 74,${cabinY + CABIN_H + 2} 86,${cabinY + CABIN_H + 2}`} fill="hsl(var(--primary))" />
              )}

              {/* Counterweight rope */}
              <line x1="80" y1={SHAFT_TOP} x2="80" y2={cabinY} stroke="hsl(var(--muted-foreground))" strokeWidth="0.5" opacity="0.3" />
            </g>
          </svg>
        </div>

        {/* Controls */}
        <div className="space-y-4">
          {/* Floor buttons */}
          <div>
            <div className="text-[9px] font-mono text-muted-foreground uppercase tracking-wider mb-2">Kat Çağrısı</div>
            <div className="grid grid-cols-1 gap-1.5">
              {FLOORS.map(f => (
                <button
                  key={f}
                  onClick={() => handleFloorCall(f)}
                  disabled={state !== 'idle' || f === currentFloor}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg border text-xs font-mono font-bold transition-all ${
                    f === currentFloor
                      ? 'border-primary bg-primary/10 text-primary'
                      : state !== 'idle'
                      ? 'opacity-40 border-border text-muted-foreground'
                      : 'border-border text-foreground hover:border-primary/40 hover:bg-primary/5 cursor-pointer'
                  }`}
                >
                  <span>{f === 1 ? 'Z' : f - 1}. Kat</span>
                  {f === currentFloor && <span className="text-[8px] bg-primary text-primary-foreground px-1.5 py-0.5 rounded">BURADA</span>}
                  {f > currentFloor && state === 'idle' && f !== currentFloor && <ChevronUp className="w-3 h-3 text-muted-foreground" />}
                  {f < currentFloor && state === 'idle' && f !== currentFloor && <ChevronDown className="w-3 h-3 text-muted-foreground" />}
                </button>
              ))}
            </div>
          </div>

          {/* Status */}
          <div className="p-3 rounded-lg border border-border bg-secondary/30">
            <div className="text-[9px] font-mono text-muted-foreground uppercase tracking-wider mb-1">DURUM</div>
            <div role="status" className={`text-xs font-bold font-mono ${stateColor[state]}`}>{stateLabel[state]}</div>
            <div className="text-[10px] text-muted-foreground mt-1">Kat: {currentFloor === 1 ? 'Zemin' : `${currentFloor - 1}. Kat`}</div>
          </div>

          {/* Trip log */}
          <div>
            <div className="text-[9px] font-mono text-muted-foreground uppercase tracking-wider mb-1">YOLCULUK LOGU</div>
            <div className="space-y-0.5 max-h-[160px] overflow-y-auto">
              {tripLog.length === 0 && (
                <div className="text-[10px] text-muted-foreground">Bir kat butonuna bas</div>
              )}
              {tripLog.map((log, i) => (
                <div key={i} className={`text-[10px] font-mono ${i === 0 ? 'text-foreground' : 'text-muted-foreground/60'}`}>
                  {log}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ElevatorJourneyAnimation;
