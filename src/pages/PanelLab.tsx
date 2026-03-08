import Header from '@/components/layout/Header';
import { elevatorComponents, categoryLabels } from '@/data/elevatorComponents';
import { useState } from 'react';
import { Wrench, Zap, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { motion, AnimatePresence } from 'framer-motion';

const panelComponents = elevatorComponents.filter(c =>
  ['electrical', 'control', 'drive'].includes(c.category)
);

const PanelLab = () => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const filtered = panelComponents.filter(c => {
    if (!search) return true;
    const q = search.toLowerCase();
    return c.name.toLowerCase().includes(q) || c.nameEn.toLowerCase().includes(q);
  });

  const selected = panelComponents.find(c => c.id === selectedId);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="pt-14 flex h-[calc(100vh-56px)]">
        {/* Panel view */}
        <div className="flex-1 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Wrench className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground">Kumanda Panosu Laboratuvarı</h1>
              <p className="text-xs text-muted-foreground">Pano içi bileşenleri keşfedin</p>
            </div>
          </div>

          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Bileşen ara..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 bg-secondary border-border"
            />
          </div>

          {/* Panel grid layout */}
          <div className="industrial-panel p-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {filtered.map(comp => {
                const cat = categoryLabels[comp.category];
                const isSelected = selectedId === comp.id;
                return (
                  <button
                    key={comp.id}
                    onClick={() => setSelectedId(isSelected ? null : comp.id)}
                    className={`p-3 rounded border text-left transition-all ${
                      isSelected
                        ? 'border-primary bg-primary/5 border-glow'
                        : 'border-border hover:border-primary/30 hover:bg-secondary/30'
                    }`}
                  >
                    <div className="w-8 h-8 rounded mb-2 flex items-center justify-center" style={{ backgroundColor: cat.color + '20' }}>
                      <Zap className="w-4 h-4" style={{ color: cat.color }} />
                    </div>
                    <div className="text-xs font-medium text-foreground">{comp.name}</div>
                    <div className="text-[10px] font-mono text-muted-foreground">{comp.nameEn}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Detail panel */}
        <AnimatePresence>
          {selected && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 320, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="border-l border-border bg-card overflow-y-auto"
            >
              <div className="p-4">
                <h3 className="text-sm font-bold text-foreground mb-1">{selected.name}</h3>
                <p className="text-[10px] font-mono text-muted-foreground mb-3">{selected.nameEn}</p>
                <p className="text-xs text-muted-foreground mb-4">{selected.description}</p>

                <div className="space-y-3 text-xs">
                  <div className="p-2 rounded bg-secondary/50">
                    <div className="font-medium text-foreground mb-1">Görev:</div>
                    <div className="text-muted-foreground">{selected.function}</div>
                  </div>

                  <div className="p-2 rounded bg-secondary/50">
                    <div className="font-medium text-foreground mb-1">Konum:</div>
                    <div className="text-muted-foreground">{selected.location}</div>
                  </div>

                  <div className="p-2 rounded bg-secondary/50">
                    <div className="font-medium text-foreground mb-1">Başlangıç Açıklaması:</div>
                    <div className="text-muted-foreground">{selected.beginnerExplanation}</div>
                  </div>

                  <div className="p-2 rounded bg-secondary/50">
                    <div className="font-medium text-foreground mb-1">Teknik Detay:</div>
                    <div className="text-muted-foreground">{selected.expertExplanation}</div>
                  </div>

                  {selected.faults.length > 0 && (
                    <div className="p-2 rounded bg-safety-red/5 border border-safety-red/20">
                      <div className="font-medium text-safety-red mb-1">Olası Arızalar:</div>
                      {selected.faults.map(f => (
                        <div key={f.id} className="text-muted-foreground mb-1">• {f.name}: {f.solution}</div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default PanelLab;
