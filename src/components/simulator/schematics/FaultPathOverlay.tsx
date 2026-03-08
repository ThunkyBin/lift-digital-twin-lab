import { useElevatorStore } from '@/store/elevatorStore';
import { faultScenarios } from '@/data/faultScenarios';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { ChevronRight, RotateCcw, Play, Pause } from 'lucide-react';

const FaultPathOverlay = () => {
  const { activeFaultId } = useElevatorStore();
  const activeFault = faultScenarios.find(f => f.id === activeFaultId);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    setCurrentStep(0);
    setIsPlaying(true);
  }, [activeFaultId]);

  useEffect(() => {
    if (!activeFault || !isPlaying) return;
    const steps = activeFault.diagnosticSteps;
    if (currentStep >= steps.length) {
      setIsPlaying(false);
      return;
    }
    const timer = setTimeout(() => setCurrentStep(prev => prev + 1), 3000);
    return () => clearTimeout(timer);
  }, [currentStep, isPlaying, activeFault]);

  if (!activeFault) return null;

  const steps = activeFault.diagnosticSteps;
  const symptoms = activeFault.symptoms;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="absolute bottom-2 left-2 right-2 z-40"
    >
      {/* Fault diagnosis flow */}
      <div className="bg-card/95 backdrop-blur-sm border border-destructive/30 rounded-lg shadow-lg overflow-hidden">
        {/* Header with controls */}
        <div className="flex items-center justify-between px-3 py-1.5 bg-destructive/10 border-b border-destructive/20">
          <div className="flex items-center gap-2">
            <span className="text-destructive text-sm">⚠</span>
            <span className="text-[10px] font-mono font-bold text-destructive">ARIZA TEŞHİS YOLU</span>
            <span className="text-[9px] font-mono text-muted-foreground">— {activeFault.name}</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => { setCurrentStep(0); setIsPlaying(true); }}
              className="p-1 rounded hover:bg-destructive/10 transition-colors"
              title="Baştan başla"
            >
              <RotateCcw className="w-3 h-3 text-muted-foreground" />
            </button>
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-1 rounded hover:bg-destructive/10 transition-colors"
              title={isPlaying ? 'Duraklat' : 'Devam et'}
            >
              {isPlaying ? <Pause className="w-3 h-3 text-muted-foreground" /> : <Play className="w-3 h-3 text-muted-foreground" />}
            </button>
          </div>
        </div>

        {/* Symptoms */}
        <div className="px-3 py-1.5 border-b border-border/50">
          <div className="text-[9px] font-mono text-muted-foreground mb-1">BELİRTİLER:</div>
          <div className="flex flex-wrap gap-1">
            {symptoms.map((s, i) => (
              <span key={i} className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-destructive/10 text-destructive border border-destructive/20">
                {s}
              </span>
            ))}
          </div>
        </div>

        {/* Step-by-step diagnostic path */}
        <div className="px-3 py-2">
          <div className="text-[9px] font-mono text-muted-foreground mb-1.5">TEŞHİS ADIMLARI:</div>
          <div className="flex items-start gap-1 overflow-x-auto pb-1">
            {steps.map((step, i) => {
              const isActive = i === currentStep;
              const isDone = i < currentStep;
              const isPending = i > currentStep;

              return (
                <div key={i} className="flex items-center gap-1 flex-shrink-0">
                  <motion.div
                    className={`relative px-2 py-1.5 rounded-md border text-[9px] font-mono max-w-[140px] cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-destructive/15 border-destructive text-destructive font-bold shadow-sm'
                        : isDone
                        ? 'bg-green-500/10 border-green-500/40 text-green-600'
                        : 'bg-muted/30 border-border text-muted-foreground'
                    }`}
                    onClick={() => { setCurrentStep(i); setIsPlaying(false); }}
                    animate={isActive ? { scale: [1, 1.03, 1] } : {}}
                    transition={isActive ? { duration: 1.5, repeat: Infinity } : {}}
                  >
                    <div className="flex items-center gap-1 mb-0.5">
                      <span className={`w-3.5 h-3.5 rounded-full text-[8px] flex items-center justify-center flex-shrink-0 ${
                        isActive ? 'bg-destructive text-white' : isDone ? 'bg-green-500 text-white' : 'bg-muted-foreground/20 text-muted-foreground'
                      }`}>
                        {isDone ? '✓' : i + 1}
                      </span>
                      <span className="truncate">{step}</span>
                    </div>

                    {/* Active step pulse */}
                    {isActive && (
                      <motion.div
                        className="absolute inset-0 rounded-md border-2 border-destructive"
                        animate={{ opacity: [0.3, 0.8, 0.3] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      />
                    )}
                  </motion.div>

                  {i < steps.length - 1 && (
                    <ChevronRight className={`w-3 h-3 flex-shrink-0 ${isDone ? 'text-green-500' : 'text-muted-foreground/40'}`} />
                  )}
                </div>
              );
            })}
          </div>

          {/* Progress bar */}
          <div className="mt-2 h-1 bg-muted rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-destructive rounded-full"
              initial={{ width: '0%' }}
              animate={{ width: `${((currentStep) / steps.length) * 100}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>

        {/* Solution (shown when all steps done) */}
        <AnimatePresence>
          {currentStep >= steps.length && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="border-t border-green-500/30 bg-green-500/5 px-3 py-2"
            >
              <div className="text-[9px] font-mono font-bold text-green-600 mb-0.5">✓ ÇÖZÜM:</div>
              <div className="text-[10px] font-mono text-foreground leading-relaxed">{activeFault.solution}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default FaultPathOverlay;
