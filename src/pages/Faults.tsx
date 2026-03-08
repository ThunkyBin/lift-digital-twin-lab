import Header from '@/components/layout/Header';
import { faultScenarios } from '@/data/faultScenarioimport { AlertTriangle, ChevronRight, Search, Play } from 'lucide-react';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { motion, AnimatePresence } from 'framer-motion';
import { useElevatorStore } from '@/store/elevatorStore';
import { useNavigate } from 'react-router-dom';

const severityColors = {
  beginner: 'bg-safety-green/10 text-safety-green border-safety-green/20',
  intermediate: 'bg-safety-yellow/10 text-safety-yellow border-safety-yellow/20',
  advanced: 'bg-safety-red/10 text-safety-red border-safety-red/20',
};

const severityLabels = {
  beginner: 'Başlangıç',
  intermediate: 'Orta',
  advanced: 'İleri',
};

const categoryLabels: Record<string, string> = {
  door: 'Kapı',
  motor: 'Motor',
  safety: 'Güvenlik',
  electrical: 'Elektrik',
  mechanical: 'Mekanik',
  sensor: 'Sensör',
};

const Faults = () => {
  const [search, setSearch] = useState('');
  const [selectedFault, setSelectedFault] = useState<string | null>(null);
  const { activateFault, setViewMode } = useElevatorStore();
  const navigate = useNavigate();

  const handleSimulate = (faultId: string) => {
    activateFault(faultId);
    setViewMode('schematic');
    navigate('/simulator');
  };

  const filtered = faultScenarios.filter(f => {
    if (!search) return true;
    const q = search.toLowerCase();
    return f.name.toLowerCase().includes(q) || f.nameEn.toLowerCase().includes(q);
  });

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="pt-14 max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-safety-red/10 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-safety-red" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground">Arıza Laboratuvarı</h1>
            <p className="text-xs text-muted-foreground">10 t{faultScenarios.length}�za senaryosu — teşhis ve çözüm</p>
          </div>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Arıza ara..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-secondary border-border"
          />
        </div>

        <div className="space-y-3">
          {filtered.map((fault) => {
            const isOpen = selectedFault === fault.id;
            return (
              <div key={fault.id} className="industrial-panel overflow-hidden">
                <button
                  onClick={() => setSelectedFault(isOpen ? null : fault.id)}
                  className="flex items-center gap-3 w-full px-4 py-3 text-left hover:bg-secondary/30 transition-colors"
                >
                  <AlertTriangle className="w-4 h-4 text-safety-yellow flex-shrink-0" />
                  <div className="flex-1">
                    <div className="text-sm font-medium text-foreground">{fault.name}</div>
                    <div className="text-[10px] font-mono text-muted-foreground">{fault.nameEn}</div>
                  </div>
                  <span className={`safety-badge border ${severityColors[fault.difficulty]}`}>
                    {severityLabels[fault.difficulty]}
                  </span>
                  <span className="safety-badge bg-secondary text-muted-foreground">
                    {categoryLabels[fault.category]}
                  </span>
                  <ChevronRight className={`w-4 h-4 text-muted-foreground transition-transform ${isOpen ? 'rotate-90' : ''}`} />
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-4 border-t border-border/50 pt-3 text-xs space-y-4">
                        <p className="text-muted-foreground">{fault.description}</p>

                        <div>
                          <h4 className="font-medium text-foreground mb-1">Belirtiler:</h4>
                          <ul className="list-disc list-inside text-muted-foreground space-y-0.5">
                            {fault.symptoms.map((s, i) => <li key={i}>{s}</li>)}
                          </ul>
                        </div>

                        <div>
                          <h4 className="font-medium text-foreground mb-1">Teşhis Adımları:</h4>
                          <ol className="space-y-1">
                            {fault.diagnosticSteps.map((step, i) => (
                              <li key={i} className="flex items-start gap-2 text-muted-foreground">
                                <span className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center flex-shrink-0 text-[10px] font-bold mt-0.5">
                                  {i + 1}
                                </span>
                                <span>{step}</span>
                              </li>
                            ))}
                          </ol>
                        </div>

                        <div className="p-3 rounded bg-safety-green/5 border border-safety-green/20">
                          <h4 className="font-medium text-safety-green mb-1">✓ Çözüm:</h4>
                          <p className="text-muted-foreground">{fault.solution}</p>
                        </div>

                        <button
                          onClick={() => handleSimulate(fault.id)}
                          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-safety-red/10 border border-safety-red/30 text-safety-red hover:bg-safety-red/20 transition-colors font-mono text-xs font-bold"
                        >
                          <Play className="w-3.5 h-3.5" />
                          Simülatörde Simüle Et
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Faults;
