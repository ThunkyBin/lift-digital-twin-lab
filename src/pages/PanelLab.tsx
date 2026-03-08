import Header from '@/components/layout/Header';
import { elevatorComponents, categoryLabels } from '@/data/elevatorComponents';
import { useState } from 'react';
import { Wrench, Zap, Search, LayoutGrid, Monitor } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { motion, AnimatePresence } from 'framer-motion';
import PanelInterior, { panelItems } from '@/components/panel-lab/PanelInterior';

const panelComponents = elevatorComponents.filter(c =>
  ['electrical', 'control', 'drive'].includes(c.category)
);

type ViewMode = 'panel' | 'grid';

const PanelLab = () => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('panel');

  const filtered = panelComponents.filter(c => {
    if (!search) return true;
    const q = search.toLowerCase();
    return c.name.toLowerCase().includes(q) || c.nameEn.toLowerCase().includes(q);
  });

  // Resolve detail: panel item → linked elevatorComponent, or panel item info
  const panelItem = panelItems.find(p => p.id === selectedId);
  const linkedComponent = panelItem?.componentId
    ? panelComponents.find(c => c.id === panelItem.componentId)
    : null;

  // For grid mode, look up directly
  const gridSelected = panelComponents.find(c => c.id === selectedId);

  const detail = viewMode === 'panel'
    ? linkedComponent || (panelItem ? { name: panelItem.label, nameEn: panelItem.labelEn, description: `Tip: ${panelItem.type}`, rating: panelItem.rating } : null)
    : gridSelected;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="pt-14 flex h-[calc(100vh-56px)]">
        {/* Main panel area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex items-center gap-3 px-6 pt-6 pb-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Wrench className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1">
              <h1 className="text-lg font-bold text-foreground">Kumanda Panosu Laboratuvarı</h1>
              <p className="text-xs text-muted-foreground">Pano içi bileşenleri keşfedin — tıklayarak detay görün</p>
            </div>
            {/* View toggle */}
            <div className="flex gap-1 bg-secondary rounded-lg p-1">
              <button
                onClick={() => { setViewMode('panel'); setSelectedId(null); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono transition-colors ${viewMode === 'panel' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
              >
                <Monitor className="w-3.5 h-3.5" />
                PANO
              </button>
              <button
                onClick={() => { setViewMode('grid'); setSelectedId(null); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono transition-colors ${viewMode === 'grid' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                LİSTE
              </button>
            </div>
          </div>

          {viewMode === 'grid' && (
            <div className="px-6 pb-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Bileşen ara..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="pl-9 bg-secondary border-border"
                />
              </div>
            </div>
          )}

          <div className="flex-1 overflow-auto px-6 pb-6">
            {viewMode === 'panel' ? (
              <div className="industrial-panel p-4 h-full flex items-center justify-center">
                <div className="w-full max-w-[640px]">
                  <PanelInterior selectedId={selectedId} onSelect={setSelectedId} />
                </div>
              </div>
            ) : (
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
            )}
          </div>
        </div>

        {/* Detail panel */}
        <AnimatePresence>
          {detail && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 340, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="border-l border-border bg-card overflow-y-auto flex-shrink-0"
            >
              <div className="p-4">
                {/* Full component detail */}
                {'function' in detail ? (
                  <>
                    <h3 className="text-sm font-bold text-foreground mb-1">{(detail as any).name}</h3>
                    <p className="text-[10px] font-mono text-muted-foreground mb-3">{(detail as any).nameEn}</p>
                    <p className="text-xs text-muted-foreground mb-4">{(detail as any).description}</p>

                    <div className="space-y-3 text-xs">
                      <div className="p-2 rounded bg-secondary/50">
                        <div className="font-medium text-foreground mb-1">Görev:</div>
                        <div className="text-muted-foreground">{(detail as any).function}</div>
                      </div>
                      <div className="p-2 rounded bg-secondary/50">
                        <div className="font-medium text-foreground mb-1">Konum:</div>
                        <div className="text-muted-foreground">{(detail as any).location}</div>
                      </div>
                      <div className="p-2 rounded bg-secondary/50">
                        <div className="font-medium text-foreground mb-1">Başlangıç Açıklaması:</div>
                        <div className="text-muted-foreground">{(detail as any).beginnerExplanation}</div>
                      </div>
                      <div className="p-2 rounded bg-secondary/50">
                        <div className="font-medium text-foreground mb-1">Teknik Detay:</div>
                        <div className="text-muted-foreground">{(detail as any).expertExplanation}</div>
                      </div>
                      {(detail as any).faults?.length > 0 && (
                        <div className="p-2 rounded bg-safety-red/5 border border-safety-red/20">
                          <div className="font-medium text-safety-red mb-1">Olası Arızalar:</div>
                          {(detail as any).faults.map((f: any) => (
                            <div key={f.id} className="text-muted-foreground mb-1">• {f.name}: {f.solution}</div>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  /* Panel-only item (no linked component) */
                  <>
                    <h3 className="text-sm font-bold text-foreground mb-1">{(detail as any).name}</h3>
                    <p className="text-[10px] font-mono text-muted-foreground mb-3">{(detail as any).nameEn}</p>
                    <p className="text-xs text-muted-foreground mb-4">{(detail as any).description}</p>
                    {(detail as any).rating && (
                      <div className="p-2 rounded bg-secondary/50 text-xs">
                        <div className="font-medium text-foreground mb-1">Değer:</div>
                        <div className="text-muted-foreground font-mono">{(detail as any).rating}</div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default PanelLab;
