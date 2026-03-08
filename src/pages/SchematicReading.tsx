import Header from '@/components/layout/Header';
import ModuleCompleteButton from '@/components/progress/ModuleCompleteButton';
import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, CheckCircle2, XCircle, RotateCcw, ChevronRight, BookOpen, Zap, Eye } from 'lucide-react';

// ═══════════════════════════════════════
// TYPES
// ═══════════════════════════════════════
type ExerciseType = 'symbols' | 'trace' | 'terminal';

interface SchematicSymbol {
  id: string;
  name: string;
  nameEn: string;
  symbol: string; // SVG path or emoji
  category: string;
  description: string;
}

// ═══════════════════════════════════════
// DATA
// ═══════════════════════════════════════
const symbols: SchematicSymbol[] = [
  { id: 's-breaker', name: 'Şalter / Devre Kesici', nameEn: 'Circuit Breaker', symbol: '⬜', category: 'Koruma', description: 'Devreyi açıp kapatan anahtar. Üzerinde çarpı işareti ile gösterilir.' },
  { id: 's-fuse', name: 'Sigorta', nameEn: 'Fuse', symbol: '⊟', category: 'Koruma', description: 'Aşırı akımda eriyen koruma elemanı. Dikdörtgen içinde çizgi ile gösterilir.' },
  { id: 's-contactor', name: 'Kontaktör Bobini', nameEn: 'Contactor Coil', symbol: '◯', category: 'Kumanda', description: 'Daire içinde "KM1" gibi yazı. Enerjilenince kontakları çeker.' },
  { id: 's-no', name: 'NO Kontak (Açık)', nameEn: 'Normally Open', symbol: '/ /', category: 'Kontak', description: 'Normal durumda AÇIK, enerjilenince KAPANIR. İki paralel çizgi ayrık.' },
  { id: 's-nc', name: 'NC Kontak (Kapalı)', nameEn: 'Normally Closed', symbol: '/×/', category: 'Kontak', description: 'Normal durumda KAPALI, enerjilenince AÇILIR. İki çizgi arasında çapraz çizgi.' },
  { id: 's-relay', name: 'Röle Bobini', nameEn: 'Relay Coil', symbol: '▭', category: 'Kumanda', description: 'Dikdörtgen sembol. Küçük akımla büyük akımı kontrol eder.' },
  { id: 's-motor', name: 'Motor', nameEn: 'Motor', symbol: 'Ⓜ', category: 'Yük', description: 'Daire içinde "M" harfi. 3 fazlı motorlarda 3 bağlantı ucu gösterilir.' },
  { id: 's-overload', name: 'Termik Röle', nameEn: 'Thermal Overload', symbol: '▤', category: 'Koruma', description: 'Dikdörtgen içinde dalgalı çizgi. Aşırı akımda motoru korur.' },
  { id: 's-transformer', name: 'Trafo', nameEn: 'Transformer', symbol: '⊞', category: 'Güç', description: 'İki paralel bobin sembolü. Gerilim dönüştürür (400V → 24V).' },
  { id: 's-pushbutton', name: 'Buton (NO)', nameEn: 'Push Button NO', symbol: '○—/—○', category: 'Kumanda', description: 'Basıldığında devreyi kapatan buton. Bırakınca geri açılır.' },
  { id: 's-led', name: 'LED / Sinyal Lambası', nameEn: 'Indicator Light', symbol: '◉', category: 'Gösterge', description: 'Daire içinde dolu daire. Durum göstergesi olarak kullanılır.' },
  { id: 's-ground', name: 'Toprak', nameEn: 'Ground', symbol: '⏚', category: 'Güvenlik', description: 'Üç yatay çizgi küçülen. PE koruma topraklaması.' },
];

// Terminal numbering quiz
interface TerminalQuestion {
  id: string;
  question: string;
  diagram: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const terminalQuestions: TerminalQuestion[] = [
  { id: 't1', question: 'Kontaktör KM1\'in ana giriş terminalleri hangi numaralarla gösterilir?', diagram: 'KM1: ?/? → Motor', options: ['1-2', '1/L1, 3/L2, 5/L3', 'A1-A2', '13-14'], correctIndex: 1, explanation: 'Kontaktör ana güç terminalleri tek sayı giriş (1,3,5) çift sayı çıkıştır (2,4,6). L1/L2/L3 faz isimleridir.' },
  { id: 't2', question: 'Kontaktör bobininin terminalleri hangileridir?', diagram: 'KM1 Bobin: ? — ?', options: ['1-2', 'A1 - A2', '13-14', 'L1-L2'], correctIndex: 1, explanation: 'Kontaktör bobini her zaman A1 (+) ve A2 (-) terminalleriyle gösterilir. 24V DC veya 230V AC olabilir.' },
  { id: 't3', question: '"13-14" terminalleri ne anlama gelir?', diagram: 'KM1: 13 — 14', options: ['Ana güç kontağı', 'Bobin uçları', 'NO yardımcı kontak', 'NC yardımcı kontak'], correctIndex: 2, explanation: '13-14 = Normally Open (NO) yardımcı kontak. İlk rakam (1) 1. kontak çiftini, ikinci rakam (3/4) NO tipini gösterir.' },
  { id: 't4', question: '"21-22" terminalleri ne anlama gelir?', diagram: 'KM1: 21 — 22', options: ['2. güç kontağı', '2. NO kontak', '1. NC kontak', '2. NC kontak'], correctIndex: 2, explanation: '21-22 = NC (Normally Closed) kontak. İlk rakam (2) 2. kontak çiftini, son rakamlar (1/2) NC tipini gösterir.' },
  { id: 't5', question: 'Termik rölenin trip (arıza) kontağı hangi terminallerdedir?', diagram: 'OL1: 95 — 96 / 97 — 98', options: ['95-96 = NC (trip), 97-98 = NO (alarm)', 'A1-A2', '1-2 ana güç', '13-14'], correctIndex: 0, explanation: '95-96 NC kontak: termik attığında AÇILIR → kontaktörü düşürür. 97-98 NO kontak: alarm için KAPANIR.' },
  { id: 't6', question: 'Bir klemens bloğunda "X1:5" ne demektir?', diagram: 'Kablo → X1:5', options: ['5 numaralı sigorta', 'X1 klemens rayının 5. terminali', '5V besleme', 'Motor 5. sargı'], correctIndex: 1, explanation: 'X1 = klemens ray numarası, :5 = o ray üzerindeki 5. terminal. Şema okurken kablonun nereye gittiğini gösterir.' },
];

// Circuit trace exercise
interface CircuitTrace {
  id: string;
  title: string;
  description: string;
  components: { id: string; label: string; x: number; y: number; type: 'source' | 'switch' | 'coil' | 'contact' | 'load' }[];
  connections: { from: string; to: string; label?: string }[];
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const circuitTraces: CircuitTrace[] = [
  {
    id: 'ct1', title: 'Kontaktör Kumanda Devresi', description: 'Basit self-holding (kendini tutma) devresi',
    components: [
      { id: '24v', label: '+24V', x: 50, y: 30, type: 'source' },
      { id: 's1', label: 'START', x: 50, y: 80, type: 'switch' },
      { id: 'km1-no', label: 'KM1\n13-14', x: 130, y: 80, type: 'contact' },
      { id: 's2', label: 'STOP', x: 50, y: 140, type: 'switch' },
      { id: 'km1', label: 'KM1\nA1-A2', x: 50, y: 200, type: 'coil' },
      { id: '0v', label: '0V', x: 50, y: 250, type: 'source' },
    ],
    connections: [
      { from: '24v', to: 's1' }, { from: '24v', to: 'km1-no' },
      { from: 's1', to: 's2' }, { from: 'km1-no', to: 's2' },
      { from: 's2', to: 'km1' }, { from: 'km1', to: '0v' },
    ],
    question: 'START butonuna basıp bıraktıktan sonra KM1 kontaktörü neden çekili kalır?',
    options: [
      'START butonu kilitli kalır',
      'KM1 NO kontağı (13-14) paralel bağlı olduğu için kendini tutar',
      'STOP butonu devreyi kilitler',
      'Bobin manyetik bellek oluşturur',
    ],
    correctIndex: 1,
    explanation: 'START\'a basınca KM1 çeker. KM1 çekince 13-14 NO kontağı kapanır. Bu kontak START butonuna paralel bağlı olduğu için, START\'ı bıraksak bile akım 13-14 üzerinden akmaya devam eder. STOP\'a basınca devre kesilir.',
  },
  {
    id: 'ct2', title: 'Emniyet Zinciri', description: 'Seri bağlı güvenlik kontakları',
    components: [
      { id: '24v', label: '+24V', x: 30, y: 30, type: 'source' },
      { id: 'door1', label: 'Kapı\nKontağı', x: 30, y: 80, type: 'switch' },
      { id: 'gov', label: 'Regülatör\nSwitch', x: 30, y: 130, type: 'switch' },
      { id: 'buf', label: 'Tampon\nSwitch', x: 30, y: 180, type: 'switch' },
      { id: 'estop', label: 'Acil\nStop', x: 30, y: 230, type: 'switch' },
      { id: 'k1', label: 'K1\nEmniyet', x: 30, y: 280, type: 'coil' },
      { id: '0v', label: '0V', x: 30, y: 320, type: 'source' },
    ],
    connections: [
      { from: '24v', to: 'door1' }, { from: 'door1', to: 'gov' },
      { from: 'gov', to: 'buf' }, { from: 'buf', to: 'estop' },
      { from: 'estop', to: 'k1' }, { from: 'k1', to: '0v' },
    ],
    question: 'Bu devrede regülatör switch açılırsa ne olur?',
    options: [
      'Sadece regülatör devre dışı kalır',
      'Tüm zincir kesilir, K1 emniyet rölesi düşer, asansör DURUR',
      'Kapı kontağı da açılır',
      'Yedek devre devreye girer',
    ],
    correctIndex: 1,
    explanation: 'Emniyet zinciri SERİ bağlıdır. Herhangi bir kontak açılırsa zincir kesilir ve K1 emniyet rölesi enerjisiz kalır → asansör durur. Bu "fail-safe" prensiptir — enerji kesilirse güvenli duruma geçer.',
  },
];

// ═══════════════════════════════════════
// MAIN
// ═══════════════════════════════════════
const SchematicReading = () => {
  const [activeExercise, setActiveExercise] = useState<ExerciseType>('symbols');

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="pt-14 px-6 py-8 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <Eye className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Şema Okuma Pratiği</h1>
              <p className="text-sm text-muted-foreground">Elektrik şeması sembollerini tanı, devreleri takip et, klemens numaralarını oku</p>
            </div>
          </div>
          <ModuleCompleteButton moduleId="schematics" />
        </div>

        <div className="flex items-center gap-2 flex-wrap mb-6">
          {([
            { id: 'symbols' as ExerciseType, title: 'Sembol Tanıma', icon: '🔣' },
            { id: 'trace' as ExerciseType, title: 'Devre Takibi', icon: '🔍' },
            { id: 'terminal' as ExerciseType, title: 'Klemens Numaraları', icon: '🔢' },
          ]).map(t => (
            <button
              key={t.id}
              onClick={() => setActiveExercise(t.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-mono transition-colors ${
                activeExercise === t.id ? 'bg-primary text-primary-foreground font-bold' : 'bg-secondary text-muted-foreground hover:text-foreground'
              }`}
            >
              <span>{t.icon}</span> {t.title}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={activeExercise} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            {activeExercise === 'symbols' && <SymbolExercise />}
            {activeExercise === 'trace' && <CircuitTraceExercise />}
            {activeExercise === 'terminal' && <TerminalExercise />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════
// SYMBOL EXERCISE
// ═══════════════════════════════════════
const SymbolExercise = () => {
  const [flipped, setFlipped] = useState<Set<string>>(new Set());

  const toggleFlip = (id: string) => {
    setFlipped(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const categories = useMemo(() => {
    const cats: Record<string, SchematicSymbol[]> = {};
    symbols.forEach(s => { if (!cats[s.category]) cats[s.category] = []; cats[s.category].push(s); });
    return cats;
  }, []);

  return (
    <div>
      {Object.entries(categories).map(([cat, syms]) => (
        <div key={cat} className="mb-8">
          <h2 className="text-sm font-bold text-foreground font-mono mb-3">{cat.toUpperCase()}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {syms.map(s => (
              <motion.div
                key={s.id}
                onClick={() => toggleFlip(s.id)}
                className="industrial-panel p-4 cursor-pointer hover:border-primary/30 transition-colors min-h-[120px] flex flex-col items-center justify-center"
                whileHover={{ y: -2 }}
              >
                {!flipped.has(s.id) ? (
                  <div className="text-center">
                    <div className="text-3xl mb-2 font-mono">{s.symbol}</div>
                    <div className="text-[10px] text-muted-foreground">Tıkla → cevabı gör</div>
                  </div>
                ) : (
                  <motion.div initial={{ rotateY: 90 }} animate={{ rotateY: 0 }} className="text-center">
                    <div className="text-xs font-bold text-foreground mb-1">{s.name}</div>
                    <div className="text-[9px] font-mono text-muted-foreground mb-2">{s.nameEn}</div>
                    <p className="text-[10px] text-muted-foreground leading-relaxed">{s.description}</p>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

// ═══════════════════════════════════════
// CIRCUIT TRACE EXERCISE
// ═══════════════════════════════════════
const CircuitTraceExercise = () => {
  const [activeTrace, setActiveTrace] = useState(0);
  const [answer, setAnswer] = useState<number | null>(null);

  const trace = circuitTraces[activeTrace];
  const answered = answer !== null;
  const isCorrect = answered && answer === trace.correctIndex;

  const handleReset = () => { setAnswer(null); };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="industrial-panel p-6">
        <div className="flex items-center gap-2 mb-2">
          {circuitTraces.map((_, i) => (
            <button
              key={i}
              onClick={() => { setActiveTrace(i); setAnswer(null); }}
              className={`px-3 py-1 rounded text-xs font-mono ${activeTrace === i ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'}`}
            >
              Devre {i + 1}
            </button>
          ))}
        </div>
        <h3 className="text-sm font-bold text-foreground mb-1">{trace.title}</h3>
        <p className="text-[10px] text-muted-foreground mb-4">{trace.description}</p>

        {/* Circuit diagram */}
        <svg viewBox="0 0 250 340" className="w-full max-w-[300px] mx-auto bg-muted/20 rounded-lg p-2">
          {/* Connections */}
          {trace.connections.map((conn, i) => {
            const from = trace.components.find(c => c.id === conn.from)!;
            const to = trace.components.find(c => c.id === conn.to)!;
            return (
              <line key={i} x1={from.x + 30} y1={from.y + 15} x2={to.x + 30} y2={to.y}
                stroke="hsl(var(--primary))" strokeWidth="2" strokeLinecap="round" />
            );
          })}

          {/* Components */}
          {trace.components.map(comp => (
            <g key={comp.id}>
              <rect
                x={comp.x} y={comp.y} width={60} height={30} rx={4}
                fill={
                  comp.type === 'source' ? 'hsl(var(--primary) / 0.15)' :
                  comp.type === 'coil' ? 'hsl(var(--accent) / 0.2)' :
                  comp.type === 'switch' ? 'hsl(var(--muted) / 0.5)' :
                  'hsl(var(--secondary))'
                }
                stroke={
                  comp.type === 'source' ? 'hsl(var(--primary))' :
                  comp.type === 'coil' ? 'hsl(var(--accent))' :
                  'hsl(var(--border))'
                }
                strokeWidth={1.5}
              />
              {comp.label.split('\n').map((line, li) => (
                <text key={li} x={comp.x + 30} y={comp.y + 14 + li * 10}
                  textAnchor="middle" fill="hsl(var(--foreground))"
                  fontSize="7" fontFamily="monospace" fontWeight="bold">
                  {line}
                </text>
              ))}
            </g>
          ))}
        </svg>
      </div>

      <div className="industrial-panel p-6">
        <h3 className="text-sm font-bold text-foreground mb-4">❓ {trace.question}</h3>

        <div className="space-y-2">
          {trace.options.map((opt, i) => (
            <button
              key={i}
              onClick={() => !answered && setAnswer(i)}
              disabled={answered}
              className={`w-full text-left p-3 rounded-lg border transition-all text-sm ${
                answered && i === trace.correctIndex ? 'border-primary bg-primary/10' :
                answered && i === answer && i !== trace.correctIndex ? 'border-destructive bg-destructive/10' :
                !answered ? 'border-border hover:border-primary/30' : 'border-border opacity-50'
              }`}
            >
              {opt}
              {answered && i === trace.correctIndex && <CheckCircle2 className="w-4 h-4 text-primary inline ml-2" />}
              {answered && i === answer && i !== trace.correctIndex && <XCircle className="w-4 h-4 text-destructive inline ml-2" />}
            </button>
          ))}
        </div>

        {answered && (
          <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
            className="mt-4 bg-primary/5 rounded-lg p-4 border border-primary/10">
            <p className="text-xs text-muted-foreground leading-relaxed">{trace.explanation}</p>
          </motion.div>
        )}

        <button onClick={handleReset} className="mt-4 text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
          <RotateCcw className="w-3 h-3" /> Tekrar Dene
        </button>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════
// TERMINAL EXERCISE
// ═══════════════════════════════════════
const TerminalExercise = () => {
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});

  const q = terminalQuestions[currentQ];
  const answered = answers[currentQ] !== undefined;
  const isCorrect = answered && answers[currentQ] === q.correctIndex;

  const score = Object.entries(answers).filter(([i, a]) => terminalQuestions[parseInt(i)].correctIndex === a).length;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="industrial-panel p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-foreground font-mono">🔢 KLEMENS NUMARALARI</h2>
          <span className="text-xs font-mono text-muted-foreground">{currentQ + 1} / {terminalQuestions.length}</span>
        </div>

        <div className="flex gap-1 mb-6">
          {terminalQuestions.map((_, i) => (
            <div key={i} className={`flex-1 h-1.5 rounded-full ${
              answers[i] !== undefined
                ? terminalQuestions[i].correctIndex === answers[i] ? 'bg-primary' : 'bg-destructive'
                : i === currentQ ? 'bg-accent' : 'bg-secondary'
            }`} />
          ))}
        </div>

        {/* Diagram hint */}
        <div className="bg-muted/30 rounded-lg p-4 mb-4 text-center">
          <span className="text-lg font-mono font-bold text-foreground">{q.diagram}</span>
        </div>

        <h3 className="text-base font-bold text-foreground mb-4">{q.question}</h3>

        <div className="space-y-2">
          {q.options.map((opt, i) => (
            <button
              key={i}
              onClick={() => !answered && setAnswers(prev => ({ ...prev, [currentQ]: i }))}
              disabled={answered}
              className={`w-full text-left p-3 rounded-lg border transition-all text-sm ${
                answered && i === q.correctIndex ? 'border-primary bg-primary/10' :
                answered && i === answers[currentQ] && i !== q.correctIndex ? 'border-destructive bg-destructive/10' :
                !answered ? 'border-border hover:border-primary/30' : 'border-border opacity-50'
              }`}
            >
              {opt}
              {answered && i === q.correctIndex && <CheckCircle2 className="w-4 h-4 text-primary inline ml-2" />}
            </button>
          ))}
        </div>

        {answered && (
          <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
            className="mt-4 bg-primary/5 rounded-lg p-4 border border-primary/10">
            <p className="text-xs text-muted-foreground leading-relaxed">{q.explanation}</p>
          </motion.div>
        )}

        <div className="flex items-center justify-between mt-6">
          <button onClick={() => setCurrentQ(c => Math.max(0, c - 1))} disabled={currentQ === 0}
            className="text-xs text-muted-foreground disabled:opacity-30">← Önceki</button>
          {currentQ < terminalQuestions.length - 1 ? (
            <button onClick={() => setCurrentQ(c => c + 1)}
              className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold">
              Sonraki <ChevronRight className="w-3 h-3 inline" />
            </button>
          ) : answered ? (
            <div className="text-xs font-bold text-primary">
              Skor: {score}/{terminalQuestions.length}
              {score === terminalQuestions.length && ' 🏆'}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default SchematicReading;
