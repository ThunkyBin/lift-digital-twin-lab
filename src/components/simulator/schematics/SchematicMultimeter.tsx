import { useElevatorStore } from '@/store/elevatorStore';
import { Zap } from 'lucide-react';

// Maps schematic component IDs to multimeter terminal IDs
const componentToTerminal: Record<string, { terminalId: string; label: string }> = {
  'main-switch': { terminalId: 'L1-N', label: 'L1-N (Faz-Nötr)' },
  'vvvf-drive': { terminalId: 'motor-U-V', label: 'Motor U-V' },
  'motor': { terminalId: 'motor-winding', label: 'Motor Sargısı' },
  'brake': { terminalId: 'brake-coil', label: 'Fren Bobini' },
  'encoder': { terminalId: 'encoder-signal', label: 'Enkoder Sinyali' },
  'main-contactor': { terminalId: 'L1-L2', label: 'L1-L2 (Faz-Faz)' },
  'door-lock': { terminalId: 'door-lock-contact', label: 'Kapı Kilidi Kontağı' },
  'rescue-device': { terminalId: 'battery', label: 'Akü' },
  'door-operator': { terminalId: 'control-24v', label: 'Kumanda 24V DC' },
  'speed-governor': { terminalId: 'safety-chain-start', label: 'Emniyet Zinciri Başı' },
  'safety-gear': { terminalId: 'safety-chain-end', label: 'Emniyet Zinciri Sonu' },
  'landing-door': { terminalId: 'door-lock-contact', label: 'Kapı Kilidi Kontağı' },
  'photocell': { terminalId: 'control-24v', label: 'Kumanda 24V DC' },
};

export const getTerminalForComponent = (componentId: string) => {
  return componentToTerminal[componentId] || null;
};

/** Handle schematic click: if multimeter active, set probe instead of selecting component */
export const handleSchematicClick = (
  componentId: string,
  multimeter: { isActive: boolean; probeA: string | null; probeB: string | null },
  setProbe: (probe: 'A' | 'B', terminalId: string | null) => void,
  measureReading: () => void,
  selectComponent: (id: string | null) => void,
) => {
  if (!multimeter.isActive) {
    selectComponent(componentId);
    return;
  }

  const terminal = getTerminalForComponent(componentId);
  if (!terminal) {
    selectComponent(componentId);
    return;
  }

  if (!multimeter.probeA) {
    setProbe('A', terminal.terminalId);
  } else if (!multimeter.probeB) {
    setProbe('B', terminal.terminalId);
    // Auto-measure after setting both probes
    setTimeout(() => measureReading(), 50);
  } else {
    // Reset and start over
    setProbe('A', terminal.terminalId);
    setProbe('B', null);
  }
};

const SchematicMultimeter = () => {
  const { multimeter, setMultimeterMode, setProbe, measureReading, toggleMultimeter } = useElevatorStore();

  const modes: { key: typeof multimeter.mode; label: string }[] = [
    { key: 'ac-voltage', label: 'V AC' },
    { key: 'dc-voltage', label: 'V DC' },
    { key: 'resistance', label: 'Ω' },
    { key: 'continuity', label: ')))' },
  ];

  const getTerminalLabel = (terminalId: string | null) => {
    if (!terminalId) return '—';
    const entry = Object.values(componentToTerminal).find(t => t.terminalId === terminalId);
    return entry?.label || terminalId;
  };

  return (
    <div className="absolute bottom-3 left-3 z-20">
      {/* Toggle button */}
      <button
        onClick={toggleMultimeter}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold transition-all ${
          multimeter.isActive
            ? 'bg-primary text-primary-foreground shadow-lg'
            : 'bg-card/90 backdrop-blur-sm border border-border text-muted-foreground hover:text-foreground'
        }`}
      >
        <Zap className="w-3 h-3" />
        MULTİMETRE
      </button>

      {/* Panel */}
      {multimeter.isActive && (
        <div className="mt-2 w-64 bg-card/95 backdrop-blur-sm border border-border rounded-lg shadow-xl overflow-hidden">
          {/* Display */}
          <div className="p-3 bg-background/50 border-b border-border">
            <div className="text-xl font-mono font-bold text-primary text-center tabular-nums">
              {multimeter.reading !== null ? (
                multimeter.mode === 'continuity' ? (
                  multimeter.reading === 1 ? (
                    <span className="text-green-500">BİP ✓</span>
                  ) : (
                    <span className="text-destructive">AÇIK ✗</span>
                  )
                ) : (
                  `${multimeter.reading.toFixed(multimeter.mode === 'resistance' ? 0 : 1)} ${multimeter.unit}`
                )
              ) : (
                <span className="text-muted-foreground">---</span>
              )}
            </div>
          </div>

          {/* Mode */}
          <div className="flex gap-1 p-2">
            {modes.map(m => (
              <button
                key={m.key}
                onClick={() => setMultimeterMode(m.key)}
                className={`flex-1 py-1 rounded text-[9px] font-mono font-bold transition-colors ${
                  multimeter.mode === m.key
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-muted-foreground hover:text-foreground'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Probes */}
          <div className="px-2 pb-1 space-y-1">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-destructive" />
              <span className="text-[9px] font-mono text-muted-foreground flex-1">
                A: {getTerminalLabel(multimeter.probeA)}
              </span>
              {multimeter.probeA && (
                <button onClick={() => setProbe('A', null)} className="text-[8px] text-muted-foreground hover:text-foreground">✕</button>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-foreground" />
              <span className="text-[9px] font-mono text-muted-foreground flex-1">
                B: {getTerminalLabel(multimeter.probeB)}
              </span>
              {multimeter.probeB && (
                <button onClick={() => setProbe('B', null)} className="text-[8px] text-muted-foreground hover:text-foreground">✕</button>
              )}
            </div>
          </div>

          {/* Hint */}
          <div className="px-2 pb-2">
            <div className="p-1.5 rounded bg-primary/5 border border-primary/20 text-[8px] font-mono text-primary">
              💡 Şematik üzerinde bileşenlere tıklayarak prob bağlayın
            </div>
          </div>

          {/* Measure button */}
          {multimeter.probeA && multimeter.probeB && (
            <div className="px-2 pb-2">
              <button
                onClick={measureReading}
                className="w-full py-1.5 rounded bg-primary text-primary-foreground text-[10px] font-mono font-bold hover:bg-primary/90 transition-colors"
              >
                YENİDEN ÖLÇ
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SchematicMultimeter;
