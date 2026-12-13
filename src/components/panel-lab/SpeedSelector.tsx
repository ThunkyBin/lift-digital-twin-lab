import { useElevatorStore } from '@/store/elevatorStore';
import { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDown, Gauge } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const speedOptions: Record<string, number[]> = {
  'mrl-gearless': [0.82, 1.0, 1.6, 2.0, 2.5],
  'machine-room-geared': [0.82, 1.0, 1.6, 1.75],
  'hydraulic': [0.3, 0.5, 0.63],
  'freight': [0.5, 0.82, 1.0],
};

const SpeedSelector = () => {
  const { elevatorType, ratedSpeed, setRatedSpeed } = useElevatorStore();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const speeds = useMemo(() => speedOptions[elevatorType] || [1.0, 1.6], [elevatorType]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Reset speed if current rated speed not in options for this type
  useEffect(() => {
    if (!speeds.includes(ratedSpeed)) {
      setRatedSpeed(speeds[Math.floor(speeds.length / 2)]);
    }
  }, [ratedSpeed, setRatedSpeed, speeds]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-secondary border border-border hover:border-primary/40 transition-colors"
      >
        <Gauge className="w-3.5 h-3.5 text-muted-foreground" />
        <span className="text-xs font-mono font-bold text-foreground">{ratedSpeed} m/s</span>
        <ChevronDown className={`w-3 h-3 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.12 }}
            className="absolute top-full left-0 mt-1 w-[160px] bg-card border border-border rounded-lg shadow-lg z-50 p-1.5"
          >
            <div className="text-[8px] font-mono text-muted-foreground px-2 py-1 mb-1">NOMİNAL HIZ</div>
            {speeds.map(s => (
              <button
                key={s}
                onClick={() => { setRatedSpeed(s); setOpen(false); }}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-xs font-mono transition-colors ${
                  s === ratedSpeed
                    ? 'bg-primary/10 text-primary font-bold border border-primary/30'
                    : 'text-foreground hover:bg-secondary'
                }`}
              >
                <span>{s} m/s</span>
                {s === ratedSpeed && <span className="text-[8px]">●</span>}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SpeedSelector;
