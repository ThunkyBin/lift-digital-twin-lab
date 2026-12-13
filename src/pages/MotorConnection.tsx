import Header from '@/components/layout/Header';
import ModuleCompleteButton from '@/components/progress/ModuleCompleteButton';
import { useState, useMemo, useCallback, DragEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, CheckCircle2, XCircle, RotateCcw, ChevronRight, HelpCircle, Gauge, Thermometer, Cable, ArrowRight } from 'lucide-react';
import { soundEngine } from '@/lib/soundEngine';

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
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <Cable className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Motor Bağlantı Eğitimi</h1>
              <p className="text-sm text-muted-foreground">Kablo renkleri, yıldız-üçgen, encoder ve multimetre ölçümünü öğren</p>
            </div>
          </div>
          <ModuleCompleteButton moduleId="motor" />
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
  const [dragOverTerminal, setDragOverTerminal] = useState<string | null>(null);

  const handleTerminalClick = (terminalId: string) => {
    if (!selectedWire) return;
    setConnections(prev => ({ ...prev, [terminalId]: selectedWire }));
    setSelectedWire(null);
  };

  const removeConnection = (terminalId: string) => {
    setShowResult(false);
    setConnections(prev => {
      const next = { ...prev };
      delete next[terminalId];
      return next;
    });
  };

  // Drag-and-drop handlers
  const handleDragStart = (e: DragEvent<HTMLButtonElement>, wireId: string) => {
    e.dataTransfer.setData('wireId', wireId);
    e.dataTransfer.effectAllowed = 'move';
    setSelectedWire(wireId);
  };
  const handleDragOver = (e: DragEvent<HTMLDivElement>, terminalId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverTerminal(terminalId);
  };
  const handleDragLeave = () => setDragOverTerminal(null);
  const handleDrop = (e: DragEvent<HTMLDivElement>, terminalId: string) => {
    e.preventDefault();
    setDragOverTerminal(null);
    const wireId = e.dataTransfer.getData('wireId');
    if (colorCodeWires.some(wire => wire.id === wireId)) {
      setConnections(prev => (
        Object.values(prev).includes(wireId) ? prev : { ...prev, [terminalId]: wireId }
      ));
      setSelectedWire(null);
    }
  };

  const allConnected = colorCodeTerminals.every(t => connections[t.id]);

  const checkCorrect = () => {
    return colorCodeTerminals.every(t => connections[t.id] === t.correctTarget);
  };

  const handleCheck = () => {
    setShowResult(true);
    if (checkCorrect()) {
      soundEngine.diagnosticComplete();
    } else {
      soundEngine.multimeterClick();
    }
  };
  const handleReset = () => { setConnections({}); setSelectedWire(null); setShowResult(false); setDragOverTerminal(null); };

  const connectedWireIds = new Set(Object.values(connections));
  const connectedCount = Object.keys(connections).length;
  const totalCount = colorCodeTerminals.length;

  return (
    <div className="industrial-panel p-6">
      <h2 className="text-sm font-bold text-foreground font-mono mb-1">🎨 KABLO RENK KODLARI</h2>

      {/* Step indicator */}
      <div className="rounded-xl border border-primary/15 bg-primary/5 p-3 mb-4">
        <div className="flex items-center gap-3 mb-2">
          <div className="flex items-center gap-1.5">
            <span className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[9px] font-bold ${!selectedWire && connectedCount < totalCount ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'}`}>1</span>
            <span className="text-[11px] text-muted-foreground">Kablo sec</span>
          </div>
          <ArrowRight className="w-3 h-3 text-muted-foreground/40" />
          <div className="flex items-center gap-1.5">
            <span className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[9px] font-bold ${selectedWire ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'}`}>2</span>
            <span className="text-[11px] text-muted-foreground">Sürükle veya tıkla</span>
          </div>
          <ArrowRight className="w-3 h-3 text-muted-foreground/40" />
          <div className="flex items-center gap-1.5">
            <span className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[9px] font-bold ${allConnected ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'}`}>3</span>
            <span className="text-[11px] text-muted-foreground">Kontrol</span>
          </div>
        </div>
        <p className="text-[11px] text-muted-foreground">
          {showResult
            ? (checkCorrect() ? 'Tebrikler! Tum kablolar dogru baglandi!' : 'Bazi kablolar yanlis — yanlis baglantilara tiklayarak kaldir, sonra tekrar kontrol et.')
            : selectedWire
              ? `"${colorCodeWires.find(w => w.id === selectedWire)?.label}" kablosu secili — simdi dogru terminale tikla`
              : connectedCount === totalCount
                ? 'Tum kablolar baglandi — Kontrol Et butonuna bas!'
                : `Asagidan bir kablo sec ve motor klemens blogundaki dogru terminale tikla (${connectedCount}/${totalCount})`
          }
        </p>
      </div>

      {/* Wires to pick */}
      <div className="flex flex-wrap gap-2 mb-6">
        {colorCodeWires.map(wire => (
          <button
            key={wire.id}
            draggable={!connectedWireIds.has(wire.id)}
            onDragStart={(e) => handleDragStart(e, wire.id)}
            onClick={() => !connectedWireIds.has(wire.id) && setSelectedWire(wire.id)}
            disabled={connectedWireIds.has(wire.id)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all ${
              selectedWire === wire.id
                ? 'border-primary bg-primary/10 ring-2 ring-primary shadow-[0_8px_20px_-12px_rgba(217,133,19,0.5)]'
                : connectedWireIds.has(wire.id)
                ? 'opacity-40 border-border'
                : 'border-border hover:border-primary/30 cursor-grab active:cursor-grabbing'
            }`}
          >
            <div className="w-5 h-3 rounded" style={{ backgroundColor: wire.color }} />
            <span className="text-xs font-mono font-bold">{wire.label}</span>
          </button>
        ))}
      </div>

      {/* Terminal block */}
      <div className="bg-muted/30 rounded-lg border-2 border-dashed border-border p-6">
        <div className="text-[10px] font-mono text-muted-foreground mb-4 text-center">
          MOTOR KLEMENS BLOGU {selectedWire && <span className="text-primary">— Kabloyu baglamak icin terminale tikla</span>}
        </div>
        <div className="relative h-[120px]">
          {colorCodeTerminals.map(terminal => {
            const connectedWire = connections[terminal.id] ? colorCodeWires.find(w => w.id === connections[terminal.id]) : null;
            const isCorrect = showResult && connectedWire?.id === terminal.correctTarget;
            const isWrong = showResult && connectedWire && connectedWire.id !== terminal.correctTarget;

            return (
              <div
                key={terminal.id}
                onClick={() => connectedWire ? removeConnection(terminal.id) : handleTerminalClick(terminal.id)}
                onDragOver={(e) => !connectedWire && handleDragOver(e, terminal.id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => !connectedWire && handleDrop(e, terminal.id)}
                className={`absolute w-14 h-16 rounded-lg border-2 flex flex-col items-center justify-center cursor-pointer transition-all ${
                  connectedWire
                    ? isWrong ? 'border-destructive bg-destructive/10' : isCorrect ? 'border-primary bg-primary/10' : 'border-border bg-card hover:border-destructive/50'
                    : dragOverTerminal === terminal.id ? 'border-primary bg-primary/15 scale-105 shadow-lg'
                    : selectedWire ? 'border-primary border-dashed bg-primary/5 animate-pulse' : 'border-border bg-muted/20'
                }`}
                style={{ left: terminal.x, top: terminal.y }}
                title={connectedWire ? 'Tikla: baglantiyi kaldir' : ''}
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
                {connectedWire && !showResult && (
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-secondary border border-border flex items-center justify-center text-[8px] text-muted-foreground hover:bg-destructive/20 hover:text-destructive">x</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between mt-4">
        <button onClick={handleReset} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
          <RotateCcw className="w-3 h-3" /> Sifirla
        </button>
        {allConnected && !showResult && (
          <button onClick={handleCheck} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold shadow-[0_12px_24px_-16px_rgba(217,133,19,0.5)]">
            Kontrol Et
          </button>
        )}
        {showResult && (
          <span className={`text-xs font-bold ${checkCorrect() ? 'text-primary' : 'text-destructive'}`}>
            {checkCorrect() ? 'Tebrikler! Tum kablolar dogru!' : 'Bazi kablolar yanlis — yanlis olanlari kaldir ve tekrar bagla!'}
          </span>
        )}
      </div>
    </div>
  );
};

// ═══════════════════════════════════════
// STAR-DELTA EXERCISE (with animated current flow)
// ═══════════════════════════════════════
const StarDeltaExercise = () => {
  const [mode, setMode] = useState<'star' | 'delta'>('star');
  const [bridges, setBridges] = useState<string[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [showCurrentFlow, setShowCurrentFlow] = useState(false);

  const starBridges = ['u2-v2', 'v2-w2'];
  const deltaBridges = ['u1-w2', 'v1-u2', 'w1-v2'];
  const correctBridges = mode === 'star' ? starBridges : deltaBridges;

  // Terminal positions (centered in a wider SVG)
  const terminals = {
    u1: { x: 100, y: 60, label: 'U1', color: 'hsl(0 70% 50%)' },
    v1: { x: 220, y: 60, label: 'V1', color: 'hsl(48 80% 50%)' },
    w1: { x: 340, y: 60, label: 'W1', color: 'hsl(220 70% 55%)' },
    u2: { x: 100, y: 180, label: 'U2', color: 'hsl(0 70% 50%)' },
    v2: { x: 220, y: 180, label: 'V2', color: 'hsl(48 80% 50%)' },
    w2: { x: 340, y: 180, label: 'W2', color: 'hsl(220 70% 55%)' },
  };

  // Motor windings (internal coils connecting U1-U2, V1-V2, W1-W2)
  const windings = [
    { from: 'u1', to: 'u2', label: 'Sargı U', color: 'hsl(0 70% 50%)' },
    { from: 'v1', to: 'v2', label: 'Sargı V', color: 'hsl(48 80% 50%)' },
    { from: 'w1', to: 'w2', label: 'Sargı W', color: 'hsl(220 70% 55%)' },
  ];

  // Supply lines (L1→U1, L2→V1, L3→W1)
  const supplyLines = [
    { to: 'u1', label: 'L1', color: 'hsl(0 70% 50%)', x: 100, y: 10 },
    { to: 'v1', label: 'L2', color: 'hsl(48 80% 50%)', x: 220, y: 10 },
    { to: 'w1', label: 'L3', color: 'hsl(220 70% 55%)', x: 340, y: 10 },
  ];

  const possibleBridges = [
    { id: 'u2-v2', from: 'u2', to: 'v2' },
    { id: 'v2-w2', from: 'v2', to: 'w2' },
    { id: 'u1-w2', from: 'u1', to: 'w2' },
    { id: 'v1-u2', from: 'v1', to: 'u2' },
    { id: 'w1-v2', from: 'w1', to: 'v2' },
  ];

  const toggleBridge = (bridgeId: string) => {
    if (showResult) return;
    setBridges(prev => prev.includes(bridgeId) ? prev.filter(b => b !== bridgeId) : [...prev, bridgeId]);
    setShowCurrentFlow(false);
  };

  const checkCorrect = () => {
    if (bridges.length !== correctBridges.length) return false;
    return correctBridges.every(b => bridges.includes(b));
  };

  const handleCheck = () => {
    setShowResult(true);
    if (checkCorrect()) {
      setTimeout(() => setShowCurrentFlow(true), 600);
    }
  };

  const handleReset = () => {
    setBridges([]);
    setShowResult(false);
    setShowCurrentFlow(false);
  };

  // Current flow paths for animation
  const starCurrentPaths = [
    // L1 → U1 → (sargı) → U2 → (köprü) → V2 → (sargı) → V1 (nötr noktası)
    { d: `M 100,10 L 100,60 L 100,180 L 220,180 L 220,60`, color: 'hsl(0 70% 60%)', label: 'L1 akım yolu' },
    // L2 → V1 → (sargı) → V2 → (köprü) → W2 → (sargı) → W1
    { d: `M 220,10 L 220,60 L 220,180 L 340,180 L 340,60`, color: 'hsl(48 80% 60%)', label: 'L2 akım yolu' },
    // L3 → W1 → (sargı) → W2 → (köprü) → U2 (nötr)
    { d: `M 340,10 L 340,60 L 340,180 L 100,180`, color: 'hsl(220 70% 65%)', label: 'L3 akım yolu' },
  ];

  const deltaCurrentPaths = [
    // L1 → U1 → sargı U → U2 → (köprü v1-u2) → V1 → sargı V → V2
    { d: `M 100,10 L 100,60 L 100,180 L 220,60 L 220,180`, color: 'hsl(0 70% 60%)', label: 'L1 akım yolu' },
    // L2 → V1 → sargı V → V2 → (köprü w1-v2) → W1 → sargı W → W2
    { d: `M 220,10 L 220,60 L 220,180 L 340,60 L 340,180`, color: 'hsl(48 80% 60%)', label: 'L2 akım yolu' },
    // L3 → W1 → sargı W → W2 → (köprü u1-w2) → U1
    { d: `M 340,10 L 340,60 L 340,180 L 100,60`, color: 'hsl(220 70% 65%)', label: 'L3 akım yolu' },
  ];

  const currentPaths = mode === 'star' ? starCurrentPaths : deltaCurrentPaths;

  // Winding path (coil shape)
  const coilPath = (x1: number, y1: number, x2: number, y2: number) => {
    const mx = (x1 + x2) / 2;
    const amplitude = 12;
    const segments = 4;
    const dy = (y2 - y1) / (segments * 2);
    let d = `M ${x1},${y1 + 8}`;
    for (let i = 0; i < segments; i++) {
      const cy1 = y1 + 8 + dy * (i * 2 + 1);
      const cy2 = y1 + 8 + dy * (i * 2 + 2);
      d += ` Q ${mx + amplitude},${cy1} ${mx},${cy2}`;
      d += ` Q ${mx - amplitude},${cy2 + dy} ${mx},${cy2 + dy * 2}`;
    }
    return d;
  };

  return (
    <div className="industrial-panel p-6">
      <h2 className="text-sm font-bold text-foreground font-mono mb-1">⭐ YILDIZ-ÜÇGEN BAĞLANTI</h2>
      <p className="text-[10px] text-muted-foreground mb-4">Motor plaketi: 230V/400V — Şebeke: 400V</p>

      {/* Mode selector */}
      <div className="flex items-center gap-2 mb-4">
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

      {/* Explanation card */}
      <div className="bg-primary/5 rounded-lg p-3 mb-4 border border-primary/10">
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          {mode === 'star'
            ? '⭐ Yıldız bağlantıda alt terminaller (U2-V2-W2) birbirine bağlanarak ortak nötr noktası oluşturulur. Her sargı üzerinden faz-nötr gerilimi (230V) düşer.'
            : '△ Üçgen bağlantıda her sargı iki faz arasına doğrudan bağlanır. Sargı başlangıçları bitişe çapraz köprülenir. Her sargı üzerinden faz-faz gerilimi (400V) düşer.'
          }
        </p>
      </div>

      {/* Interactive diagram */}
      <div className="bg-muted/30 rounded-lg border-2 border-dashed border-border p-4">
        <div className="text-[10px] font-mono text-muted-foreground mb-2 text-center">MOTOR KLEMENS KUTUSU</div>
        <div className="text-[9px] font-mono text-center text-muted-foreground/60 mb-2">
          {mode === 'star' ? 'Köprülere tıkla: U2-V2 ve V2-W2 birleştir' : 'Çapraz köprülere tıkla: U1↔W2, V1↔U2, W1↔V2'}
        </div>

        <svg viewBox="0 0 440 240" className="w-full max-w-[500px] mx-auto" style={{ height: 'auto' }}>
          <defs>
            {/* Animated dash pattern for current flow */}
            <pattern id="current-flow" width="12" height="1" patternUnits="userSpaceOnUse">
              <rect width="6" height="1" fill="currentColor">
                <animate attributeName="x" from="0" to="12" dur="0.4s" repeatCount="indefinite" />
              </rect>
            </pattern>
          </defs>

          {/* Supply lines from top */}
          {supplyLines.map(line => (
            <g key={line.label}>
              <line x1={line.x} y1={line.y} x2={line.x} y2={terminals[line.to as keyof typeof terminals].y}
                stroke={line.color} strokeWidth={2} strokeLinecap="round" />
              <rect x={line.x - 14} y={line.y - 8} width={28} height={16} rx={4}
                fill={line.color} fillOpacity={0.15} stroke={line.color} strokeWidth={1} />
              <text x={line.x} y={line.y + 4} textAnchor="middle" fill={line.color}
                fontSize="9" fontFamily="monospace" fontWeight="bold">{line.label}</text>
            </g>
          ))}

          {/* Motor windings (coil symbols) */}
          {windings.map(w => {
            const f = terminals[w.from as keyof typeof terminals];
            const t = terminals[w.to as keyof typeof terminals];
            return (
              <g key={w.label}>
                {/* Coil zigzag */}
                <path
                  d={coilPath(f.x, f.y, t.x, t.y)}
                  fill="none" stroke={w.color} strokeWidth={2} strokeLinecap="round"
                />
                {/* Coil label */}
                <text x={f.x + 20} y={(f.y + t.y) / 2 + 4}
                  fill={w.color} fontSize="8" fontFamily="monospace" fontWeight="bold" fillOpacity={0.7}>
                  {w.label}
                </text>
              </g>
            );
          })}

          {/* Bridge connections (clickable) */}
          {possibleBridges.map(bridge => {
            const f = terminals[bridge.from as keyof typeof terminals];
            const t = terminals[bridge.to as keyof typeof terminals];
            const isActive = bridges.includes(bridge.id);
            const isCorrectB = showResult && correctBridges.includes(bridge.id);
            const isWrongB = showResult && isActive && !correctBridges.includes(bridge.id);
            const isMissing = showResult && !isActive && correctBridges.includes(bridge.id);

            return (
              <g key={bridge.id} onClick={() => toggleBridge(bridge.id)} className="cursor-pointer">
                {/* Hit area */}
                <line x1={f.x} y1={f.y + 24} x2={t.x} y2={t.y + 24}
                  stroke="transparent" strokeWidth={16} />
                {/* Visual line */}
                <line x1={f.x} y1={f.y + 24} x2={t.x} y2={t.y + 24}
                  stroke={
                    isWrongB ? 'hsl(0 70% 50%)' :
                    isCorrectB ? 'hsl(142 60% 50%)' :
                    isMissing ? 'hsl(48 80% 50%)' :
                    isActive ? 'hsl(var(--primary))' :
                    'hsl(var(--muted-foreground) / 0.15)'
                  }
                  strokeWidth={isActive ? 5 : 2}
                  strokeDasharray={isActive ? undefined : '4 4'}
                  strokeLinecap="round"
                />
                {/* Bridge label */}
                <text
                  x={(f.x + t.x) / 2}
                  y={(f.y + t.y) / 2 + 24 - 8}
                  textAnchor="middle"
                  fill={isActive ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground) / 0.4)'}
                  fontSize="7" fontFamily="monospace" fontWeight="bold"
                >
                  {f.label}↔{t.label}
                </text>
                {/* Status icon */}
                {showResult && (isCorrectB || isWrongB || isMissing) && (
                  <text
                    x={(f.x + t.x) / 2 + 20}
                    y={(f.y + t.y) / 2 + 28}
                    fontSize="10" textAnchor="middle"
                  >
                    {isCorrectB && isActive ? '✅' : isWrongB ? '❌' : isMissing ? '⚠️' : ''}
                  </text>
                )}
              </g>
            );
          })}

          {/* Terminals */}
          {Object.entries(terminals).map(([id, t]) => (
            <g key={id}>
              <rect x={t.x - 18} y={t.y} width={36} height={24} rx={6}
                fill="hsl(var(--card))" stroke={t.color} strokeWidth={2} />
              <text x={t.x} y={t.y + 16} textAnchor="middle"
                fill={t.color} fontSize="10" fontFamily="monospace" fontWeight="bold">
                {t.label}
              </text>
            </g>
          ))}

          {/* Animated current flow overlay */}
          <AnimatePresence>
            {showCurrentFlow && checkCorrect() && currentPaths.map((path, i) => (
              <motion.path
                key={`flow-${i}`}
                d={path.d}
                fill="none"
                stroke={path.color}
                strokeWidth={3}
                strokeLinecap="round"
                strokeDasharray="8 6"
                initial={{ opacity: 0, strokeDashoffset: 0 }}
                animate={{
                  opacity: [0, 0.8, 0.8],
                  strokeDashoffset: [0, -28],
                }}
                transition={{
                  opacity: { duration: 0.5, delay: i * 0.3 },
                  strokeDashoffset: { duration: 0.6, repeat: Infinity, ease: 'linear', delay: i * 0.3 },
                }}
              />
            ))}
          </AnimatePresence>

          {/* Current flow legend */}
          {showCurrentFlow && checkCorrect() && (
            <g>
              <rect x={10} y={215} width={420} height={20} rx={4}
                fill="hsl(var(--card))" fillOpacity={0.9} stroke="hsl(var(--border))" strokeWidth={1} />
              {currentPaths.map((path, i) => (
                <g key={`legend-${i}`}>
                  <line x1={20 + i * 145} y1={225} x2={40 + i * 145} y2={225}
                    stroke={path.color} strokeWidth={3} strokeDasharray="4 3">
                    <animate attributeName="stroke-dashoffset" from="0" to="-14" dur="0.6s" repeatCount="indefinite" />
                  </line>
                  <text x={45 + i * 145} y={228} fill={path.color} fontSize="7" fontFamily="monospace" fontWeight="bold">
                    {path.label}
                  </text>
                </g>
              ))}
            </g>
          )}
        </svg>
      </div>

      {/* Voltage info */}
      {showCurrentFlow && checkCorrect() && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 grid grid-cols-2 gap-3"
        >
          <div className="bg-primary/5 rounded-lg p-3 border border-primary/10">
            <div className="text-[9px] font-mono font-bold text-primary mb-1">📐 SARGI GERİLİMİ</div>
            <div className="text-lg font-bold text-foreground font-mono">
              {mode === 'star' ? '230V' : '400V'}
            </div>
            <div className="text-[9px] text-muted-foreground">
              {mode === 'star' ? 'Faz-Nötr: 400V / √3 = 230V' : 'Faz-Faz: doğrudan 400V'}
            </div>
          </div>
          <div className="bg-primary/5 rounded-lg p-3 border border-primary/10">
            <div className="text-[9px] font-mono font-bold text-primary mb-1">⚡ HAT AKIMI</div>
            <div className="text-lg font-bold text-foreground font-mono">
              {mode === 'star' ? 'Iₛ = Iₕ' : 'Iₕ = √3 × Iₛ'}
            </div>
            <div className="text-[9px] text-muted-foreground">
              {mode === 'star' ? 'Sargı akımı = hat akımı' : 'Hat akımı sargı akımının √3 katı'}
            </div>
          </div>
        </motion.div>
      )}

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
            {checkCorrect()
              ? `✅ Doğru! ${mode === 'star' ? 'Yıldız' : 'Üçgen'} bağlantısı tamam — akım yollarını incele!`
              : '❌ Köprüler yanlış — tekrar dene!'}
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
  const [dragOverTerminal, setDragOverTerminal] = useState<string | null>(null);

  const handleTerminalClick = (terminalId: string) => {
    if (!selectedWire) return;
    setConnections(prev => ({ ...prev, [terminalId]: selectedWire }));
    setSelectedWire(null);
  };

  const removeConnection = (terminalId: string) => {
    setShowResult(false);
    setConnections(prev => {
      const next = { ...prev };
      delete next[terminalId];
      return next;
    });
  };

  const handleDragStart = (e: DragEvent<HTMLButtonElement>, wireId: string) => {
    e.dataTransfer.setData('wireId', wireId);
    e.dataTransfer.effectAllowed = 'move';
    setSelectedWire(wireId);
  };
  const handleDragOver = (e: DragEvent<HTMLDivElement>, terminalId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverTerminal(terminalId);
  };
  const handleDragLeave = () => setDragOverTerminal(null);
  const handleDrop = (e: DragEvent<HTMLDivElement>, terminalId: string) => {
    e.preventDefault();
    setDragOverTerminal(null);
    const wireId = e.dataTransfer.getData('wireId');
    if (encoderWires.some(wire => wire.id === wireId)) {
      setConnections(prev => (
        Object.values(prev).includes(wireId) ? prev : { ...prev, [terminalId]: wireId }
      ));
      setSelectedWire(null);
    }
  };

  const allConnected = encoderTerminals.every(t => connections[t.id]);
  const checkCorrect = () => encoderTerminals.every(t => connections[t.id] === t.correctTarget);
  const handleCheck = () => {
    setShowResult(true);
    if (checkCorrect()) {
      soundEngine.diagnosticComplete();
    } else {
      soundEngine.multimeterClick();
    }
  };
  const handleReset = () => { setConnections({}); setSelectedWire(null); setShowResult(false); setDragOverTerminal(null); };
  const connectedWireIds = new Set(Object.values(connections));
  const connectedCount = Object.keys(connections).length;
  const totalCount = encoderTerminals.length;

  return (
    <div className="industrial-panel p-6">
      <h2 className="text-sm font-bold text-foreground font-mono mb-1">📡 ENCODER & TERMİSTÖR BAĞLANTISI</h2>

      {/* Step indicator */}
      <div className="rounded-xl border border-primary/15 bg-primary/5 p-3 mb-4">
        <div className="flex items-center gap-3 mb-2">
          <div className="flex items-center gap-1.5">
            <span className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[9px] font-bold ${!selectedWire && connectedCount < totalCount ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'}`}>1</span>
            <span className="text-[11px] text-muted-foreground">Kablo seç</span>
          </div>
          <ArrowRight className="w-3 h-3 text-muted-foreground/40" />
          <div className="flex items-center gap-1.5">
            <span className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[9px] font-bold ${selectedWire ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'}`}>2</span>
            <span className="text-[11px] text-muted-foreground">Terminale tıkla</span>
          </div>
          <ArrowRight className="w-3 h-3 text-muted-foreground/40" />
          <div className="flex items-center gap-1.5">
            <span className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[9px] font-bold ${allConnected ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'}`}>3</span>
            <span className="text-[11px] text-muted-foreground">Kontrol</span>
          </div>
        </div>
        <p className="text-[11px] text-muted-foreground">
          {showResult
            ? (checkCorrect() ? '✅ Tebrikler! Encoder ve termistör bağlantıları doğru!' : '❌ Bazı bağlantılar yanlış — yanlış olanları kaldır ve tekrar bağla.')
            : selectedWire
              ? `🔌 "${encoderWires.find(w => w.id === selectedWire)?.label}" kablosu seçili — doğru terminale tıkla`
              : connectedCount === totalCount
                ? '✅ Tüm kablolar bağlandı — Kontrol Et!'
                : `Motor sensör kablolarını sürücü/termistör rölesi terminallerine bağla (${connectedCount}/${totalCount})`
          }
        </p>
      </div>

      {/* Wires */}
      <div className="flex flex-wrap gap-2 mb-4">
        {encoderWires.map(wire => (
          <button
            key={wire.id}
            draggable={!connectedWireIds.has(wire.id)}
            onDragStart={(e) => handleDragStart(e, wire.id)}
            onClick={() => !connectedWireIds.has(wire.id) && setSelectedWire(wire.id)}
            disabled={connectedWireIds.has(wire.id)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all ${
              selectedWire === wire.id
                ? 'border-primary bg-primary/10 ring-2 ring-primary shadow-[0_8px_20px_-12px_rgba(217,133,19,0.5)]'
                : connectedWireIds.has(wire.id)
                ? 'opacity-40 border-border'
                : 'border-border hover:border-primary/30 cursor-grab active:cursor-grabbing'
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
                onClick={() => connectedWire ? removeConnection(terminal.id) : handleTerminalClick(terminal.id)}
                onDragOver={(e) => !connectedWire && handleDragOver(e, terminal.id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => !connectedWire && handleDrop(e, terminal.id)}
                className={`absolute w-12 h-14 rounded-lg border-2 flex flex-col items-center justify-center cursor-pointer transition-all ${
                  connectedWire
                    ? isWrong ? 'border-destructive bg-destructive/10' : isCorrect ? 'border-primary bg-primary/10' : 'border-border bg-card hover:border-destructive/50'
                    : dragOverTerminal === terminal.id ? 'border-primary bg-primary/15 scale-105 shadow-lg'
                    : selectedWire ? 'border-primary border-dashed bg-primary/5 animate-pulse' : 'border-border bg-muted/20'
                }`}
                style={{ left: terminal.x, top: terminal.y }}
                title={connectedWire ? 'Tıkla → bağlantıyı kaldır' : ''}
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
                {connectedWire && !showResult && (
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-secondary border border-border flex items-center justify-center text-[8px] text-muted-foreground hover:bg-destructive/20 hover:text-destructive">✕</span>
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
