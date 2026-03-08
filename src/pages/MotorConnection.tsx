import Header from '@/components/layout/Header';
import { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, CheckCircle2, XCircle, RotateCcw, ChevronRight, HelpCircle, Gauge, Thermometer, Cable, ArrowRight } from 'lucide-react';

// ═══════════════════════════════════════
// TYPES
// ═══════════════════════════════════════
type ExerciseId = 'color-code' | 'star-delta' | 'encoder' | 'multimeter';

interface Terminal {
  id: string;
  label: string;
  color: string;
  x: number;
  y: number;
  correctTarget?: string;
}

interface CableWire {
  id: string;
  label: string;
  color: string;
  description: string;
  connectedTo?: string | null;
}

// ═══════════════════════════════════════
// EXERCISES DATA
// ═══════════════════════════════════════
const exercises: Record<ExerciseId, {
  title: string;
  icon: string;
  description: string;
  theory: string[];
}> = {
  'color-code': {
    title: 'Kablo Renk Kodları',
    icon: '🎨',
    description: 'R-S-T faz renkleri, PE sarı-yeşil, nötr mavi — doğru terminale bağla',
    theory: [
      'L1 (R fazı) = KAHVERENGİ kablo',
      'L2 (S fazı) = SİYAH kablo',
      'L3 (T fazı) = GRİ kablo',
      'Nötr (N) = MAVİ kablo',
      'Toprak (PE) = SARI-YEŞİL kablo',
      'Asansör panolarında faz sırası çok önemlidir — yanlış sıra motor yönünü değiştirir!',
    ],
  },
  'star-delta': {
    title: 'Yıldız-Üçgen Bağlantı',
    icon: '⭐',
    description: 'Motor plaketini oku, köprüleri doğru bağla — Y veya Δ',
    theory: [
      'Yıldız (Y) bağlantı: Düşük gerilim uygulaması (400V) — U1-V1-W1 beslenir, U2-V2-W2 birleştirilir',
      'Üçgen (Δ) bağlantı: Yüksek gerilim uygulaması (230V) — Her sargı doğrudan faza bağlanır',
      'Motor plaketi: 230V/400V yazıyorsa → 400V şebekede Yıldız, 230V şebekede Üçgen',
      'Motor plaketi: 400V/690V yazıyorsa → 400V şebekede Üçgen, 690V şebekede Yıldız',
      'Köprü bağlantıları motor klemensin üzerindeki metal parçalarla yapılır',
      'Türkiye\'de şebeke 400V olduğu için 230/400V motorda Yıldız kullanılır',
    ],
  },
  'encoder': {
    title: 'Encoder & Termistör',
    icon: '📡',
    description: 'Motor sensör kablolarını doğru terminallere bağla',
    theory: [
      'Encoder motor milinin dönüş hızını ve pozisyonunu ölçer',
      'Incremental encoder: A, B, Z sinyalleri + 5V/0V besleme',
      'A ve B sinyalleri 90° faz farkıyla çalışır → yön belirleme',
      'Z sinyali = referans puls (devir başına 1 kez)',
      'Termistör (PTC): Motor sıcaklığını ölçen sensör — R1-R2 terminalleri',
      'PTC direnci 120°C\'de aniden artar → termistör rölesi tetiklenir → motor durur',
    ],
  },
  'multimeter': {
    title: 'Multimetre ile Ölçüm',
    icon: '🔬',
    description: 'Bağlantıdan sonra doğru ölçüm yap — gerilim, direnç, süreklilik',
    theory: [
      'Motor sargı direnci: U1-U2, V1-V2, W1-W2 arası eşit olmalı (tipik 2-15Ω)',
      'Faz-faz gerilimi: L1-L2, L2-L3, L1-L3 → ~400V AC olmalı',
      'Faz-nötr gerilimi: L1-N, L2-N, L3-N → ~230V AC olmalı',
      'PE sürekliliği: Motor gövdesi ile PE arasında <1Ω olmalı',
      'Encoder besleme: +5V/0V arası → 5V DC olmalı',
      'PTC sargı direnci: Soğukken ~100-200Ω, sıcakken >3kΩ',
    ],
  },
};

// ═══════════════════════════════════════
// COLOR CODE EXERCISE
// ═══════════════════════════════════════
const colorCodeWires: CableWire[] = [
  { id: 'l1', label: 'L1 (R)', color: 'hsl(25 70% 40%)', description: 'Kahverengi — 1. faz' },
  { id: 'l2', label: 'L2 (S)', color: 'hsl(0 0% 15%)', description: 'Siyah — 2. faz' },
  { id: 'l3', label: 'L3 (T)', color: 'hsl(0 0% 55%)', description: 'Gri — 3. faz' },
  { id: 'n', label: 'N', color: 'hsl(210 80% 50%)', description: 'Mavi — Nötr' },
  { id: 'pe', label: 'PE', color: 'hsl(80 70% 40%)', description: 'Sarı-Yeşil — Toprak' },
];

const colorCodeTerminals: Terminal[] = [
  { id: 't-l1', label: 'L1', color: 'hsl(25 70% 40%)', x: 60, y: 60, correctTarget: 'l1' },
  { id: 't-l2', label: 'L2', color: 'hsl(0 0% 15%)', x: 140, y: 60, correctTarget: 'l2' },
  { id: 't-l3', label: 'L3', color: 'hsl(0 0% 55%)', x: 220, y: 60, correctTarget: 'l3' },
  { id: 't-n', label: 'N', color: 'hsl(210 80% 50%)', x: 300, y: 60, correctTarget: 'n' },
  { id: 't-pe', label: 'PE', color: 'hsl(80 70% 40%)', x: 380, y: 60, correctTarget: 'pe' },
];

// ═══════════════════════════════════════
// STAR-DELTA EXERCISE
// ═══════════════════════════════════════
const starDeltaTerminals: Terminal[] = [
  { id: 'u1', label: 'U1', color: 'hsl(0 70% 50%)', x: 60, y: 50 },
  { id: 'v1', label: 'V1', color: 'hsl(48 80% 50%)', x: 160, y: 50 },
  { id: 'w1', label: 'W1', color: 'hsl(220 70% 55%)', x: 260, y: 50 },
  { id: 'u2', label: 'U2', color: 'hsl(0 70% 50%)', x: 60, y: 130 },
  { id: 'v2', label: 'V2', color: 'hsl(48 80% 50%)', x: 160, y: 130 },
  { id: 'w2', label: 'W2', color: 'hsl(220 70% 55%)', x: 260, y: 130 },
];

// ═══════════════════════════════════════
// ENCODER EXERCISE
// ═══════════════════════════════════════
const encoderWires: CableWire[] = [
  { id: 'enc-a', label: 'A', color: 'hsl(0 70% 50%)', description: 'A sinyali — kanal 1' },
  { id: 'enc-b', label: 'B', color: 'hsl(220 70% 55%)', description: 'B sinyali — kanal 2 (90° faz fark)' },
  { id: 'enc-z', label: 'Z', color: 'hsl(48 80% 50%)', description: 'Z sinyali — referans puls' },
  { id: 'enc-5v', label: '+5V', color: 'hsl(0 70% 50%)', description: 'Encoder besleme (+)' },
  { id: 'enc-gnd', label: '0V', color: 'hsl(0 0% 15%)', description: 'Encoder besleme (-)' },
  { id: 'ptc-r1', label: 'R1', color: 'hsl(25 70% 40%)', description: 'Termistör uç 1' },
  { id: 'ptc-r2', label: 'R2', color: 'hsl(25 70% 40%)', description: 'Termistör uç 2' },
];

const encoderTerminals: Terminal[] = [
  { id: 'et-a', label: 'A', color: 'hsl(0 70% 50%)', x: 40, y: 50, correctTarget: 'enc-a' },
  { id: 'et-b', label: 'B', color: 'hsl(220 70% 55%)', x: 100, y: 50, correctTarget: 'enc-b' },
  { id: 'et-z', label: 'Z', color: 'hsl(48 80% 50%)', x: 160, y: 50, correctTarget: 'enc-z' },
  { id: 'et-5v', label: '+5V', color: 'hsl(0 70% 50%)', x: 220, y: 50, correctTarget: 'enc-5v' },
  { id: 'et-gnd', label: '0V', color: 'hsl(0 0% 15%)', x: 280, y: 50, correctTarget: 'enc-gnd' },
  { id: 'et-r1', label: 'T1', color: 'hsl(25 70% 40%)', x: 360, y: 50, correctTarget: 'ptc-r1' },
  { id: 'et-r2', label: 'T2', color: 'hsl(25 70% 40%)', x: 420, y: 50, correctTarget: 'ptc-r2' },
];

// ═══════════════════════════════════════
// MULTIMETER DATA
// ═══════════════════════════════════════
interface MultimeterTest {
  id: string;
  label: string;
  probeA: string;
  probeB: string;
  mode: 'voltage-ac' | 'voltage-dc' | 'resistance' | 'continuity';
  expectedValue: string;
  unit: string;
  normalRange: string;
  isCorrect: boolean;
}

const multimeterTests: MultimeterTest[] = [
  { id: 'mt1', label: 'Faz-Faz Gerilimi', probeA: 'L1', probeB: 'L2', mode: 'voltage-ac', expectedValue: '400', unit: 'V AC', normalRange: '380-420V', isCorrect: true },
  { id: 'mt2', label: 'Faz-Nötr Gerilimi', probeA: 'L1', probeB: 'N', mode: 'voltage-ac', expectedValue: '230', unit: 'V AC', normalRange: '220-240V', isCorrect: true },
  { id: 'mt3', label: 'Motor Sargı U1-U2', probeA: 'U1', probeB: 'U2', mode: 'resistance', expectedValue: '5.2', unit: 'Ω', normalRange: '2-15Ω', isCorrect: true },
  { id: 'mt4', label: 'Motor Sargı V1-V2', probeA: 'V1', probeB: 'V2', mode: 'resistance', expectedValue: '5.3', unit: 'Ω', normalRange: '2-15Ω', isCorrect: true },
  { id: 'mt5', label: 'PE Sürekliliği', probeA: 'Gövde', probeB: 'PE', mode: 'continuity', expectedValue: '0.3', unit: 'Ω', normalRange: '<1Ω', isCorrect: true },
  { id: 'mt6', label: 'Encoder Besleme', probeA: '+5V', probeB: '0V', mode: 'voltage-dc', expectedValue: '5.0', unit: 'V DC', normalRange: '4.8-5.2V', isCorrect: true },
  { id: 'mt7', label: 'PTC Direnci (Soğuk)', probeA: 'R1', probeB: 'R2', mode: 'resistance', expectedValue: '150', unit: 'Ω', normalRange: '100-200Ω', isCorrect: true },
];

// ═══════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════
const MotorConnection = () => {
  const [activeExercise, setActiveExercise] = useState<ExerciseId>('color-code');
  const [showTheory, setShowTheory] = useState(true);

  const exerciseList = Object.entries(exercises) as [ExerciseId, typeof exercises[ExerciseId]][];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="pt-14 px-6 py-8 max-w-6xl mx-auto">
        {/* Title */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
            <Cable className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Motor Bağlantı Eğitimi</h1>
            <p className="text-sm text-muted-foreground">Kablo renkleri, yıldız-üçgen, encoder ve multimetre ölçümünü öğren</p>
          </div>
        </div>

        {/* Exercise tabs */}
        <div className="flex items-center gap-2 flex-wrap mb-6">
          {exerciseList.map(([id, ex]) => (
            <button
              key={id}
              onClick={() => { setActiveExercise(id); setShowTheory(true); }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-mono transition-colors ${
                activeExercise === id
                  ? 'bg-primary text-primary-foreground font-bold'
                  : 'bg-secondary text-muted-foreground hover:text-foreground'
              }`}
            >
              <span>{ex.icon}</span>
              <span>{ex.title}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Theory panel */}
          <div className="lg:col-span-1">
            <div className="industrial-panel p-4 sticky top-20">
              <div className="flex items-center gap-2 mb-3">
                <HelpCircle className="w-4 h-4 text-primary" />
                <h2 className="text-xs font-bold text-foreground font-mono">TEORİ</h2>
              </div>
              <ul className="space-y-2">
                {exercises[activeExercise].theory.map((t, i) => (
                  <li key={i} className="text-[11px] text-muted-foreground flex items-start gap-2">
                    <span className="text-primary mt-0.5 font-bold text-xs">{i + 1}.</span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Exercise area */}
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeExercise}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                {activeExercise === 'color-code' && <ColorCodeExercise />}
                {activeExercise === 'star-delta' && <StarDeltaExercise />}
                {activeExercise === 'encoder' && <EncoderExercise />}
                {activeExercise === 'multimeter' && <MultimeterExercise />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════
// COLOR CODE EXERCISE
// ═══════════════════════════════════════
const ColorCodeExercise = () => {
  const [connections, setConnections] = useState<Record<string, string>>({});
  const [selectedWire, setSelectedWire] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);

  const handleTerminalClick = (terminalId: string) => {
    if (!selectedWire) return;
    setConnections(prev => ({ ...prev, [terminalId]: selectedWire }));
    setSelectedWire(null);
  };

  const allConnected = colorCodeTerminals.every(t => connections[t.id]);

  const checkCorrect = () => {
    return colorCodeTerminals.every(t => connections[t.id] === t.correctTarget);
  };

  const handleCheck = () => setShowResult(true);
  const handleReset = () => { setConnections({}); setSelectedWire(null); setShowResult(false); };

  const connectedWireIds = new Set(Object.values(connections));

  return (
    <div className="industrial-panel p-6">
      <h2 className="text-sm font-bold text-foreground font-mono mb-1">🎨 KABLO RENK KODLARI</h2>
      <p className="text-[10px] text-muted-foreground mb-4">Kabloyu seç, sonra doğru terminale tıkla</p>

      {/* Wires to pick */}
      <div className="flex flex-wrap gap-2 mb-6">
        {colorCodeWires.map(wire => (
          <button
            key={wire.id}
            onClick={() => !connectedWireIds.has(wire.id) && setSelectedWire(wire.id)}
            disabled={connectedWireIds.has(wire.id)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all ${
              selectedWire === wire.id
                ? 'border-primary bg-primary/10 ring-2 ring-primary'
                : connectedWireIds.has(wire.id)
                ? 'opacity-40 border-border'
                : 'border-border hover:border-primary/30'
            }`}
          >
            <div className="w-5 h-3 rounded" style={{ backgroundColor: wire.color }} />
            <span className="text-xs font-mono font-bold">{wire.label}</span>
          </button>
        ))}
      </div>

      {/* Terminal block */}
      <div className="bg-muted/30 rounded-lg border-2 border-dashed border-border p-6">
        <div className="text-[10px] font-mono text-muted-foreground mb-4 text-center">MOTOR KLEMENS BLOĞU</div>
        <div className="relative h-[120px]">
          {colorCodeTerminals.map(terminal => {
            const connectedWire = connections[terminal.id] ? colorCodeWires.find(w => w.id === connections[terminal.id]) : null;
            const isCorrect = showResult && connectedWire?.id === terminal.correctTarget;
            const isWrong = showResult && connectedWire && connectedWire.id !== terminal.correctTarget;

            return (
              <div
                key={terminal.id}
                onClick={() => handleTerminalClick(terminal.id)}
                className={`absolute w-14 h-16 rounded-lg border-2 flex flex-col items-center justify-center cursor-pointer transition-all ${
                  connectedWire
                    ? isWrong ? 'border-destructive bg-destructive/10' : isCorrect ? 'border-primary bg-primary/10' : 'border-border bg-card'
                    : selectedWire ? 'border-primary border-dashed bg-primary/5 animate-pulse' : 'border-border bg-muted/20'
                }`}
                style={{ left: terminal.x, top: terminal.y }}
              >
                <span className="text-[10px] font-mono font-bold text-foreground">{terminal.label}</span>
                {connectedWire && (
                  <div className="w-4 h-2.5 rounded mt-1" style={{ backgroundColor: connectedWire.color }} />
                )}
                {showResult && (
                  <span className="absolute -top-2 -right-2">
                    {isCorrect ? <CheckCircle2 className="w-4 h-4 text-primary" /> : isWrong ? <XCircle className="w-4 h-4 text-destructive" /> : null}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between mt-4">
        <button onClick={handleReset} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
          <RotateCcw className="w-3 h-3" /> Sıfırla
        </button>
        {allConnected && !showResult && (
          <button onClick={handleCheck} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold">
            Kontrol Et ✅
          </button>
        )}
        {showResult && (
          <span className={`text-xs font-bold ${checkCorrect() ? 'text-primary' : 'text-destructive'}`}>
            {checkCorrect() ? '✅ Tebrikler! Tüm kablolar doğru!' : '❌ Bazı kablolar yanlış — tekrar dene!'}
          </span>
        )}
      </div>
    </div>
  );
};

// ═══════════════════════════════════════
// STAR-DELTA EXERCISE
// ═══════════════════════════════════════
const StarDeltaExercise = () => {
  const [mode, setMode] = useState<'star' | 'delta'>('star');
  const [bridges, setBridges] = useState<string[]>([]);
  const [showResult, setShowResult] = useState(false);

  // Star: bridge U2-V2-W2 together (short all bottom terminals)
  // Delta: bridge U1-W2, V1-U2, W1-V2
  const starBridges = ['u2-v2', 'v2-w2'];
  const deltaBridges = ['u1-w2', 'v1-u2', 'w1-v2'];
  const correctBridges = mode === 'star' ? starBridges : deltaBridges;

  const possibleBridges = [
    { id: 'u2-v2', from: 'U2', to: 'V2', x1: 80, y1: 140, x2: 180, y2: 140 },
    { id: 'v2-w2', from: 'V2', to: 'W2', x1: 180, y1: 140, x2: 280, y2: 140 },
    { id: 'u1-w2', from: 'U1', to: 'W2', x1: 80, y1: 60, x2: 280, y2: 140 },
    { id: 'v1-u2', from: 'V1', to: 'U2', x1: 180, y1: 60, x2: 80, y2: 140 },
    { id: 'w1-v2', from: 'W1', to: 'V2', x1: 280, y1: 60, x2: 180, y2: 140 },
  ];

  const toggleBridge = (bridgeId: string) => {
    if (showResult) return;
    setBridges(prev => prev.includes(bridgeId) ? prev.filter(b => b !== bridgeId) : [...prev, bridgeId]);
  };

  const checkCorrect = () => {
    if (bridges.length !== correctBridges.length) return false;
    return correctBridges.every(b => bridges.includes(b));
  };

  const handleCheck = () => setShowResult(true);
  const handleReset = () => { setBridges([]); setShowResult(false); };

  return (
    <div className="industrial-panel p-6">
      <h2 className="text-sm font-bold text-foreground font-mono mb-1">⭐ YILDIZ-ÜÇGEN BAĞLANTI</h2>
      <p className="text-[10px] text-muted-foreground mb-4">Motor plaketi: 230V/400V — Şebeke: 400V</p>

      {/* Mode selector */}
      <div className="flex items-center gap-2 mb-6">
        <span className="text-xs text-muted-foreground">Bağlantı tipi:</span>
        <button
          onClick={() => { setMode('star'); handleReset(); }}
          className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-colors ${
            mode === 'star' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'
          }`}
        >
          ⭐ Yıldız (Y)
        </button>
        <button
          onClick={() => { setMode('delta'); handleReset(); }}
          className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-colors ${
            mode === 'delta' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'
          }`}
        >
          △ Üçgen (Δ)
        </button>
      </div>

      {/* Motor terminal diagram */}
      <div className="bg-muted/30 rounded-lg border-2 border-dashed border-border p-6">
        <div className="text-[10px] font-mono text-muted-foreground mb-2 text-center">MOTOR KLEMENS KUTUSU</div>
        <div className="text-[9px] font-mono text-center text-muted-foreground/60 mb-4">
          {mode === 'star' ? 'Alt terminalleri (U2-V2-W2) birleştir' : 'Çapraz köprü bağla: U1↔W2, V1↔U2, W1↔V2'}
        </div>

        <div className="relative h-[200px] max-w-[360px] mx-auto">
          {/* Terminals */}
          {starDeltaTerminals.map(t => (
            <div
              key={t.id}
              className="absolute w-12 h-12 rounded-lg border-2 border-border bg-card flex items-center justify-center"
              style={{ left: t.x, top: t.y }}
            >
              <span className="text-xs font-mono font-bold" style={{ color: t.color }}>{t.label}</span>
            </div>
          ))}

          {/* Clickable bridges */}
          <svg className="absolute inset-0 w-full h-full">
            {possibleBridges.map(bridge => {
              const isActive = bridges.includes(bridge.id);
              const isCorrectBridge = showResult && correctBridges.includes(bridge.id);
              const isWrongBridge = showResult && isActive && !correctBridges.includes(bridge.id);

              return (
                <g key={bridge.id} onClick={() => toggleBridge(bridge.id)} className="cursor-pointer">
                  <line
                    x1={bridge.x1} y1={bridge.y1} x2={bridge.x2} y2={bridge.y2}
                    stroke={isWrongBridge ? 'hsl(0 70% 50%)' : isActive ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground) / 0.2)'}
                    strokeWidth={isActive ? 4 : 2}
                    strokeDasharray={isActive ? undefined : '4 4'}
                    strokeLinecap="round"
                  />
                  {/* Label */}
                  <text
                    x={(bridge.x1 + bridge.x2) / 2}
                    y={(bridge.y1 + bridge.y2) / 2 - 8}
                    textAnchor="middle"
                    fill={isActive ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground) / 0.4)'}
                    fontSize="8"
                    fontFamily="monospace"
                  >
                    {bridge.from}↔{bridge.to}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between mt-4">
        <button onClick={handleReset} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
          <RotateCcw className="w-3 h-3" /> Sıfırla
        </button>
        {!showResult && bridges.length > 0 && (
          <button onClick={handleCheck} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold">
            Kontrol Et ✅
          </button>
        )}
        {showResult && (
          <span className={`text-xs font-bold ${checkCorrect() ? 'text-primary' : 'text-destructive'}`}>
            {checkCorrect() ? `✅ Doğru! ${mode === 'star' ? 'Yıldız' : 'Üçgen'} bağlantısı tamam!` : '❌ Köprüler yanlış — tekrar dene!'}
          </span>
        )}
      </div>
    </div>
  );
};

// ═══════════════════════════════════════
// ENCODER EXERCISE
// ═══════════════════════════════════════
const EncoderExercise = () => {
  const [connections, setConnections] = useState<Record<string, string>>({});
  const [selectedWire, setSelectedWire] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);

  const handleTerminalClick = (terminalId: string) => {
    if (!selectedWire) return;
    setConnections(prev => ({ ...prev, [terminalId]: selectedWire }));
    setSelectedWire(null);
  };

  const allConnected = encoderTerminals.every(t => connections[t.id]);
  const checkCorrect = () => encoderTerminals.every(t => connections[t.id] === t.correctTarget);
  const handleCheck = () => setShowResult(true);
  const handleReset = () => { setConnections({}); setSelectedWire(null); setShowResult(false); };
  const connectedWireIds = new Set(Object.values(connections));

  return (
    <div className="industrial-panel p-6">
      <h2 className="text-sm font-bold text-foreground font-mono mb-1">📡 ENCODER & TERMİSTÖR BAĞLANTISI</h2>
      <p className="text-[10px] text-muted-foreground mb-4">Motor sensör kablolarını sürücü/termistör rölesi terminallerine bağla</p>

      {/* Wires */}
      <div className="flex flex-wrap gap-2 mb-4">
        {encoderWires.map(wire => (
          <button
            key={wire.id}
            onClick={() => !connectedWireIds.has(wire.id) && setSelectedWire(wire.id)}
            disabled={connectedWireIds.has(wire.id)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all ${
              selectedWire === wire.id
                ? 'border-primary bg-primary/10 ring-2 ring-primary'
                : connectedWireIds.has(wire.id)
                ? 'opacity-40 border-border'
                : 'border-border hover:border-primary/30'
            }`}
          >
            <div className="w-4 h-2.5 rounded" style={{ backgroundColor: wire.color }} />
            <span className="text-[10px] font-mono font-bold">{wire.label}</span>
          </button>
        ))}
      </div>

      {/* Terminal block */}
      <div className="bg-muted/30 rounded-lg border-2 border-dashed border-border p-6">
        <div className="flex items-center gap-6 mb-2">
          <span className="text-[10px] font-mono text-muted-foreground">ENCODER KARTI</span>
          <span className="text-[10px] font-mono text-muted-foreground ml-auto">TERMİSTÖR RÖLESİ</span>
        </div>
        <div className="relative h-[100px]">
          {encoderTerminals.map(terminal => {
            const connectedWire = connections[terminal.id] ? encoderWires.find(w => w.id === connections[terminal.id]) : null;
            const isCorrect = showResult && connectedWire?.id === terminal.correctTarget;
            const isWrong = showResult && connectedWire && connectedWire.id !== terminal.correctTarget;

            return (
              <div
                key={terminal.id}
                onClick={() => handleTerminalClick(terminal.id)}
                className={`absolute w-12 h-14 rounded-lg border-2 flex flex-col items-center justify-center cursor-pointer transition-all ${
                  connectedWire
                    ? isWrong ? 'border-destructive bg-destructive/10' : isCorrect ? 'border-primary bg-primary/10' : 'border-border bg-card'
                    : selectedWire ? 'border-primary border-dashed bg-primary/5 animate-pulse' : 'border-border bg-muted/20'
                }`}
                style={{ left: terminal.x, top: terminal.y }}
              >
                <span className="text-[9px] font-mono font-bold text-foreground">{terminal.label}</span>
                {connectedWire && (
                  <div className="w-3 h-2 rounded mt-0.5" style={{ backgroundColor: connectedWire.color }} />
                )}
                {showResult && (isCorrect || isWrong) && (
                  <span className="absolute -top-2 -right-2">
                    {isCorrect ? <CheckCircle2 className="w-3 h-3 text-primary" /> : <XCircle className="w-3 h-3 text-destructive" />}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between mt-4">
        <button onClick={handleReset} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
          <RotateCcw className="w-3 h-3" /> Sıfırla
        </button>
        {allConnected && !showResult && (
          <button onClick={handleCheck} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold">
            Kontrol Et ✅
          </button>
        )}
        {showResult && (
          <span className={`text-xs font-bold ${checkCorrect() ? 'text-primary' : 'text-destructive'}`}>
            {checkCorrect() ? '✅ Tebrikler! Tüm sensör kabloları doğru!' : '❌ Bazı bağlantılar yanlış — tekrar dene!'}
          </span>
        )}
      </div>
    </div>
  );
};

// ═══════════════════════════════════════
// MULTIMETER EXERCISE
// ═══════════════════════════════════════
const MultimeterExercise = () => {
  const [activeTest, setActiveTest] = useState<MultimeterTest | null>(null);
  const [measuring, setMeasuring] = useState(false);
  const [measuredValue, setMeasuredValue] = useState<string | null>(null);
  const [completedTests, setCompletedTests] = useState<Set<string>>(new Set());

  const handleMeasure = (test: MultimeterTest) => {
    setActiveTest(test);
    setMeasuring(true);
    setMeasuredValue(null);

    setTimeout(() => {
      // Add slight random variation
      const base = parseFloat(test.expectedValue);
      const variation = (Math.random() - 0.5) * base * 0.04;
      setMeasuredValue((base + variation).toFixed(1));
      setMeasuring(false);
      setCompletedTests(prev => new Set([...prev, test.id]));
    }, 1500);
  };

  const modeLabels: Record<string, string> = {
    'voltage-ac': 'V~ AC',
    'voltage-dc': 'V⎓ DC',
    'resistance': 'Ω',
    'continuity': '🔊 Süreklilik',
  };

  return (
    <div className="industrial-panel p-6">
      <h2 className="text-sm font-bold text-foreground font-mono mb-1">🔬 MULTİMETRE İLE ÖLÇÜM</h2>
      <p className="text-[10px] text-muted-foreground mb-4">Her ölçüm noktasını test et — değerlerin normal aralıkta olduğunu doğrula</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Test list */}
        <div className="space-y-2">
          {multimeterTests.map(test => (
            <button
              key={test.id}
              onClick={() => handleMeasure(test)}
              className={`w-full text-left p-3 rounded-lg border transition-all ${
                activeTest?.id === test.id
                  ? 'border-primary bg-primary/5'
                  : completedTests.has(test.id)
                  ? 'border-primary/20 bg-primary/5'
                  : 'border-border hover:border-primary/30'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-foreground">{test.label}</span>
                {completedTests.has(test.id) && <CheckCircle2 className="w-3 h-3 text-primary" />}
              </div>
              <div className="flex items-center gap-2 text-[10px] font-mono text-muted-foreground">
                <span className="px-1.5 py-0.5 rounded bg-secondary">{test.probeA}</span>
                <span>↔</span>
                <span className="px-1.5 py-0.5 rounded bg-secondary">{test.probeB}</span>
                <span className="ml-auto">{modeLabels[test.mode]}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Multimeter display */}
        <div className="bg-muted/50 rounded-xl border border-border p-6 flex flex-col items-center justify-center min-h-[300px]">
          <div className="w-full max-w-[200px]">
            {/* Meter body */}
            <div className="bg-card border-2 border-border rounded-xl p-4">
              <div className="text-[8px] font-mono text-center text-muted-foreground mb-2">DIGITAL MULTIMETER</div>
              
              {/* LCD display */}
              <div className="bg-muted rounded-lg p-4 mb-4 border border-border">
                {measuring ? (
                  <div className="flex items-center justify-center gap-2">
                    <motion.div
                      className="w-3 h-3 rounded-full border-2 border-primary border-t-transparent"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 0.6, repeat: Infinity, ease: 'linear' }}
                    />
                    <span className="text-xs text-muted-foreground">Ölçülüyor...</span>
                  </div>
                ) : measuredValue && activeTest ? (
                  <div className="text-center">
                    <div className="text-2xl font-mono font-bold text-foreground">{measuredValue}</div>
                    <div className="text-[10px] font-mono text-muted-foreground">{activeTest.unit}</div>
                  </div>
                ) : (
                  <div className="text-center text-xs text-muted-foreground/50">
                    Ölçüm seçin
                  </div>
                )}
              </div>

              {/* Mode indicator */}
              {activeTest && (
                <div className="text-center space-y-1">
                  <div className="text-[9px] font-mono text-muted-foreground">
                    Mod: {modeLabels[activeTest.mode]}
                  </div>
                  <div className="text-[9px] font-mono text-primary">
                    Normal: {activeTest.normalRange}
                  </div>
                  {measuredValue && !measuring && (
                    <div className="text-[10px] font-bold text-primary mt-2">
                      ✅ Değer normal aralıkta
                    </div>
                  )}
                </div>
              )}

              {/* Probe indicators */}
              <div className="flex items-center justify-center gap-4 mt-4">
                <div className="flex flex-col items-center">
                  <div className="w-3 h-3 rounded-full bg-destructive" />
                  <span className="text-[7px] font-mono text-muted-foreground mt-1">
                    {activeTest?.probeA || 'V/Ω'}
                  </span>
                </div>
                <div className="flex flex-col items-center">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'hsl(0 0% 15%)' }} />
                  <span className="text-[7px] font-mono text-muted-foreground mt-1">
                    {activeTest?.probeB || 'COM'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Progress */}
          <div className="mt-4 text-center">
            <span className="text-[10px] font-mono text-muted-foreground">
              {completedTests.size}/{multimeterTests.length} ölçüm tamamlandı
            </span>
            {completedTests.size === multimeterTests.length && (
              <div className="mt-2 text-xs font-bold text-primary">
                🏆 Tüm ölçümler başarılı!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MotorConnection;
