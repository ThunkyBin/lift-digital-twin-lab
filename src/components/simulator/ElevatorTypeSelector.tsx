import { useElevatorStore } from '@/store/elevatorStore';
import { elevatorTypes, type ElevatorTypeId } from '@/data/elevatorTypes';
import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ElevatorTypeSelector = () => {
  const { elevatorType, setElevatorType } = useElevatorStore();
  const [open, setOpen] = useState(false);
  const [showSpecs, setShowSpecs] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const current = elevatorTypes.find(t => t.id === elevatorType) || elevatorTypes[0];

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setShowSpecs(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => { setOpen(!open); setShowSpecs(false); }}
        className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-secondary border border-border hover:border-primary/40 transition-colors"
      >
        <span className="text-sm">{current.icon}</span>
        <span className="text-xs font-medium text-foreground max-w-[180px] truncate">{current.name}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 mt-1 w-[420px] bg-card border border-border rounded-lg shadow-lg z-50 overflow-hidden"
          >
            <div className="p-2 space-y-1">
              {elevatorTypes.map(type => {
                const isSelected = type.id === elevatorType;
                return (
                  <button
                    key={type.id}
                    onClick={() => {
                      setElevatorType(type.id);
                      setOpen(false);
                    }}
                    className={`w-full flex items-start gap-3 px-3 py-2.5 rounded-md text-left transition-colors ${
                      isSelected ? 'bg-primary/10 border border-primary/30' : 'hover:bg-secondary border border-transparent'
                    }`}
                  >
                    <span className="text-lg mt-0.5">{type.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-foreground">{type.name}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-primary" />}
                      </div>
                      <span className="text-[11px] text-muted-foreground line-clamp-2">{type.description}</span>
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-secondary text-muted-foreground">{type.specs.maxSpeed}</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-secondary text-muted-foreground">{type.specs.maxCapacity}</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-secondary text-muted-foreground">{type.specs.motorType.split('(')[0].trim()}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Info toggle */}
            <div className="border-t border-border">
              <button
                onClick={() => setShowSpecs(!showSpecs)}
                className="w-full flex items-center gap-2 px-4 py-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                <Info className="w-3.5 h-3.5" />
                {showSpecs ? 'Teknik bilgileri gizle' : 'Seçili tipin teknik bilgilerini göster'}
              </button>

              <AnimatePresence>
                {showSpecs && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-3 space-y-2">
                      <h4 className="text-xs font-bold text-foreground flex items-center gap-2">
                        <span>{current.icon}</span> {current.name}
                      </h4>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px]">
                        {[
                          ['Maks. Hız', current.specs.maxSpeed],
                          ['Maks. Kapasite', current.specs.maxCapacity],
                          ['Maks. Kat', current.specs.maxFloors],
                          ['Motor', current.specs.motorType],
                          ['Sürücü', current.specs.driveType],
                          ['Kumanda', current.specs.controlType],
                          ['Fren', current.specs.brakeType],
                          ['Kapı', current.specs.doorType],
                        ].map(([label, value]) => (
                          <div key={label} className="flex flex-col">
                            <span className="text-muted-foreground">{label}</span>
                            <span className="text-foreground font-medium">{value}</span>
                          </div>
                        ))}
                      </div>
                      <div>
                        <span className="text-[11px] text-muted-foreground">Güvenlik Cihazları:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {current.specs.safetyDevices.map((d, i) => (
                            <span key={i} className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-safety-green/10 text-safety-green border border-safety-green/20">
                              {d}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <span className="text-[11px] text-muted-foreground">Pano Bileşenleri ({current.panelComponents.length}):</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {current.panelComponents.map(pc => (
                            <span key={pc.id} className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-accent/10 text-accent border border-accent/20">
                              {pc.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ElevatorTypeSelector;
