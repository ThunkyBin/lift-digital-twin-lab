import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronRight, ChevronLeft, Lightbulb } from 'lucide-react';

export interface TutorialStep {
  title: string;
  description: string;
  target?: string; // CSS selector or element id hint
  position?: 'top' | 'bottom' | 'left' | 'right';
  icon?: string;
}

interface TutorialOverlayProps {
  steps: TutorialStep[];
  currentStep: number;
  onNext: () => void;
  onPrev: () => void;
  onClose: () => void;
  onComplete: () => void;
}

const TutorialOverlay = ({ steps, currentStep, onNext, onPrev, onClose, onComplete }: TutorialOverlayProps) => {
  const step = steps[currentStep];
  const isLast = currentStep === steps.length - 1;
  const isFirst = currentStep === 0;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 10 }}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] w-[90vw] max-w-lg"
      >
        <div className="bg-card border border-primary/30 rounded-xl shadow-2xl p-5 relative">
          {/* Close */}
          <button onClick={onClose} className="absolute top-3 right-3 w-6 h-6 rounded bg-secondary flex items-center justify-center hover:bg-destructive/20 transition-colors">
            <X className="w-3 h-3 text-muted-foreground" />
          </button>

          {/* Step indicator */}
          <div className="flex items-center gap-1.5 mb-3">
            {steps.map((_, i) => (
              <div
                key={i}
                className={`h-1 rounded-full transition-all ${
                  i === currentStep ? 'w-6 bg-primary' : i < currentStep ? 'w-3 bg-primary/40' : 'w-3 bg-secondary'
                }`}
              />
            ))}
          </div>

          {/* Content */}
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <span className="text-xl">{step.icon || '📍'}</span>
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-bold text-foreground mb-1">{step.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{step.description}</p>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-4">
            <button
              onClick={onPrev}
              disabled={isFirst}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors"
            >
              <ChevronLeft className="w-3 h-3" /> Önceki
            </button>
            <span className="text-[10px] font-mono text-muted-foreground">
              {currentStep + 1} / {steps.length}
            </span>
            {isLast ? (
              <button
                onClick={onComplete}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-bold"
              >
                Anladım! ✅
              </button>
            ) : (
              <button
                onClick={onNext}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-bold"
              >
                Sonraki <ChevronRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default TutorialOverlay;
