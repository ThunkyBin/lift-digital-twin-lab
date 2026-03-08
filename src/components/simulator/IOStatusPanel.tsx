import { useElevatorStore, type IOSignal } from '@/store/elevatorStore';
import { useState } from 'react';

const IOStatusPanel = () => {
  const { ioSignals, selectComponent } = useElevatorStore();
  const [filter, setFilter] = useState<'all' | 'input' | 'output'>('all');
  const [showAnalog, setShowAnalog] = useState(true);

  const filtered = ioSignals.filter(s => {
    if (filter !== 'all' && s.type !== filter) return false;
    if (!showAnalog && s.category === 'analog') return false;
    return true;
  });

  const digitalInputs = filtered.filter(s => s.type === 'input' && s.category === 'digital');
  const digitalOutputs = filtered.filter(s => s.type === 'output' && s.category === 'digital');
  const analogInputs = filtered.filter(s => s.type === 'input' && s.category === 'analog');
  const analogOutputs = filtered.filter(s => s.type === 'output' && s.category === 'analog');

  const SignalRow = ({ sig }: { sig: IOSignal }) => (
    <div
      onClick={() => sig.componentId && selectComponent(sig.componentId)}
      className="flex items-center gap-2 px-2 py-1 rounded hover:bg-secondary/50 cursor-pointer transition-colors"
    >
      {sig.category === 'digital' ? (
        <div className={`w-2.5 h-2.5 rounded-sm flex-shrink-0 ${sig.value ? 'bg-safety-green shadow-[0_0_4px_hsl(var(--safety-green)/0.5)]' : 'bg-muted'}`} />
      ) : (
        <div className="w-2.5 h-2.5 rounded-sm flex-shrink-0 bg-accent/50" />
      )}
      <span className="text-[9px] font-mono text-muted-foreground flex-1 truncate">{sig.name}</span>
      <span className={`text-[10px] font-mono font-bold tabular-nums ${
        sig.category === 'digital'
          ? (sig.value ? 'text-safety-green' : 'text-muted-foreground')
          : 'text-foreground'
      }`}>
        {sig.category === 'digital'
          ? (sig.value ? '1' : '0')
          : `${typeof sig.value === 'number' ? sig.value.toFixed(1) : sig.value}${sig.unit || ''}`
        }
      </span>
    </div>
  );

  const Section = ({ title, signals, color }: { title: string; signals: IOSignal[]; color: string }) => {
    if (signals.length === 0) return null;
    return (
      <div className="mb-2">
        <div className="text-[8px] font-mono font-bold px-2 py-1" style={{ color }}>{title}</div>
        {signals.map(sig => <SignalRow key={sig.id} sig={sig} />)}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full">
      {/* Filter bar */}
      <div className="flex items-center gap-1 px-2 py-1.5 border-b border-border/50">
        {(['all', 'input', 'output'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-2 py-0.5 rounded text-[9px] font-mono transition-colors ${
              filter === f ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {f === 'all' ? 'Tümü' : f === 'input' ? 'Girişler' : 'Çıkışlar'}
          </button>
        ))}
        <div className="flex-1" />
        <button
          onClick={() => setShowAnalog(!showAnalog)}
          className={`px-2 py-0.5 rounded text-[9px] font-mono transition-colors ${
            showAnalog ? 'bg-accent/20 text-accent' : 'text-muted-foreground'
          }`}
        >
          Analog
        </button>
      </div>

      {/* Signal list */}
      <div className="flex-1 overflow-y-auto scrollbar-industrial p-1">
        <Section title="DİJİTAL GİRİŞLER (DI)" signals={digitalInputs} color="#48bb78" />
        <Section title="DİJİTAL ÇIKIŞLAR (DO)" signals={digitalOutputs} color="#4299e1" />
        {showAnalog && (
          <>
            <Section title="ANALOG GİRİŞLER (AI)" signals={analogInputs} color="#d69e2e" />
            <Section title="ANALOG ÇIKIŞLAR (AO)" signals={analogOutputs} color="#9f7aea" />
          </>
        )}
      </div>

      {/* Summary */}
      <div className="px-2 py-1.5 border-t border-border/50 flex items-center gap-2">
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-sm bg-safety-green" />
          <span className="text-[8px] font-mono text-muted-foreground">
            {ioSignals.filter(s => s.category === 'digital' && s.value).length} ON
          </span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-sm bg-muted" />
          <span className="text-[8px] font-mono text-muted-foreground">
            {ioSignals.filter(s => s.category === 'digital' && !s.value).length} OFF
          </span>
        </div>
      </div>
    </div>
  );
};

export default IOStatusPanel;
