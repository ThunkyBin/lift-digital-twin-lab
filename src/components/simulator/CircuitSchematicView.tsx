import { useElevatorStore } from '@/store/elevatorStore';
import { faultScenarios } from '@/data/elevatorComponents';
import MRLSchematic from './schematics/MRLSchematic';
import GearedSchematic from './schematics/GearedSchematic';
import HydraulicSchematic from './schematics/HydraulicSchematic';
import FreightSchematic from './schematics/FreightSchematic';
import SchematicDetailPanel from './schematics/SchematicDetailPanel';
import FaultPathOverlay from './schematics/FaultPathOverlay';

const CircuitSchematicView = () => {
  const { elevatorType, activeFaultId, selectedComponentId, selectComponent } = useElevatorStore();
  const activeFault = faultScenarios.find(f => f.id === activeFaultId);

  const schematicMap = {
    'mrl-gearless': MRLSchematic,
    'machine-room-geared': GearedSchematic,
    'hydraulic': HydraulicSchematic,
    'freight': FreightSchematic,
  };

  const SchematicComponent = schematicMap[elevatorType] || MRLSchematic;

  return (
    <div className="w-full h-full bg-background p-4 overflow-auto scrollbar-industrial relative">
      {activeFault && (
        <div className="mb-2 px-3 py-2 rounded-lg border border-safety-red/40 bg-safety-red/5 flex items-center gap-2">
          <span className="text-safety-red text-lg">⚠</span>
          <div>
            <div className="text-xs font-mono font-bold text-safety-red">{activeFault.name}</div>
            <div className="text-[10px] font-mono text-muted-foreground">{activeFault.description} — Etkilenen bileşenler kırmızı ile vurgulandı</div>
          </div>
        </div>
      )}

      <SchematicComponent />

      {/* Component detail panel */}
      <SchematicDetailPanel
        componentId={selectedComponentId}
        onClose={() => selectComponent(null)}
      />

      {/* Fault path animation overlay */}
      <FaultPathOverlay />
    </div>
  );
};

export default CircuitSchematicView;
