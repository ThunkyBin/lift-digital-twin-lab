import { useElevatorStore } from '@/store/elevatorStore';
import { Zap, ZapOff } from 'lucide-react';

const terminals = [
  { id: 'L1-N', label: 'L1-N (Faz-Nötr)', group: 'Güç' },
  { id: 'L1-L2', label: 'L1-L2 (Faz-Faz)', group: 'Güç' },
  { id: 'motor-U-V', label: 'Motor U-V', group: 'Motor' },
  { id: 'motor-winding', label: 'Motor Sargısı', group: 'Motor' },
  { id: 'brake-coil', label: 'Fren Bobini', group: 'Fren' },
  { id: 'thermistor', label: 'Termistör', group: 'Motor' },
  { id: 'control-24v', label: 'Kumanda 24V DC', group: 'Kumanda' },
  { id: 'battery', label: 'Akü', group: 'Kurtarıcı' },
  { id: 'safety-chain-start', label: 'Emniyet Zinciri Başı', group: 'Emniyet' },
  { id: 'safety-chain-end', label: 'Emniyet Zinciri Sonu', group: 'Emniyet' },
  { id: 'door-lock-contact', label: 'Kapı Kilidi Kontağı', group: 'Kapı' },
  { id: 'encoder-signal', label: 'Enkoder Sinyali', group: 'Geri Besleme' },
];

const MultimeterPanel = () => {
  const { multimeter, setMultimeterMode, setProbe, measureReading } = useElevatorStore();

  if (!multimeter.isActive) return null;

  const modes: { key: typeof multimeter.mode; label: string; icon: string }[] = [
    { key: 'ac-voltage', label: 'V AC', icon: '~' },
    { key: 'dc-voltage', label: 'V DC', icon: '⎓' },
    { key: 'resistance', label: 'Ω', icon: 'Ω' },
    { key: 'continuity', label: '))))', icon: '•))' },
  ];

  return (
    <div className="absolute bottom-16 left-3 w-72 bg-card/95 backdrop-blur-sm border border-border rounded-lg shadow-xl z-20 overflow-hidden">
      {/* Header */}
      <div className="px-3 py-2 bg-secondary/50 border-b border-border flex items-center gap-2">
        <Zap className="w-3.5 h-3.5 text-primary" />
        <span className="text-[11px] font-mono font-bold text-foreground">DİJİTAL MULTİMETRE</span>
      </div>

      {/* Display */}
      <div className="mx-3 mt-2 p-3 bg-background rounded border border-border text-center">
        <div className="text-2xl font-mono font-bold text-primary tabular-nums">
          {multimeter.reading !== null ? (
            multimeter.mode === 'continuity' ? (
              multimeter.reading === 1 ? (
                <span className="text-safety-green">BİP ✓</span>
              ) : (
                <span className="text-safety-red">AÇIK ✗</span>
              )
            ) : (
              `${multimeter.reading.toFixed(multimeter.mode === 'resistance' ? 0 : 1)} ${multimeter.unit}`
            )
          ) : (
            <span className="text-muted-foreground">---</span>
          )}
        </div>
      </div>

      {/* Mode Selection */}
      <div className="flex gap-1 px-3 mt-2">
        {modes.map(m => (
          <button
            key={m.key}
            onClick={() => setMultimeterMode(m.key)}
            className={`flex-1 py-1.5 rounded text-[10px] font-mono font-bold transition-colors ${
              multimeter.mode === m.key
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-muted-foreground hover:text-foreground'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Probe Selection */}
      <div className="px-3 mt-2 space-y-2">
        {(['A', 'B'] as const).map(probe => (
          <div key={probe}>
            <div className="text-[9px] font-mono text-muted-foreground mb-1">
              PROB {probe} {probe === 'A' ? '(Kırmızı +)' : '(Siyah −)'}
            </div>
            <select
              value={(probe === 'A' ? multimeter.probeA : multimeter.probeB) || ''}
              onChange={(e) => setProbe(probe, e.target.value || null)}
              className="w-full bg-secondary border border-border rounded px-2 py-1 text-[10px] font-mono text-foreground"
            >
              <option value="">Terminal seçin...</option>
              {terminals.map(t => (
                <option key={t.id} value={t.id}>{t.label}</option>
              ))}
            </select>
          </div>
        ))}
      </div>

      {/* Measure Button */}
      <div className="px-3 py-2">
        <button
          onClick={measureReading}
          disabled={!multimeter.probeA || !multimeter.probeB}
          className="w-full py-2 rounded bg-primary text-primary-foreground text-xs font-mono font-bold hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          ÖLÇ
        </button>
      </div>

      {/* Safety Warning */}
      <div className="px-3 pb-2">
        <div className="p-2 rounded bg-safety-yellow/10 border border-safety-yellow/30 text-[8px] font-mono text-safety-yellow">
          ⚠ DİKKAT: Gerçek ölçümlerde güvenlik prosedürlerine uyun. Enerji altında direnç ölçümü yapmayın.
        </div>
      </div>
    </div>
  );
};

export default MultimeterPanel;
