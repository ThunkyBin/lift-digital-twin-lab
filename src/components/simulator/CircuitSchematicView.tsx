import { useElevatorStore } from '@/store/elevatorStore';
import { faultScenarios } from '@/data/elevatorComponents';
import MRLSchematic from './schematics/MRLSchematic';
import GearedSchematic from './schematics/GearedSchematic';
import HydraulicSchematic from './schematics/HydraulicSchematic';
import FreightSchematic from './schematics/FreightSchematic';
import SchematicDetailPanel from './schematics/SchematicDetailPanel';
import FaultPathOverlay from './schematics/FaultPathOverlay';
import SchematicMultimeter from './schematics/SchematicMultimeter';
import SchematicTooltip from './schematics/SchematicTooltip';
import WireDetailPanel from './schematics/WireDetailPanel';
import SchematicSearch from './schematics/SchematicSearch';
import SchematicPrintExport from './schematics/SchematicPrintExport';
import SchematicTutorial from './schematics/SchematicTutorial';
import { useCallback, useRef, useState, useEffect } from 'react';
import { ZoomIn, ZoomOut, Maximize } from 'lucide-react';

const CircuitSchematicView = () => {
  const { elevatorType, activeFaultId, selectedComponentId, selectComponent } = useElevatorStore();
  const activeFault = faultScenarios.find(f => f.id === activeFaultId);

  const schematicMap = {
    'mrl-gearless': MRLSchematic,
    'machine-room-geared': GearedSchematic,
    'hydraulic': HydraulicSchematic,
    'freight': FreightSchematic,
  };

  const titleMap: Record<string, string> = {
    'mrl-gearless': 'MRL Dişlisiz — VVVF Sürücü Devresi',
    'machine-room-geared': 'Dişlili Asansör Devresi',
    'hydraulic': 'Hidrolik Asansör Devresi',
    'freight': 'Yük Asansörü Devresi',
  };

  const SchematicComponent = schematicMap[elevatorType] || MRLSchematic;

  // Zoom & Pan state
  const [scale, setScale] = useState(1);
  const [translate, setTranslate] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [selectedWireId, setSelectedWireId] = useState<string | null>(null);
  const panStart = useRef({ x: 0, y: 0 });
  const translateStart = useRef({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const schematicRef = useRef<HTMLDivElement>(null);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setScale(prev => Math.min(4, Math.max(0.3, prev + delta)));
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button === 1 || (e.button === 0 && e.altKey)) {
      e.preventDefault();
      setIsPanning(true);
      panStart.current = { x: e.clientX, y: e.clientY };
      translateStart.current = { ...translate };
    }
  }, [translate]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isPanning) return;
    setTranslate({
      x: translateStart.current.x + (e.clientX - panStart.current.x),
      y: translateStart.current.y + (e.clientY - panStart.current.y),
    });
  }, [isPanning]);

  const handleMouseUp = useCallback(() => {
    setIsPanning(false);
  }, []);

  useEffect(() => {
    const handler = () => setIsPanning(false);
    window.addEventListener('mouseup', handler);
    return () => window.removeEventListener('mouseup', handler);
  }, []);

  const resetView = () => {
    setScale(1);
    setTranslate({ x: 0, y: 0 });
  };

  return (
    <div
      ref={containerRef}
      className="w-full h-full bg-background overflow-hidden relative"
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      style={{ cursor: isPanning ? 'grabbing' : 'default' }}
    >
      {/* Fault banner */}
      {activeFault && (
        <div className="absolute top-2 left-2 right-2 z-30 px-3 py-2 rounded-lg border border-destructive/40 bg-destructive/5 backdrop-blur-sm flex items-center gap-2">
          <span className="text-destructive text-lg">⚠</span>
          <div>
            <div className="text-xs font-mono font-bold text-destructive">{activeFault.name}</div>
            <div className="text-[10px] font-mono text-muted-foreground">{activeFault.description}</div>
          </div>
        </div>
      )}

      {/* Zoom controls + Print/Export */}
      <div className="absolute top-2 right-2 z-30 flex flex-col gap-1">
        <button
          onClick={() => setScale(prev => Math.min(4, prev + 0.2))}
          className="w-8 h-8 rounded bg-card/90 backdrop-blur-sm border border-border flex items-center justify-center hover:bg-secondary/80 transition-colors"
        >
          <ZoomIn className="w-3.5 h-3.5 text-foreground" />
        </button>
        <button
          onClick={() => setScale(prev => Math.max(0.3, prev - 0.2))}
          className="w-8 h-8 rounded bg-card/90 backdrop-blur-sm border border-border flex items-center justify-center hover:bg-secondary/80 transition-colors"
        >
          <ZoomOut className="w-3.5 h-3.5 text-foreground" />
        </button>
        <button
          onClick={resetView}
          className="w-8 h-8 rounded bg-card/90 backdrop-blur-sm border border-border flex items-center justify-center hover:bg-secondary/80 transition-colors"
        >
          <Maximize className="w-3.5 h-3.5 text-foreground" />
        </button>
        <div className="text-[9px] font-mono text-muted-foreground text-center mt-0.5 bg-card/80 rounded px-1 py-0.5">
          {Math.round(scale * 100)}%
        </div>
        <div className="mt-1">
          <SchematicPrintExport containerRef={schematicRef} title={titleMap[elevatorType] || 'Asansör Şematik Devresi'} />
        </div>
      </div>

      {/* Zoomable/pannable schematic */}
      <div
        ref={schematicRef}
        className="w-full h-full p-4"
        style={{
          transform: `translate(${translate.x}px, ${translate.y}px) scale(${scale})`,
          transformOrigin: 'center center',
          transition: isPanning ? 'none' : 'transform 0.1s ease-out',
        }}
      >
        <SchematicComponent onWireClick={setSelectedWireId} />
      </div>

      {/* Wire detail panel */}
      <WireDetailPanel wireId={selectedWireId} onClose={() => setSelectedWireId(null)} />

      {/* Component detail panel */}
      <SchematicDetailPanel
        componentId={selectedComponentId}
        onClose={() => selectComponent(null)}
      />

      {/* Fault path animation overlay */}
      <FaultPathOverlay />

      {/* Schematic multimeter */}
      <SchematicMultimeter />

      {/* Search */}
      <SchematicSearch onWireSelect={setSelectedWireId} />

      {/* Tutorial */}
      <SchematicTutorial />

      {/* Tooltip */}
      <SchematicTooltip />

      {/* Help text */}
      <div className="absolute bottom-3 right-3 text-[9px] font-mono text-muted-foreground bg-card/80 backdrop-blur-sm px-2 py-1 rounded border border-border z-20">
        Scroll: Yakınlaştır • Alt+Sürükle: Kaydır • Tıkla: Detay • Kabloya tıkla: Kablo bilgisi
      </div>
    </div>
  );
};

export default CircuitSchematicView;
