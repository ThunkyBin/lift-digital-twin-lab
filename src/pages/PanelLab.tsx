import Header from '@/components/layout/Header';
import ModuleCompleteButton from '@/components/progress/ModuleCompleteButton';
import { elevatorComponents, categoryLabels } from '@/data/elevatorComponents';
import { useState, useRef, useCallback, useMemo } from 'react';
import { Wrench, Zap, Search, LayoutGrid, Monitor, Cable, ZoomIn, ZoomOut, Maximize, Settings, BarChart3 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { motion, AnimatePresence } from 'framer-motion';
import PanelInterior, { panelItems, wireRoutes } from '@/components/panel-lab/PanelInterior';
import { useElevatorStore, controllerBoards } from '@/store/elevatorStore';
import ControllerBoardSelector from '@/components/panel-lab/ControllerBoardSelector';
import ElevatorTypeSelector from '@/components/simulator/ElevatorTypeSelector';
import { getPanelConfig } from '@/data/panelConfigs';
import ArcodeParameterScreen from '@/components/panel-lab/ArcodeParameterScreen';
import { BrandParameterScreen, RelayControlScreen, type BrandId } from '@/components/panel-lab/BrandParameterScreen';
import ControllerComparisonTable from '@/components/panel-lab/ControllerComparisonTable';
import PanelFaultSimulator, { panelFaults } from '@/components/panel-lab/PanelFaultSimulator';
import PanelMultimeter from '@/components/panel-lab/PanelMultimeter';
import DiagnosticGuide from '@/components/panel-lab/DiagnosticGuide';
import SoundSettings from '@/components/panel-lab/SoundSettings';
import SpeedSelector from '@/components/panel-lab/SpeedSelector';
import WiringExercise from '@/components/panel-lab/WiringExercise';

const panelComponents = elevatorComponents.filter(c =>
  ['electrical', 'control', 'drive'].includes(c.category)
);

type ViewMode = 'panel' | 'grid';

const wireTypeLabels: Record<string, { name: string; color: string }> = {
  power: { name: 'Güç Hattı', color: 'hsl(var(--safety-red))' },
  control: { name: 'Kumanda Hattı', color: 'hsl(var(--copper))' },
  signal: { name: 'Sinyal Hattı', color: 'hsl(var(--accent))' },
  safety: { name: 'Güvenlik Hattı', color: 'hsl(var(--safety-green))' },
};

const PanelLab = () => {
  const elevatorType = useElevatorStore(s => s.elevatorType);
  const controllerBoard = useElevatorStore(s => s.controllerBoard);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('panel');
  const [showWires, setShowWires] = useState(false);
  const [selectedWireId, setSelectedWireId] = useState<string | null>(null);
  const [showParamScreen, setShowParamScreen] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const [activePanelFaultId, setActivePanelFaultId] = useState<string | null>(null);

  // Zoom & Pan state
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panStart = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const dragDistance = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setZoom(z => Math.min(4, Math.max(0.5, z + delta)));
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button === 0 || e.button === 1) {
      e.preventDefault();
      setIsPanning(true);
      dragDistance.current = 0;
      panStart.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
    }
  }, [pan]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isPanning) return;
    const dx = e.clientX - panStart.current.x;
    const dy = e.clientY - panStart.current.y;
    dragDistance.current = Math.sqrt(dx * dx + dy * dy);
    setPan({
      x: panStart.current.panX + dx,
      y: panStart.current.panY + dy,
    });
  }, [isPanning]);

  const handleMouseUp = useCallback(() => {
    setIsPanning(false);
  }, []);

  const resetView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  // Get type-specific panel config
  const panelConfig = useMemo(() => getPanelConfig(elevatorType, controllerBoard), [elevatorType, controllerBoard]);
  const currentItems = panelConfig.items;
  const currentWires = panelConfig.wires;

  const filtered = panelComponents.filter(c => {
    if (!search) return true;
    const q = search.toLowerCase();
    return c.name.toLowerCase().includes(q) || c.nameEn.toLowerCase().includes(q);
  });

  // Resolve detail: panel item → linked elevatorComponent, or panel item info
  const panelItem = currentItems.find(p => p.id === selectedId);
  const linkedComponent = panelItem?.componentId
    ? panelComponents.find(c => c.id === panelItem.componentId)
    : null;

  // For grid mode, look up directly
  const gridSelected = panelComponents.find(c => c.id === selectedId);

  const detail = viewMode === 'panel'
    ? linkedComponent || (panelItem ? { name: panelItem.label, nameEn: panelItem.labelEn, description: `Tip: ${panelItem.type}`, rating: panelItem.rating } : null)
    : gridSelected;

  // Selected wire info
  const selectedWire = currentWires.find(w => w.id === selectedWireId);
  const wireFrom = selectedWire ? currentItems.find(p => p.id === selectedWire.from) : null;
  const wireTo = selectedWire ? currentItems.find(p => p.id === selectedWire.to) : null;

  // Wires related to selected component
  const relatedWires = selectedId
    ? currentWires.filter(w => w.from === selectedId || w.to === selectedId)
    : [];

  // Show wire detail or component detail
  const showWireDetail = selectedWire && !detail;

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
              <h1 className="text-lg font-bold text-foreground">{panelConfig.title}</h1>
              <p className="text-xs text-muted-foreground">{panelConfig.subtitle}</p>
            </div>
            <ModuleCompleteButton moduleId="panel" />
            <ElevatorTypeSelector />
            <SpeedSelector />
            <ControllerBoardSelector />
            <button
              onClick={() => setShowComparison(!showComparison)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono transition-colors ${showComparison ? 'bg-accent text-accent-foreground' : 'bg-secondary text-muted-foreground hover:text-foreground'}`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              KARŞILAŞTIR
            </button>
            {viewMode === 'panel' && (
              <PanelFaultSimulator activeFaultId={activePanelFaultId} onActivate={setActivePanelFaultId} />
            )}
            {viewMode === 'panel' && (
              <PanelMultimeter activeFaultId={activePanelFaultId} selectedItemId={selectedId} onSelectItem={setSelectedId} />
            )}
            {viewMode === 'panel' && (
              <DiagnosticGuide activeFaultId={activePanelFaultId} onActivateFault={setActivePanelFaultId} />
            )}
            {viewMode === 'panel' && (
              <SoundSettings />
            )}
            {viewMode === 'panel' && (
              <WiringExercise />
            )}
            {/* Wire toggle */}
            {viewMode === 'panel' && (
              <button
                onClick={() => { setShowWires(!showWires); if (!showWires) setSelectedWireId(null); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono transition-colors ${showWires ? 'bg-accent text-accent-foreground' : 'bg-secondary text-muted-foreground hover:text-foreground'}`}
              >
                <Cable className="w-3.5 h-3.5" />
                KABLO
              </button>
            )}
            {/* View toggle */}
            <div className="flex gap-1 bg-secondary rounded-lg p-1">
              <button
                onClick={() => { setViewMode('panel'); setSelectedId(null); setSelectedWireId(null); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono transition-colors ${viewMode === 'panel' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
              >
                <Monitor className="w-3.5 h-3.5" />
                PANO
              </button>
              <button
                onClick={() => { setViewMode('grid'); setSelectedId(null); setSelectedWireId(null); }}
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

          <div className="flex-1 overflow-hidden px-6 pb-6">
            {showComparison ? (
              <div className="h-full overflow-y-auto">
                <ControllerComparisonTable onClose={() => setShowComparison(false)} />
              </div>
            ) : viewMode === 'panel' ? (
              <div
                ref={containerRef}
                className="industrial-panel h-full relative overflow-hidden select-none"
                onWheel={handleWheel}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                style={{ cursor: isPanning ? 'grabbing' : 'grab' }}
              >
                {/* Zoom controls */}
                <div className="absolute top-3 right-3 z-10 flex flex-col gap-1">
                  <button onClick={() => setZoom(z => Math.min(4, z + 0.25))}
                    className="w-8 h-8 rounded bg-card/90 backdrop-blur-sm border border-border flex items-center justify-center hover:bg-secondary/80 transition-colors">
                    <ZoomIn className="w-4 h-4 text-foreground" />
                  </button>
                  <button onClick={() => setZoom(z => Math.max(0.5, z - 0.25))}
                    className="w-8 h-8 rounded bg-card/90 backdrop-blur-sm border border-border flex items-center justify-center hover:bg-secondary/80 transition-colors">
                    <ZoomOut className="w-4 h-4 text-foreground" />
                  </button>
                  <button onClick={resetView}
                    className="w-8 h-8 rounded bg-card/90 backdrop-blur-sm border border-border flex items-center justify-center hover:bg-secondary/80 transition-colors">
                    <Maximize className="w-4 h-4 text-foreground" />
                  </button>
                  <div className="text-[9px] font-mono text-muted-foreground text-center mt-0.5">
                    {Math.round(zoom * 100)}%
                  </div>
                </div>
                {/* Zoom hint */}
                {zoom === 1 && pan.x === 0 && pan.y === 0 && (
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 text-[10px] font-mono text-muted-foreground/50 pointer-events-none">
                    Sol tık sürükle: Kaydır · Kısa tık: Seç · Tekerlek: Yakınlaştır
                  </div>
                )}
                {/* Mini-map */}
                {zoom > 1.1 && (
                  <div className="absolute bottom-3 left-3 z-10 w-[120px] h-[90px] rounded border border-border bg-card/90 backdrop-blur-sm overflow-hidden shadow-lg">
                    <div className="w-full h-full relative">
                      {/* Thumbnail of panel */}
                      <div className="absolute inset-0 flex items-center justify-center" style={{ transform: 'scale(0.12)', transformOrigin: 'center center' }}>
                        <div className="w-[640px]">
                          <PanelInterior
                            selectedId={selectedId}
                            onSelect={() => {}}
                            showWires={showWires}
                            selectedWireId={null}
                            onWireSelect={() => {}}
                          />
                        </div>
                      </div>
                      {/* Viewport indicator */}
                      <div
                        className="absolute border-2 border-primary/70 bg-primary/10 rounded-sm pointer-events-none"
                        style={{
                          width: `${Math.min(100, 100 / zoom)}%`,
                          height: `${Math.min(100, 100 / zoom)}%`,
                          left: `${50 - (pan.x / (6.4 * zoom)) - 50 / zoom}%`,
                          top: `${50 - (pan.y / (4.8 * zoom)) - 50 / zoom}%`,
                        }}
                      />
                    </div>
                    <div className="absolute bottom-0.5 right-1 text-[7px] font-mono text-muted-foreground/60">
                      {Math.round(zoom * 100)}%
                    </div>
                  </div>
                )}
                <div
                  className="w-full h-full flex items-center justify-center"
                  style={{
                    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                    transformOrigin: 'center center',
                    transition: isPanning ? 'none' : 'transform 0.15s ease-out',
                  }}
                >
                  <div className="w-full max-w-[640px]">
                    <PanelInterior
                      selectedId={selectedId}
                      onSelect={(id) => { if (dragDistance.current < 5) { setSelectedId(id); setSelectedWireId(null); } }}
                      showWires={showWires}
                      selectedWireId={selectedWireId}
                      onWireSelect={(id) => { if (dragDistance.current < 5) { setSelectedWireId(id); setSelectedId(null); } }}
                      customItems={currentItems}
                      customWires={currentWires}
                      panelFaultIds={activePanelFaultId ? (panelFaults.find(f => f.id === activePanelFaultId)?.affectedItemIds || []) : []}
                      panelFaultType={activePanelFaultId ? (panelFaults.find(f => f.id === activePanelFaultId)?.faultType || '') : ''}
                    />
                  </div>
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
          {(detail || selectedWire) && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 340, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="border-l border-border bg-card overflow-y-auto flex-shrink-0"
            >
              <div className="p-4">
                {/* Wire detail */}
                {selectedWire && !detail ? (
                  <>
                    <div className="flex items-center gap-2 mb-3">
                      <Cable className="w-4 h-4" style={{ color: selectedWire.color }} />
                      <div
                        className="px-2 py-0.5 rounded text-[10px] font-mono font-medium"
                        style={{ backgroundColor: selectedWire.color + '20', color: selectedWire.color, border: `1px solid ${selectedWire.color}40` }}
                      >
                        {wireTypeLabels[selectedWire.type]?.name || selectedWire.type}
                      </div>
                    </div>
                    <h3 className="text-sm font-bold text-foreground mb-1">{selectedWire.signal}</h3>
                    <p className="text-[10px] font-mono text-muted-foreground mb-3">{selectedWire.signalEn}</p>
                    <p className="text-xs text-muted-foreground mb-4 leading-relaxed">{selectedWire.description}</p>

                    {selectedWire.voltage && (
                      <div className="p-2 rounded bg-secondary/50 text-xs mb-3">
                        <div className="font-medium text-foreground mb-1">Gerilim / Tip:</div>
                        <div className="text-muted-foreground font-mono">{selectedWire.voltage}</div>
                      </div>
                    )}

                    <div className="p-2 rounded bg-secondary/50 text-xs mb-3">
                      <div className="font-medium text-foreground mb-1">Bağlantı:</div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <button
                          onClick={() => { setSelectedId(selectedWire.from); setSelectedWireId(null); }}
                          className="px-2 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-mono hover:bg-primary/20 transition-colors"
                        >
                          {wireFrom?.labelEn?.split(' - ')[0] || selectedWire.from}
                        </button>
                        <span className="text-muted-foreground">→</span>
                        <button
                          onClick={() => { setSelectedId(selectedWire.to); setSelectedWireId(null); }}
                          className="px-2 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-mono hover:bg-primary/20 transition-colors"
                        >
                          {wireTo?.labelEn?.split(' - ')[0] || selectedWire.to}
                        </button>
                      </div>
                    </div>

                    {/* Wire color indicator */}
                    <div className="p-2 rounded bg-secondary/50 text-xs">
                      <div className="font-medium text-foreground mb-1">Kablo Rengi:</div>
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-3 rounded" style={{ backgroundColor: selectedWire.color }} />
                        <span className="text-muted-foreground font-mono">{selectedWire.type === 'power' ? 'Kırmızı / Siyah / Kahverengi' : selectedWire.type === 'safety' ? 'Yeşil / Sarı' : selectedWire.type === 'control' ? 'Mavi / Gri' : 'Beyaz / Mor'}</span>
                      </div>
                    </div>
                  </>
                ) : detail && 'function' in detail ? (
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
                      {/* Related wires for this component */}
                      {showWires && relatedWires.length > 0 && (
                        <div className="p-2 rounded bg-secondary/50">
                          <div className="font-medium text-foreground mb-2">Bağlı Kablolar:</div>
                          <div className="space-y-1.5">
                            {relatedWires.map(w => (
                              <button
                                key={w.id}
                                onClick={() => { setSelectedWireId(w.id); setSelectedId(null); }}
                                className="flex items-center gap-2 w-full text-left px-2 py-1 rounded hover:bg-primary/10 transition-colors"
                              >
                                <div className="w-3 h-1.5 rounded" style={{ backgroundColor: w.color }} />
                                <span className="text-[10px] font-mono text-muted-foreground">{w.signal}</span>
                                <span className="text-[9px] text-muted-foreground/50 ml-auto">{w.voltage}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                ) : detail ? (
                  <>
                    <h3 className="text-sm font-bold text-foreground mb-1">{(detail as any).name}</h3>
                    <p className="text-[10px] font-mono text-muted-foreground mb-3">{(detail as any).nameEn}</p>
                    <p className="text-xs text-muted-foreground mb-4">{(detail as any).description}</p>
                    {(detail as any).rating && (
                      <div className="p-2 rounded bg-secondary/50 text-xs mb-3">
                        <div className="font-medium text-foreground mb-1">Değer:</div>
                        <div className="text-muted-foreground font-mono">{(detail as any).rating}</div>
                      </div>
                    )}

                    {/* Controller board tech specs — all boards */}
                    {(() => {
                      if (panelItem?.id !== 'plc1') return null;
                      const boardSpec = controllerBoards.find(b => b.id === controllerBoard);
                      const tech = boardSpec?.techSpecs;
                      if (!tech) return null;
                      return (
                        <div className="space-y-2 text-xs mb-3">
                          <div className="flex items-center gap-2 mb-1">
                            <div className="w-2 h-2 rounded-full bg-accent" />
                            <span className="font-bold text-accent-foreground text-[11px]">Kart Teknik Özellikleri</span>
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            <div className="p-1.5 rounded bg-secondary/50">
                              <div className="text-[9px] text-muted-foreground">Firmware</div>
                              <div className="font-mono font-bold text-foreground">{tech.firmware}</div>
                            </div>
                            <div className="p-1.5 rounded bg-secondary/50">
                              <div className="text-[9px] text-muted-foreground">Max Kat</div>
                              <div className="font-mono font-bold text-foreground">{tech.maxFloors}</div>
                            </div>
                            <div className="p-1.5 rounded bg-secondary/50">
                              <div className="text-[9px] text-muted-foreground">Dijital Giriş</div>
                              <div className="font-mono font-bold text-foreground">{tech.digitalInputs} DI</div>
                            </div>
                            <div className="p-1.5 rounded bg-secondary/50">
                              <div className="text-[9px] text-muted-foreground">Dijital Çıkış</div>
                              <div className="font-mono font-bold text-foreground">{tech.digitalOutputs} DO</div>
                            </div>
                            <div className="p-1.5 rounded bg-secondary/50">
                              <div className="text-[9px] text-muted-foreground">Analog Giriş</div>
                              <div className="font-mono font-bold text-foreground">{tech.analogInputs} AI</div>
                            </div>
                            <div className="p-1.5 rounded bg-secondary/50">
                              <div className="text-[9px] text-muted-foreground">Analog Çıkış</div>
                              <div className="font-mono font-bold text-foreground">{tech.analogOutputs} AO</div>
                            </div>
                          </div>
                          <div className="p-1.5 rounded bg-secondary/50">
                            <div className="text-[9px] text-muted-foreground mb-0.5">Hafıza</div>
                            <div className="font-mono text-foreground text-[10px]">{tech.memory}</div>
                          </div>
                          <div className="p-1.5 rounded bg-secondary/50">
                            <div className="text-[9px] text-muted-foreground mb-0.5">Besleme</div>
                            <div className="font-mono text-foreground text-[10px]">{tech.powerSupply}</div>
                          </div>
                          <div className="p-1.5 rounded bg-secondary/50">
                            <div className="text-[9px] text-muted-foreground mb-0.5">Boyut</div>
                            <div className="font-mono text-foreground text-[10px]">{tech.dimensions}</div>
                          </div>
                          <div className="p-1.5 rounded bg-secondary/50">
                            <div className="text-[9px] text-muted-foreground mb-1">Haberleşme</div>
                            <div className="space-y-0.5">
                              {tech.communication.map((c, i) => (
                                <div key={i} className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                                  <div className="w-1 h-1 rounded-full bg-accent/60" />
                                  {c}
                                </div>
                              ))}
                            </div>
                          </div>
                          <div className="p-1.5 rounded bg-secondary/50">
                            <div className="text-[9px] text-muted-foreground mb-1">Sertifikalar</div>
                            <div className="flex flex-wrap gap-1">
                              {tech.certifications.map((c, i) => (
                                <span key={i} className="px-1.5 py-0.5 rounded bg-primary/10 text-primary text-[8px] font-mono font-bold">{c}</span>
                              ))}
                            </div>
                          </div>
                          <div className="p-1.5 rounded bg-secondary/50">
                            <div className="text-[9px] text-muted-foreground mb-1">Özel Özellikler</div>
                            <div className="space-y-0.5">
                              {tech.specialFeatures.map((f, i) => (
                                <div key={i} className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                                  <div className="w-1 h-1 rounded-full bg-primary/50" />
                                  {f}
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                    {/* ARCODE / Controller board drive specs */}
                    {(() => {
                      const boardSpec = controllerBoards.find(b => b.id === controllerBoard);
                      const specs = boardSpec?.driveSpecs;
                      if (!specs || panelItem?.id !== 'plc1') return null;
                      return (
                        <div className="space-y-2.5 text-xs">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                            <span className="font-bold text-primary text-[11px]">Entegre VVVF Sürücü Özellikleri</span>
                          </div>
                          <div className="p-2 rounded bg-primary/5 border border-primary/20">
                            <div className="font-medium text-foreground mb-1">Motor Kontrol Modları:</div>
                            <div className="space-y-0.5">
                              {specs.motorControlMode.map((m, i) => (
                                <div key={i} className="text-muted-foreground flex items-center gap-1.5">
                                  <div className="w-1 h-1 rounded-full bg-primary/60" />
                                  {m}
                                </div>
                              ))}
                            </div>
                          </div>
                          <div className="p-2 rounded bg-secondary/50">
                            <div className="font-medium text-foreground mb-1">Encoder Tipleri:</div>
                            <div className="space-y-0.5">
                              {specs.encoderTypes.map((e, i) => (
                                <div key={i} className="text-muted-foreground flex items-center gap-1.5">
                                  <div className="w-1 h-1 rounded-full bg-accent/60" />
                                  {e}
                                </div>
                              ))}
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="p-2 rounded bg-secondary/50">
                              <div className="font-medium text-foreground text-[10px]">Max Frekans</div>
                              <div className="text-muted-foreground font-mono font-bold">{specs.maxFrequency}</div>
                            </div>
                            <div className="p-2 rounded bg-secondary/50">
                              <div className="font-medium text-foreground text-[10px]">Max Güç</div>
                              <div className="text-muted-foreground font-mono font-bold">{specs.maxPower}</div>
                            </div>
                            <div className="p-2 rounded bg-secondary/50">
                              <div className="font-medium text-foreground text-[10px]">Giriş Gerilimi</div>
                              <div className="text-muted-foreground font-mono text-[9px]">{specs.inputVoltage}</div>
                            </div>
                            <div className="p-2 rounded bg-secondary/50">
                              <div className="font-medium text-foreground text-[10px]">Çıkış Gerilimi</div>
                              <div className="text-muted-foreground font-mono text-[9px]">{specs.outputVoltage}</div>
                            </div>
                          </div>
                          <div className="p-2 rounded bg-secondary/50">
                            <div className="font-medium text-foreground mb-1">Anahtarlama Frekansı:</div>
                            <div className="text-muted-foreground font-mono">{specs.switchingFrequency}</div>
                          </div>
                          <div className="p-2 rounded bg-secondary/50">
                            <div className="font-medium text-foreground mb-1">Fren Kontrolü:</div>
                            <div className="text-muted-foreground">{specs.brakeControl}</div>
                          </div>
                          <div className="p-2 rounded bg-secondary/50">
                            <div className="font-medium text-foreground mb-1">Haberleşme:</div>
                            <div className="space-y-0.5">
                              {specs.communication.map((c, i) => (
                                <div key={i} className="text-muted-foreground flex items-center gap-1.5">
                                  <div className="w-1 h-1 rounded-full bg-accent/60" />
                                  {c}
                                </div>
                              ))}
                            </div>
                          </div>
                          <div className="p-2 rounded bg-primary/5 border border-primary/20">
                            <div className="font-medium text-foreground mb-1">Güvenlik Fonksiyonları:</div>
                            <div className="space-y-0.5">
                              {specs.safetyFeatures.map((s, i) => (
                                <div key={i} className="text-muted-foreground flex items-center gap-1.5">
                                  <div className="w-1.5 h-1.5 rounded-full bg-primary/60" />
                                  {s}
                                </div>
                              ))}
                            </div>
                          </div>
                          <div className="p-2 rounded bg-destructive/5 border border-destructive/20">
                            <div className="font-medium text-destructive mb-1">Koruma Fonksiyonları:</div>
                            <div className="space-y-0.5">
                              {specs.protections.map((p, i) => (
                                <div key={i} className="text-muted-foreground flex items-center gap-1.5 text-[10px]">
                                  <div className="w-1 h-1 rounded-full bg-destructive/60" />
                                  {p}
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                    {/* ARCODE Parameter Screen toggle */}
                    {controllerBoard === 'arcode' && panelItem?.id === 'plc1' && (
                      <div className="mt-3">
                        <button
                          onClick={() => setShowParamScreen(!showParamScreen)}
                          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded bg-primary/10 border border-primary/20 text-primary text-[11px] font-mono font-bold hover:bg-primary/20 transition-colors"
                        >
                          <Settings className="w-3.5 h-3.5" />
                          {showParamScreen ? 'PARAMETRE MENÜSÜNÜ KAPAT' : 'PARAMETRE MENÜSÜNÜ AÇ'}
                        </button>
                        {showParamScreen && (
                          <div className="mt-2">
                            <ArcodeParameterScreen />
                          </div>
                        )}
                      </div>
                    )}

                    {/* Brand-specific Parameter Screens */}
                    {(['otis-gecb', 'kone-lcecpu', 'schindler-miconic', 'tk-mc2'] as BrandId[]).includes(controllerBoard as BrandId) && panelItem?.id === 'plc1' && (
                      <div className="mt-3">
                        <button
                          onClick={() => setShowParamScreen(!showParamScreen)}
                          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded bg-primary/10 border border-primary/20 text-primary text-[11px] font-mono font-bold hover:bg-primary/20 transition-colors"
                        >
                          <Settings className="w-3.5 h-3.5" />
                          {showParamScreen ? 'SERVİS MENÜSÜNÜ KAPAT' : 'SERVİS MENÜSÜNÜ AÇ'}
                        </button>
                        {showParamScreen && (
                          <div className="mt-2">
                            <BrandParameterScreen brandId={controllerBoard as BrandId} />
                          </div>
                        )}
                      </div>
                    )}

                    {/* Relay Control Screen */}
                    {controllerBoard === 'relay-classic' && panelItem?.id === 'plc1' && (
                      <div className="mt-3">
                        <button
                          onClick={() => setShowParamScreen(!showParamScreen)}
                          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[11px] font-mono font-bold hover:bg-amber-500/20 transition-colors"
                        >
                          <Settings className="w-3.5 h-3.5" />
                          {showParamScreen ? 'RÖLE PANELINI KAPAT' : 'RÖLE PANELİNİ AÇ'}
                        </button>
                        {showParamScreen && (
                          <div className="mt-2">
                            <RelayControlScreen />
                          </div>
                        )}
                      </div>
                    )}

                    {showWires && relatedWires.length > 0 && (
                      <div className="p-2 rounded bg-secondary/50 text-xs mt-3">
                        <div className="font-medium text-foreground mb-2">Bağlı Kablolar:</div>
                        <div className="space-y-1.5">
                          {relatedWires.map(w => (
                            <button
                              key={w.id}
                              onClick={() => { setSelectedWireId(w.id); setSelectedId(null); }}
                              className="flex items-center gap-2 w-full text-left px-2 py-1 rounded hover:bg-primary/10 transition-colors"
                            >
                              <div className="w-3 h-1.5 rounded" style={{ backgroundColor: w.color }} />
                              <span className="text-[10px] font-mono text-muted-foreground">{w.signal}</span>
                              <span className="text-[9px] text-muted-foreground/50 ml-auto">{w.voltage}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : null}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default PanelLab;
