import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Zap, Flame, X, Play, RotateCcw } from 'lucide-react';

export interface ErrorScenario {
  id: string;
  title: string;
  description: string;
  icon: string;
  wrongAction: string;
  consequence: string;
  explanation: string;
  severity: 'critical' | 'high' | 'medium';
}

interface ErrorScenarioPanelProps {
  scenarios: ErrorScenario[];
  onClose: () => void;
}

const ErrorScenarioPanel = ({ scenarios, onClose }: ErrorScenarioPanelProps) => {
  const [activeScenario, setActiveScenario] = useState<ErrorScenario | null>(null);
  const [showConsequence, setShowConsequence] = useState(false);

  const handleSimulate = (scenario: ErrorScenario) => {
    setActiveScenario(scenario);
    setShowConsequence(false);
    setTimeout(() => setShowConsequence(true), 1500);
  };

  const severityColors = {
    critical: 'bg-destructive/20 text-destructive border-destructive/30',
    high: 'bg-destructive/10 text-destructive border-destructive/20',
    medium: 'bg-accent/20 text-accent-foreground border-accent/30',
  };

  return (
    <div className="industrial-panel p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-destructive" />
          <h3 className="text-xs font-bold text-foreground font-mono">HATA SENARYOLARI</h3>
        </div>
        <button onClick={onClose} className="text-xs text-muted-foreground hover:text-foreground">
          <X className="w-3 h-3" />
        </button>
      </div>

      <p className="text-[10px] text-muted-foreground mb-3">
        Bilerek yanlış bağlantı yap — ne olacağını gör ve öğren!
      </p>

      <div className="space-y-2">
        {scenarios.map(scenario => (
          <div key={scenario.id}>
            <button
              onClick={() => handleSimulate(scenario)}
              className={`w-full text-left p-3 rounded-lg border transition-colors ${
                activeScenario?.id === scenario.id
                  ? severityColors[scenario.severity]
                  : 'bg-secondary/50 border-border hover:border-primary/20'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm">{scenario.icon}</span>
                <span className="text-xs font-bold text-foreground">{scenario.title}</span>
                <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded font-bold ml-auto ${
                  scenario.severity === 'critical' ? 'bg-destructive/20 text-destructive' :
                  scenario.severity === 'high' ? 'bg-destructive/10 text-destructive' :
                  'bg-accent/20 text-accent-foreground'
                }`}>
                  {scenario.severity.toUpperCase()}
                </span>
              </div>
              <p className="text-[10px] text-muted-foreground">{scenario.description}</p>
            </button>

            {/* Simulation result */}
            <AnimatePresence>
              {activeScenario?.id === scenario.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="p-3 mt-1 rounded-lg bg-card border border-border space-y-2">
                    <div className="flex items-center gap-2">
                      <Zap className="w-3 h-3 text-destructive" />
                      <span className="text-[10px] font-bold text-destructive">Yanlış:</span>
                      <span className="text-[10px] text-muted-foreground">{scenario.wrongAction}</span>
                    </div>

                    {showConsequence ? (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
                        <div className="flex items-start gap-2 p-2 rounded bg-destructive/10 border border-destructive/20">
                          <Flame className="w-3 h-3 text-destructive mt-0.5 flex-shrink-0" />
                          <div>
                            <span className="text-[10px] font-bold text-destructive">Sonuç: </span>
                            <span className="text-[10px] text-foreground">{scenario.consequence}</span>
                          </div>
                        </div>
                        <div className="flex items-start gap-2 p-2 rounded bg-primary/5 border border-primary/20">
                          <span className="text-xs mt-0.5">💡</span>
                          <div>
                            <span className="text-[10px] font-bold text-primary">Doğrusu: </span>
                            <span className="text-[10px] text-muted-foreground">{scenario.explanation}</span>
                          </div>
                        </div>
                      </motion.div>
                    ) : (
                      <div className="flex items-center gap-2 py-2">
                        <motion.div
                          className="w-4 h-4 rounded-full border-2 border-destructive border-t-transparent"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                        />
                        <span className="text-[10px] text-muted-foreground">Simüle ediliyor...</span>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ErrorScenarioPanel;
