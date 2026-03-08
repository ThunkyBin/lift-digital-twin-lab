import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Clock, Trash2 } from 'lucide-react';
import { type PanelFault } from './PanelFaultSimulator';
import { soundEngine } from '@/lib/soundEngine';
import { Zap, Clock, Trash2 } from 'lucide-react';
import { type PanelFault } from './PanelFaultSimulator';

// Panel item → multimeter measurement points
const panelTerminals: Record<string, { label: string; points: string[] }> = {
  q1: { label: 'Ana Şalter (Q1)', points: ['q1-in', 'q1-out'] },
  f1: { label: 'Sigorta F1 (L1)', points: ['f1-in', 'f1-out'] },
  f2: { label: 'Sigorta F2 (L2)', points: ['f2-in', 'f2-out'] },
  f3: { label: 'Sigorta F3 (L3)', points: ['f3-in', 'f3-out'] },
  f4: { label: 'Kumanda Sigortası F4', points: ['f4-in', 'f4-out'] },
  km1: { label: 'Ana Kontaktör (KM1)', points: ['km1-coil', 'km1-contact'] },
  km2: { label: 'Yukarı Kontaktör (KM2)', points: ['km2-coil', 'km2-contact'] },
  km3: { label: 'Aşağı Kontaktör (KM3)', points: ['km3-coil', 'km3-contact'] },
  km4: { label: 'Fren Kontaktörü (KM4)', points: ['km4-coil', 'km4-contact'] },
  ol1: { label: 'Termik Röle (OL1)', points: ['ol1-in', 'ol1-out'] },
  vfd: { label: 'VVVF Sürücü', points: ['vfd-input', 'vfd-output', 'vfd-dc-bus'] },
  plc1: { label: 'Kumanda Kartı', points: ['plc1-24v', 'plc1-gnd'] },
  tr1: { label: 'Trafo (TR1)', points: ['tr1-primer', 'tr1-sekonder'] },
  k1: { label: 'Emniyet Rölesi (K1)', points: ['k1-coil', 'k1-contact'] },
  kbk2: { label: 'Genişletme Kartı (KBK2)', points: ['kbk2-can-h', 'kbk2-can-l'] },
  kbk3: { label: 'Genişletme Kartı (KBK3)', points: ['kbk3-can-h', 'kbk3-can-l'] },
};

type MeterMode = 'ac-voltage' | 'dc-voltage' | 'resistance' | 'continuity';

interface NormalReading {
  mode: MeterMode;
  pointA: string;
  pointB: string;
  value: number;
  unit: string;
}

// Normal readings for all measurement combinations
const normalReadings: NormalReading[] = [
  { mode: 'ac-voltage', pointA: 'q1-in', pointB: 'q1-out', value: 0, unit: 'V AC' },
  { mode: 'continuity', pointA: 'q1-in', pointB: 'q1-out', value: 1, unit: '' },
  { mode: 'ac-voltage', pointA: 'f1-in', pointB: 'f1-out', value: 0, unit: 'V AC' },
  { mode: 'continuity', pointA: 'f1-in', pointB: 'f1-out', value: 1, unit: '' },
  { mode: 'continuity', pointA: 'f2-in', pointB: 'f2-out', value: 1, unit: '' },
  { mode: 'continuity', pointA: 'f3-in', pointB: 'f3-out', value: 1, unit: '' },
  { mode: 'continuity', pointA: 'f4-in', pointB: 'f4-out', value: 1, unit: '' },
  { mode: 'resistance', pointA: 'km1-coil', pointB: 'km1-contact', value: 85, unit: 'Ω' },
  { mode: 'resistance', pointA: 'km2-coil', pointB: 'km2-contact', value: 85, unit: 'Ω' },
  { mode: 'resistance', pointA: 'km3-coil', pointB: 'km3-contact', value: 85, unit: 'Ω' },
  { mode: 'resistance', pointA: 'km4-coil', pointB: 'km4-contact', value: 65, unit: 'Ω' },
  { mode: 'continuity', pointA: 'km1-coil', pointB: 'km1-contact', value: 1, unit: '' },
  { mode: 'continuity', pointA: 'ol1-in', pointB: 'ol1-out', value: 1, unit: '' },
  { mode: 'resistance', pointA: 'ol1-in', pointB: 'ol1-out', value: 0.3, unit: 'Ω' },
  { mode: 'ac-voltage', pointA: 'vfd-input', pointB: 'vfd-output', value: 380, unit: 'V AC' },
  { mode: 'dc-voltage', pointA: 'vfd-dc-bus', pointB: 'vfd-output', value: 540, unit: 'V DC' },
  { mode: 'dc-voltage', pointA: 'plc1-24v', pointB: 'plc1-gnd', value: 24.1, unit: 'V DC' },
  { mode: 'ac-voltage', pointA: 'tr1-primer', pointB: 'tr1-sekonder', value: 400, unit: 'V AC' },
  { mode: 'dc-voltage', pointA: 'tr1-sekonder', pointB: 'tr1-primer', value: 24, unit: 'V DC' },
  { mode: 'dc-voltage', pointA: 'k1-coil', pointB: 'k1-contact', value: 24, unit: 'V DC' },
  { mode: 'continuity', pointA: 'k1-coil', pointB: 'k1-contact', value: 1, unit: '' },
  { mode: 'dc-voltage', pointA: 'kbk2-can-h', pointB: 'kbk2-can-l', value: 2.5, unit: 'V DC' },
  { mode: 'dc-voltage', pointA: 'kbk3-can-h', pointB: 'kbk3-can-l', value: 2.5, unit: 'V DC' },
];

const faultOverrides: Record<string, Partial<NormalReading>[]> = {
  'pf-contactor-stuck': [
    { pointA: 'km1-coil', pointB: 'km1-contact', mode: 'resistance', value: 0.1 },
    { pointA: 'km1-coil', pointB: 'km1-contact', mode: 'continuity', value: 1 },
    { pointA: 'vfd-output', pointB: 'vfd-input', mode: 'ac-voltage', value: 385 },
  ],
  'pf-contactor-km2-stuck': [
    { pointA: 'km2-coil', pointB: 'km2-contact', mode: 'resistance', value: 0.1 },
    { pointA: 'km2-coil', pointB: 'km2-contact', mode: 'continuity', value: 1 },
  ],
  'pf-fuse-blown-l1': [
    { pointA: 'f1-in', pointB: 'f1-out', mode: 'continuity', value: 0 },
    { pointA: 'f1-in', pointB: 'f1-out', mode: 'resistance', value: 99999 },
    { pointA: 'f1-in', pointB: 'f1-out', mode: 'ac-voltage', value: 230 },
    { pointA: 'vfd-input', pointB: 'vfd-output', mode: 'ac-voltage', value: 0 },
  ],
  'pf-fuse-control': [
    { pointA: 'f4-in', pointB: 'f4-out', mode: 'continuity', value: 0 },
    { pointA: 'f4-in', pointB: 'f4-out', mode: 'resistance', value: 99999 },
    { pointA: 'plc1-24v', pointB: 'plc1-gnd', mode: 'dc-voltage', value: 0 },
  ],
  'pf-vfd-overheat': [
    { pointA: 'vfd-dc-bus', pointB: 'vfd-output', mode: 'dc-voltage', value: 540 },
    { pointA: 'vfd-input', pointB: 'vfd-output', mode: 'ac-voltage', value: 0 },
  ],
  'pf-vfd-short': [
    { pointA: 'vfd-input', pointB: 'vfd-output', mode: 'ac-voltage', value: 0 },
    { pointA: 'vfd-dc-bus', pointB: 'vfd-output', mode: 'dc-voltage', value: 0 },
    { pointA: 'ol1-in', pointB: 'ol1-out', mode: 'continuity', value: 0 },
  ],
  'pf-thermal-trip': [
    { pointA: 'ol1-in', pointB: 'ol1-out', mode: 'continuity', value: 0 },
    { pointA: 'ol1-in', pointB: 'ol1-out', mode: 'resistance', value: 99999 },
  ],
  'pf-brake-contactor': [
    { pointA: 'km4-coil', pointB: 'km4-contact', mode: 'resistance', value: 99999 },
    { pointA: 'km4-coil', pointB: 'km4-contact', mode: 'continuity', value: 0 },
  ],
  'pf-safety-relay': [
    { pointA: 'k1-coil', pointB: 'k1-contact', mode: 'dc-voltage', value: 0 },
    { pointA: 'k1-coil', pointB: 'k1-contact', mode: 'continuity', value: 0 },
  ],
  'pf-breaker-trip': [
    { pointA: 'q1-in', pointB: 'q1-out', mode: 'continuity', value: 0 },
    { pointA: 'q1-in', pointB: 'q1-out', mode: 'ac-voltage', value: 400 },
    { pointA: 'f1-in', pointB: 'f1-out', mode: 'ac-voltage', value: 0 },
    { pointA: 'plc1-24v', pointB: 'plc1-gnd', mode: 'dc-voltage', value: 0 },
    { pointA: 'vfd-input', pointB: 'vfd-output', mode: 'ac-voltage', value: 0 },
  ],
  'pf-transformer': [
    { pointA: 'tr1-sekonder', pointB: 'tr1-primer', mode: 'dc-voltage', value: 0 },
    { pointA: 'tr1-primer', pointB: 'tr1-sekonder', mode: 'resistance', value: 99999 },
    { pointA: 'plc1-24v', pointB: 'plc1-gnd', mode: 'dc-voltage', value: 0 },
    { pointA: 'k1-coil', pointB: 'k1-contact', mode: 'dc-voltage', value: 0 },
  ],
  'pf-comm-loss': [
    { pointA: 'kbk2-can-h', pointB: 'kbk2-can-l', mode: 'dc-voltage', value: 0 },
    { pointA: 'kbk3-can-h', pointB: 'kbk3-can-l', mode: 'dc-voltage', value: 0 },
  ],
};

function getMeasurement(
  mode: MeterMode,
  pointA: string,
  pointB: string,
  activeFaultId: string | null,
): { value: number; unit: string } {
  const units: Record<MeterMode, string> = {
    'ac-voltage': 'V AC', 'dc-voltage': 'V DC', 'resistance': 'Ω', 'continuity': '',
  };

  if (activeFaultId && faultOverrides[activeFaultId]) {
    const override = faultOverrides[activeFaultId].find(o =>
      o.mode === mode && (
        (o.pointA === pointA && o.pointB === pointB) ||
        (o.pointA === pointB && o.pointB === pointA)
      )
    );
    if (override) {
      const noise = mode === 'continuity' ? 0 : (Math.random() - 0.5) * (override.value || 1) * 0.01;
      return { value: (override.value || 0) + noise, unit: units[mode] };
    }
  }

  const normal = normalReadings.find(r =>
    r.mode === mode && (
      (r.pointA === pointA && r.pointB === pointB) ||
      (r.pointA === pointB && r.pointB === pointA)
    )
  );
  if (normal) {
    const noise = mode === 'continuity' ? 0 : (Math.random() - 0.5) * normal.value * 0.01;
    return { value: normal.value + noise, unit: units[mode] };
  }

  if (mode === 'continuity') return { value: Math.random() > 0.5 ? 1 : 0, unit: '' };
  if (mode === 'resistance') return { value: Math.random() * 10 + 0.5, unit: 'Ω' };
  return { value: Math.random() * 5, unit: units[mode] };
}

// Measurement history entry
interface HistoryEntry {
  id: number;
  mode: MeterMode;
  probeA: string;
  probeB: string;
  value: number;
  unit: string;
  timestamp: number;
  faultActive: boolean;
}

interface Props {
  activeFaultId: string | null;
  selectedItemId: string | null;
  onSelectItem: (id: string) => void;
}

const PanelMultimeter = ({ activeFaultId, selectedItemId, onSelectItem }: Props) => {
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<MeterMode>('ac-voltage');
  const [probeA, setProbeA] = useState<string | null>(null);
  const [probeB, setProbeB] = useState<string | null>(null);
  const [reading, setReading] = useState<{ value: number; unit: string } | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [historyCounter, setHistoryCounter] = useState(0);

  const modes: { key: MeterMode; label: string }[] = [
    { key: 'ac-voltage', label: 'V AC' },
    { key: 'dc-voltage', label: 'V DC' },
    { key: 'resistance', label: 'Ω' },
    { key: 'continuity', label: ')))' },
  ];

  const availableTerminals = useMemo(() => {
    const terminals: { id: string; label: string; itemId: string }[] = [];
    Object.entries(panelTerminals).forEach(([itemId, info]) => {
      info.points.forEach(point => {
        const suffix = point.split('-').slice(1).join('-');
        terminals.push({ id: point, label: `${info.label} → ${suffix}`, itemId });
      });
    });
    return terminals;
  }, []);

  const handleMeasure = () => {
    if (!probeA || !probeB) return;
    const result = getMeasurement(mode, probeA, probeB, activeFaultId);
    setReading(result);
    // Play measurement sound
    if (mode === 'continuity') {
      if (result.value === 1) soundEngine.multimeterBeep();
      else soundEngine.multimeterOpen();
    } else {
      soundEngine.measurementDone();
    }
    // Add to history
    const entry: HistoryEntry = {
      id: historyCounter,
      mode,
      probeA,
      probeB,
      value: result.value,
      unit: result.unit,
      timestamp: Date.now(),
      faultActive: !!activeFaultId,
    };
    setHistory(prev => [entry, ...prev].slice(0, 50));
    setHistoryCounter(prev => prev + 1);
  };

  const handleModeChange = (m: MeterMode) => {
    setMode(m);
    setReading(null);
    soundEngine.multimeterClick();
  };

  const getPointLabel = (pointId: string) => {
    const t = availableTerminals.find(t => t.id === pointId);
    return t?.label || pointId;
  };

  const getShortLabel = (pointId: string) => {
    const parts = pointId.split('-');
    return parts[0].toUpperCase() + ' ' + parts.slice(1).join('-');
  };

  const formatValue = (entry: HistoryEntry) => {
    if (entry.mode === 'continuity') return entry.value === 1 ? 'BİP ✓' : 'AÇIK ✗';
    if (entry.value >= 99999) return 'OL';
    return `${entry.value.toFixed(1)} ${entry.unit}`;
  };

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}:${d.getSeconds().toString().padStart(2, '0')}`;
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsActive(!isActive)}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono transition-colors ${
          isActive
            ? 'bg-primary text-primary-foreground shadow-lg'
            : 'bg-secondary text-muted-foreground hover:text-foreground'
        }`}
      >
        <Zap className="w-3.5 h-3.5" />
        MULTİMETRE
        {history.length > 0 && (
          <span className="ml-1 px-1 py-0.5 rounded bg-primary-foreground/20 text-[8px]">{history.length}</span>
        )}
      </button>

      <AnimatePresence>
        {isActive && (
          <motion.div
            initial={{ opacity: 0, y: -5, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -5, scale: 0.95 }}
            className="absolute right-0 top-full mt-2 z-50 w-[340px] rounded-lg border border-border bg-card shadow-xl overflow-hidden"
          >
            {/* Display */}
            <div className="p-3 bg-background/80 border-b border-border">
              <div className="text-xl font-mono font-bold text-primary text-center tabular-nums">
                {reading !== null ? (
                  mode === 'continuity' ? (
                    reading.value === 1 ? (
                      <span className="text-primary">BİP ✓ (SÜREKLI)</span>
                    ) : (
                      <span className="text-destructive">AÇIK ✗</span>
                    )
                  ) : reading.value >= 99999 ? (
                    <span className="text-destructive">OL (Aşırı Aralık)</span>
                  ) : (
                    `${reading.value.toFixed(mode === 'resistance' ? 1 : 1)} ${reading.unit}`
                  )
                ) : (
                  <span className="text-muted-foreground">---</span>
                )}
              </div>
              {activeFaultId && (
                <div className="text-[8px] font-mono text-destructive text-center mt-1 animate-pulse">
                  ⚠ ARIZA AKTİF — Ölçüm değerleri arıza etkisi altında
                </div>
              )}
            </div>

            {/* Mode */}
            <div className="flex gap-1 p-2">
              {modes.map(m => (
                <button
                  key={m.key}
                  onClick={() => handleModeChange(m.key)}
                  className={`flex-1 py-1.5 rounded text-[10px] font-mono font-bold transition-colors ${
                    mode === m.key
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Probe selection */}
            <div className="px-2 space-y-1.5">
              {(['A', 'B'] as const).map(probe => (
                <div key={probe}>
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className={`w-2 h-2 rounded-full ${probe === 'A' ? 'bg-destructive' : 'bg-foreground'}`} />
                    <span className="text-[9px] font-mono text-muted-foreground">
                      PROB {probe} {probe === 'A' ? '(Kırmızı +)' : '(Siyah −)'}
                    </span>
                  </div>
                  <select
                    value={(probe === 'A' ? probeA : probeB) || ''}
                    onChange={e => {
                      if (probe === 'A') setProbeA(e.target.value || null);
                      else setProbeB(e.target.value || null);
                      setReading(null);
                    }}
                    className="w-full bg-secondary border border-border rounded px-2 py-1 text-[10px] font-mono text-foreground"
                  >
                    <option value="">Terminal seçin...</option>
                    {Object.entries(panelTerminals).map(([itemId, info]) => (
                      <optgroup key={itemId} label={info.label}>
                        {info.points.map(point => {
                          const suffix = point.split('-').slice(1).join('-');
                          return (
                            <option key={point} value={point}>{suffix}</option>
                          );
                        })}
                      </optgroup>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            {/* Measure */}
            <div className="px-2 py-2">
              <button
                onClick={handleMeasure}
                disabled={!probeA || !probeB}
                className="w-full py-2 rounded bg-primary text-primary-foreground text-xs font-mono font-bold hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                ÖLÇ
              </button>
            </div>

            {/* History toggle */}
            <div className="px-2 pb-1">
              <button
                onClick={() => setShowHistory(!showHistory)}
                className={`w-full flex items-center justify-between px-2 py-1.5 rounded text-[10px] font-mono transition-colors ${
                  showHistory ? 'bg-accent/10 text-accent' : 'bg-secondary/50 text-muted-foreground hover:text-foreground'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3 h-3" />
                  ÖLÇÜM GEÇMİŞİ ({history.length})
                </div>
                {history.length > 0 && !showHistory && (
                  <span className="text-[8px] text-muted-foreground">son: {formatValue(history[0])}</span>
                )}
              </button>
            </div>

            {/* History panel */}
            <AnimatePresence>
              {showHistory && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="px-2 pb-2">
                    {history.length === 0 ? (
                      <div className="p-3 text-center text-[9px] font-mono text-muted-foreground">
                        Henüz ölçüm yapılmadı.
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[8px] font-mono text-muted-foreground">Kronolojik sıra (yeniden eskiye)</span>
                          <button
                            onClick={() => setHistory([])}
                            className="flex items-center gap-1 text-[8px] font-mono text-muted-foreground hover:text-destructive transition-colors"
                          >
                            <Trash2 className="w-2.5 h-2.5" />
                            Temizle
                          </button>
                        </div>
                        <div className="max-h-[200px] overflow-y-auto space-y-0.5 scrollbar-thin">
                          {history.map((entry) => (
                            <div
                              key={entry.id}
                              className={`flex items-center gap-1.5 px-1.5 py-1 rounded text-[9px] font-mono transition-colors hover:bg-secondary/50 ${
                                entry.faultActive ? 'border-l-2 border-destructive/50' : ''
                              }`}
                            >
                              <span className="text-[8px] text-muted-foreground/60 w-14 flex-shrink-0">
                                {formatTime(entry.timestamp)}
                              </span>
                              <span className="px-1 py-0.5 rounded bg-secondary text-[8px] text-muted-foreground flex-shrink-0">
                                {entry.mode === 'ac-voltage' ? 'VAC' : entry.mode === 'dc-voltage' ? 'VDC' : entry.mode === 'resistance' ? 'Ω' : ')))'}
                              </span>
                              <span className="text-muted-foreground truncate flex-1">
                                {getShortLabel(entry.probeA)} ↔ {getShortLabel(entry.probeB)}
                              </span>
                              <span className={`font-bold flex-shrink-0 ${
                                entry.mode === 'continuity'
                                  ? (entry.value === 1 ? 'text-primary' : 'text-destructive')
                                  : entry.value >= 99999 ? 'text-destructive' : 'text-foreground'
                              }`}>
                                {formatValue(entry)}
                              </span>
                              {entry.faultActive && (
                                <span className="text-[7px] text-destructive">⚠</span>
                              )}
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Hint */}
            <div className="px-2 pb-2">
              <div className="p-1.5 rounded bg-primary/5 border border-primary/10 text-[8px] font-mono text-primary">
                ⚠ DİKKAT: Enerji altında direnç/süreklilik ölçümü yapmayın. Önce gerilim ölçün.
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PanelMultimeter;
export { panelTerminals, getMeasurement, faultOverrides };
