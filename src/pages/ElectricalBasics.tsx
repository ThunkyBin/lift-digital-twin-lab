import Header from '@/components/layout/Header';
import ModuleCompleteButton from '@/components/progress/ModuleCompleteButton';
import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, CheckCircle2, XCircle, RotateCcw, ChevronRight, BookOpen } from 'lucide-react';
import { Input } from '@/components/ui/input';

// ═══════════════════════════════════════
// TYPES
// ═══════════════════════════════════════
type TopicId = 'ohm' | 'acdc' | 'threephase' | 'power' | 'quiz';

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

// ═══════════════════════════════════════
// TOPICS
// ═══════════════════════════════════════
const topics: { id: TopicId; title: string; icon: string }[] = [
  { id: 'ohm', title: 'Ohm Kanunu', icon: 'Ω' },
  { id: 'acdc', title: 'AC / DC', icon: '〰️' },
  { id: 'threephase', title: '3 Faz Sistemi', icon: '⚡' },
  { id: 'power', title: 'Güç Hesabı', icon: '💡' },
  { id: 'quiz', title: 'Mini Sınav', icon: '📝' },
];

// ═══════════════════════════════════════
// QUIZ
// ═══════════════════════════════════════
const quizQuestions: QuizQuestion[] = [
  { id: 'q1', question: '10Ω direnç üzerinden 2A akım geçerse gerilim kaç Volt olur?', options: ['5V', '12V', '20V', '8V'], correctIndex: 2, explanation: 'V = I × R = 2A × 10Ω = 20V (Ohm Kanunu)' },
  { id: 'q2', question: 'Türkiye\'de evsel şebeke gerilimi kaç Volt\'tur?', options: ['110V AC', '220V DC', '230V AC', '400V DC'], correctIndex: 2, explanation: 'Türkiye\'de faz-nötr arası 230V AC, faz-faz arası 400V AC\'dir.' },
  { id: 'q3', question: '3 fazlı sistemde faz-faz gerilimi 400V ise faz-nötr gerilimi kaçtır?', options: ['400V', '230V', '200V', '380V'], correctIndex: 1, explanation: 'Vfaz-nötr = Vfaz-faz / √3 = 400 / 1.732 ≈ 230V' },
  { id: 'q4', question: 'DC akımın özelliği nedir?', options: ['Yönü sürekli değişir', 'Sadece tek yönde akar', 'Frekansı 50Hz\'dir', 'Trafo ile yükseltilebilir'], correctIndex: 1, explanation: 'DC (Doğru Akım) her zaman aynı yönde akar. Pil, güneş paneli ve VVVF sürücü ara devresi DC üretir.' },
  { id: 'q5', question: '7.5kW motor 400V 3 fazda çalışıyorsa yaklaşık kaç Amper çeker?', options: ['5A', '11A', '19A', '32A'], correctIndex: 1, explanation: 'I = P / (√3 × V × cosφ) = 7500 / (1.732 × 400 × 0.85) ≈ 12.7A → Yaklaşık 11-13A arası' },
  { id: 'q6', question: 'Hangi renk kablo toprak (PE) hattını temsil eder?', options: ['Mavi', 'Kahverengi', 'Sarı-Yeşil', 'Siyah'], correctIndex: 2, explanation: 'PE (koruma topraklama) hattı sarı-yeşil renktedir. Bu uluslararası standarttır.' },
  { id: 'q7', question: 'AC akımın frekansı 50Hz ise periyodu kaç milisaniyedir?', options: ['10ms', '20ms', '50ms', '100ms'], correctIndex: 1, explanation: 'T = 1/f = 1/50 = 0.02s = 20ms. Yani akım saniyede 50 kez yön değiştirir.' },
  { id: 'q8', question: '1kW = kaç Watt?', options: ['100W', '500W', '1000W', '10000W'], correctIndex: 2, explanation: '1 kilowatt (kW) = 1000 Watt. Kilo ön eki 1000 katı anlamına gelir.' },
];

// ═══════════════════════════════════════
// MAIN
// ═══════════════════════════════════════
const ElectricalBasics = () => {
  const [activeTopic, setActiveTopic] = useState<TopicId>('ohm');

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="pt-14 px-6 py-8 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <Zap className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Temel Elektrik Eğitimi</h1>
              <p className="text-sm text-muted-foreground">Ohm kanunu, AC/DC, 3 faz sistemi ve güç hesabını öğren</p>
            </div>
          </div>
          <ModuleCompleteButton moduleId="electrical" />
        </div>

        <div className="flex items-center gap-2 flex-wrap mb-6">
          {topics.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTopic(t.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-mono transition-colors ${
                activeTopic === t.id ? 'bg-primary text-primary-foreground font-bold' : 'bg-secondary text-muted-foreground hover:text-foreground'
              }`}
            >
              <span>{t.icon}</span> {t.title}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={activeTopic} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            {activeTopic === 'ohm' && <OhmSection />}
            {activeTopic === 'acdc' && <ACDCSection />}
            {activeTopic === 'threephase' && <ThreePhaseSection />}
            {activeTopic === 'power' && <PowerSection />}
            {activeTopic === 'quiz' && <QuizSection />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════
// OHM KANUNU
// ═══════════════════════════════════════
const OhmSection = () => {
  const [voltage, setVoltage] = useState('');
  const [current, setCurrent] = useState('');
  const [resistance, setResistance] = useState('');
  const [solving, setSolving] = useState<'V' | 'I' | 'R' | null>(null);

  const calculate = () => {
    const v = parseFloat(voltage);
    const i = parseFloat(current);
    const r = parseFloat(resistance);

    if (!isNaN(v) && !isNaN(i) && isNaN(r)) { setResistance((v / i).toFixed(2)); setSolving('R'); }
    else if (!isNaN(v) && isNaN(i) && !isNaN(r)) { setCurrent((v / r).toFixed(2)); setSolving('I'); }
    else if (isNaN(v) && !isNaN(i) && !isNaN(r)) { setVoltage((i * r).toFixed(2)); setSolving('V'); }
  };

  const reset = () => { setVoltage(''); setCurrent(''); setResistance(''); setSolving(null); };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="industrial-panel p-6">
        <h2 className="text-sm font-bold text-foreground font-mono mb-4">Ω OHM KANUNU</h2>
        <div className="space-y-4">
          <div className="bg-primary/5 rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-foreground font-mono mb-2">V = I × R</div>
            <p className="text-xs text-muted-foreground">Gerilim = Akım × Direnç</p>
          </div>
          
          <div className="space-y-3">
            {[
              { label: 'V (Gerilim)', desc: 'Birimi: Volt (V)', hint: 'Elektriğin "basıncı" — suyu iten pompa gibi', val: voltage, set: setVoltage, highlight: solving === 'V' },
              { label: 'I (Akım)', desc: 'Birimi: Amper (A)', hint: 'Elektriğin "akışı" — borudan akan su miktarı gibi', val: current, set: setCurrent, highlight: solving === 'I' },
              { label: 'R (Direnç)', desc: 'Birimi: Ohm (Ω)', hint: 'Akışa karşı "engel" — borunun dar olması gibi', val: resistance, set: setResistance, highlight: solving === 'R' },
            ].map(item => (
              <div key={item.label} className={`rounded-lg p-3 border ${item.highlight ? 'border-primary bg-primary/10' : 'border-border'}`}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-foreground">{item.label}</span>
                  <span className="text-[9px] text-muted-foreground">{item.desc}</span>
                </div>
                <Input type="number" value={item.val} onChange={e => item.set(e.target.value)} placeholder="?" className="h-8 text-sm font-mono" />
                <p className="text-[10px] text-muted-foreground mt-1">💡 {item.hint}</p>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <button onClick={calculate} className="flex-1 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold">Hesapla</button>
            <button onClick={reset} className="px-4 py-2 rounded-lg bg-secondary text-muted-foreground text-xs"><RotateCcw className="w-3 h-3" /></button>
          </div>
        </div>
      </div>

      <div className="industrial-panel p-6">
        <h2 className="text-sm font-bold text-foreground font-mono mb-4">📖 AÇIKLAMA</h2>
        <div className="space-y-4">
          <div className="bg-muted/30 rounded-lg p-4">
            <h3 className="text-xs font-bold text-foreground mb-2">Su Borusu Analojisi</h3>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li>🔵 <strong>Gerilim (V)</strong> = Suyun basıncı. Ne kadar yüksekse akım o kadar çok akar.</li>
              <li>🟢 <strong>Akım (I)</strong> = Akan su miktarı. Gerilim artarsa veya direnç azalırsa artar.</li>
              <li>🔴 <strong>Direnç (R)</strong> = Borunun darlığı. Arttıkça akımı azaltır.</li>
            </ul>
          </div>

          <div className="bg-primary/5 rounded-lg p-4">
            <h3 className="text-xs font-bold text-foreground mb-2">🏗️ Asansörde Örnekler</h3>
            <ul className="space-y-1.5 text-[11px] text-muted-foreground">
              <li>• Motor sargı direnci: U1-U2 arası ~5Ω → 230V'da yaklaşık 46A başlangıç akımı</li>
              <li>• Kontaktör bobini: 24V besleme, ~500Ω direnç → 48mA akım çeker</li>
              <li>• Sigorta: 25A'dan fazla akım geçerse (direnç düşerse) eriyerek devreyi açar</li>
              <li>• PTC termistör: Soğukken 150Ω → sıcakken 3000Ω (direnç artınca akım azalır)</li>
            </ul>
          </div>

          <div className="bg-accent/10 rounded-lg p-4">
            <h3 className="text-xs font-bold text-foreground mb-2">🧮 Formül Üçgeni</h3>
            <div className="text-center font-mono text-sm text-foreground space-y-1">
              <div className="text-lg font-bold">V</div>
              <div className="border-t border-border pt-1">I × R</div>
            </div>
            <p className="text-[10px] text-muted-foreground mt-2 text-center">Bulmak istediğini kapat, kalan ikisinin işlemini yap</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════
// AC / DC
// ═══════════════════════════════════════
const ACDCSection = () => (
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <div className="industrial-panel p-6">
      <h2 className="text-sm font-bold text-foreground font-mono mb-4">〰️ AC (Alternatif Akım)</h2>
      <div className="space-y-4">
        <div className="bg-primary/5 rounded-lg p-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            AC akım yönünü <strong>sürekli değiştirir</strong>. Türkiye'de saniyede 50 kez yön değiştirir (50Hz).
          </p>
        </div>
        {/* Sine wave SVG */}
        <svg viewBox="0 0 300 100" className="w-full h-24 bg-muted/20 rounded-lg">
          <line x1="20" y1="50" x2="280" y2="50" stroke="hsl(var(--muted-foreground) / 0.2)" strokeWidth="1" />
          <path d="M 20,50 Q 55,10 90,50 Q 125,90 160,50 Q 195,10 230,50 Q 265,90 280,50"
            fill="none" stroke="hsl(var(--primary))" strokeWidth="2.5">
            <animate attributeName="stroke-dashoffset" from="0" to="-120" dur="1.5s" repeatCount="indefinite" />
          </path>
          <text x="150" y="15" textAnchor="middle" fill="hsl(var(--primary))" fontSize="9" fontFamily="monospace">50Hz — 20ms periyot</text>
          <text x="30" y="45" fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="monospace">+325V</text>
          <text x="30" y="65" fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="monospace">-325V</text>
        </svg>

        <div className="space-y-2">
          {['Şebeke elektriği (230V / 400V)', 'Motor besleme', 'Aydınlatma', 'Trafo ile gerilimi değiştirilebilir'].map((item, i) => (
            <div key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="w-2 h-2 rounded-full bg-primary" /> {item}
            </div>
          ))}
        </div>
      </div>
    </div>

    <div className="industrial-panel p-6">
      <h2 className="text-sm font-bold text-foreground font-mono mb-4">⎓ DC (Doğru Akım)</h2>
      <div className="space-y-4">
        <div className="bg-accent/10 rounded-lg p-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            DC akım <strong>hep aynı yönde</strong> akar. Pil, güneş paneli ve doğrultucu devreleri DC üretir.
          </p>
        </div>
        {/* DC line SVG */}
        <svg viewBox="0 0 300 100" className="w-full h-24 bg-muted/20 rounded-lg">
          <line x1="20" y1="70" x2="280" y2="70" stroke="hsl(var(--muted-foreground) / 0.2)" strokeWidth="1" />
          <line x1="20" y1="30" x2="280" y2="30" stroke="hsl(var(--accent))" strokeWidth="2.5" />
          <text x="150" y="22" textAnchor="middle" fill="hsl(var(--accent))" fontSize="9" fontFamily="monospace">Sabit 24V DC</text>
          <text x="30" y="78" fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="monospace">0V</text>
          <text x="30" y="28" fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="monospace">+24V</text>
        </svg>

        <div className="space-y-2">
          {['Kumanda gerilimi (24V DC)', 'PLC ve sensör besleme', 'Fren bobini', 'VVVF sürücü ara devresi (540V DC)', 'ARD kurtarıcı batarya'].map((item, i) => (
            <div key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="w-2 h-2 rounded-full bg-accent" /> {item}
            </div>
          ))}
        </div>
      </div>
    </div>

    {/* Comparison */}
    <div className="lg:col-span-2 industrial-panel p-6">
      <h2 className="text-sm font-bold text-foreground font-mono mb-4">📊 KARŞILAŞTIRMA</h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Yön', ac: 'Değişken', dc: 'Sabit' },
          { label: 'Trafo', ac: 'Kullanılabilir ✅', dc: 'Kullanılamaz ❌' },
          { label: 'İletim', ac: 'Uzak mesafe verimli', dc: 'Kısa mesafe' },
          { label: 'Asansörde', ac: 'Motor, aydınlatma', dc: 'Kumanda, PLC, sensör' },
        ].map((row, i) => (
          <div key={i} className="text-center">
            <div className="text-[9px] font-mono font-bold text-muted-foreground mb-2">{row.label.toUpperCase()}</div>
            <div className="text-[10px] text-primary font-bold mb-1">AC: {row.ac}</div>
            <div className="text-[10px] text-accent font-bold">DC: {row.dc}</div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// ═══════════════════════════════════════
// 3 FAZ
// ═══════════════════════════════════════
const ThreePhaseSection = () => (
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <div className="industrial-panel p-6">
      <h2 className="text-sm font-bold text-foreground font-mono mb-4">⚡ 3 FAZ SİSTEMİ</h2>
      <div className="space-y-4">
        <div className="bg-primary/5 rounded-lg p-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            3 fazlı sistemde <strong>120° faz farkıyla</strong> 3 ayrı AC gerilim üretilir. Motorlarda dönen manyetik alan oluşturmak için kullanılır.
          </p>
        </div>

        {/* 3 phase SVG */}
        <svg viewBox="0 0 300 120" className="w-full h-28 bg-muted/20 rounded-lg">
          <line x1="20" y1="60" x2="280" y2="60" stroke="hsl(var(--muted-foreground) / 0.15)" strokeWidth="1" />
          <path d="M 20,60 Q 40,20 60,60 Q 80,100 100,60 Q 120,20 140,60 Q 160,100 180,60 Q 200,20 220,60 Q 240,100 260,60 Q 280,20 280,60"
            fill="none" stroke="hsl(0 70% 50%)" strokeWidth="2" opacity="0.8" />
          <path d="M 33,60 Q 53,20 73,60 Q 93,100 113,60 Q 133,20 153,60 Q 173,100 193,60 Q 213,20 233,60 Q 253,100 273,60"
            fill="none" stroke="hsl(48 80% 50%)" strokeWidth="2" opacity="0.8" />
          <path d="M 46,60 Q 66,20 86,60 Q 106,100 126,60 Q 146,20 166,60 Q 186,100 206,60 Q 226,20 246,60 Q 266,100 280,60"
            fill="none" stroke="hsl(220 70% 55%)" strokeWidth="2" opacity="0.8" />
          <text x="270" y="45" fill="hsl(0 70% 50%)" fontSize="8" fontFamily="monospace" fontWeight="bold">L1</text>
          <text x="270" y="75" fill="hsl(48 80% 50%)" fontSize="8" fontFamily="monospace" fontWeight="bold">L2</text>
          <text x="270" y="105" fill="hsl(220 70% 55%)" fontSize="8" fontFamily="monospace" fontWeight="bold">L3</text>
        </svg>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-muted/30 rounded-lg p-3 text-center">
            <div className="text-xs font-mono font-bold text-muted-foreground mb-1">FAZ-NÖTR</div>
            <div className="text-xl font-bold text-foreground font-mono">230V</div>
          </div>
          <div className="bg-muted/30 rounded-lg p-3 text-center">
            <div className="text-xs font-mono font-bold text-muted-foreground mb-1">FAZ-FAZ</div>
            <div className="text-xl font-bold text-foreground font-mono">400V</div>
          </div>
        </div>

        <div className="bg-accent/10 rounded-lg p-3 text-center">
          <div className="text-xs font-mono text-muted-foreground mb-1">İLİŞKİ</div>
          <div className="text-sm font-bold text-foreground font-mono">V<sub>faz-faz</sub> = V<sub>faz-nötr</sub> × √3</div>
          <div className="text-[10px] text-muted-foreground mt-1">400V = 230V × 1.732</div>
        </div>
      </div>
    </div>

    <div className="industrial-panel p-6">
      <h2 className="text-sm font-bold text-foreground font-mono mb-4">🔌 KABLO RENKLERİ & BAĞLANTI</h2>
      <div className="space-y-3">
        {[
          { label: 'L1 (R Fazı)', color: 'hsl(25 70% 40%)', colorName: 'KAHVERENGİ', desc: 'Birinci faz — ana güç hattı' },
          { label: 'L2 (S Fazı)', color: 'hsl(0 0% 15%)', colorName: 'SİYAH', desc: 'İkinci faz — 120° gecikme ile' },
          { label: 'L3 (T Fazı)', color: 'hsl(0 0% 55%)', colorName: 'GRİ', desc: 'Üçüncü faz — 240° gecikme ile' },
          { label: 'N (Nötr)', color: 'hsl(210 80% 50%)', colorName: 'MAVİ', desc: 'Dönüş hattı — yıldız noktası' },
          { label: 'PE (Toprak)', color: 'hsl(80 70% 40%)', colorName: 'SARI-YEŞİL', desc: 'Koruma topraklama — güvenlik' },
        ].map(item => (
          <div key={item.label} className="flex items-center gap-3 p-3 rounded-lg border border-border">
            <div className="w-8 h-4 rounded" style={{ backgroundColor: item.color }} />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-foreground">{item.label}</span>
                <span className="text-[9px] font-mono text-muted-foreground">{item.colorName}</span>
              </div>
              <p className="text-[10px] text-muted-foreground">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 bg-destructive/5 rounded-lg p-3 border border-destructive/10">
        <div className="text-xs font-bold text-destructive mb-1">⚠️ Faz Sırası Önemli!</div>
        <p className="text-[10px] text-muted-foreground">
          Yanlış faz sırası motorun <strong>ters dönmesine</strong> neden olur. Asansörde bu kabinin yukarı yerine aşağı gitmesi demektir!
        </p>
      </div>
    </div>
  </div>
);

// ═══════════════════════════════════════
// GÜÇ HESABI
// ═══════════════════════════════════════
const PowerSection = () => {
  const [power, setPower] = useState('');
  const [voltageP, setVoltageP] = useState('400');
  const [cosfi, setCosfi] = useState('0.85');
  const [result, setResult] = useState<string | null>(null);

  const calculate = () => {
    const p = parseFloat(power) * 1000; // kW to W
    const v = parseFloat(voltageP);
    const cf = parseFloat(cosfi);
    if (isNaN(p) || isNaN(v) || isNaN(cf)) return;
    const i = p / (Math.sqrt(3) * v * cf);
    setResult(i.toFixed(1));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="industrial-panel p-6">
        <h2 className="text-sm font-bold text-foreground font-mono mb-4">💡 GÜÇ FORMÜLÜ</h2>
        <div className="space-y-4">
          <div className="bg-primary/5 rounded-lg p-4 text-center">
            <div className="text-xl font-bold text-foreground font-mono mb-1">P = √3 × V × I × cosφ</div>
            <p className="text-xs text-muted-foreground">3 Fazlı Güç Formülü</p>
          </div>

          <div className="space-y-3">
            <div className="rounded-lg p-3 border border-border">
              <span className="text-xs font-bold text-foreground">P (Güç) — kW</span>
              <Input type="number" value={power} onChange={e => setPower(e.target.value)} placeholder="Ör: 7.5" className="h-8 text-sm font-mono mt-1" />
            </div>
            <div className="rounded-lg p-3 border border-border">
              <span className="text-xs font-bold text-foreground">V (Gerilim) — Volt</span>
              <Input type="number" value={voltageP} onChange={e => setVoltageP(e.target.value)} className="h-8 text-sm font-mono mt-1" />
            </div>
            <div className="rounded-lg p-3 border border-border">
              <span className="text-xs font-bold text-foreground">cosφ (Güç Faktörü)</span>
              <Input type="number" value={cosfi} onChange={e => setCosfi(e.target.value)} className="h-8 text-sm font-mono mt-1" />
              <p className="text-[10px] text-muted-foreground mt-1">Asansör motorları genelde 0.80-0.85 arası</p>
            </div>
          </div>

          <button onClick={calculate} className="w-full px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold">
            Akımı Hesapla (I = ?)
          </button>

          {result && (
            <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="bg-primary/10 rounded-lg p-4 text-center">
              <div className="text-[10px] font-mono text-muted-foreground">Motor Nominal Akımı</div>
              <div className="text-3xl font-bold text-primary font-mono">{result} A</div>
              <p className="text-[10px] text-muted-foreground mt-1">Termik röleyi bu değere göre ayarlayın</p>
            </motion.div>
          )}
        </div>
      </div>

      <div className="industrial-panel p-6">
        <h2 className="text-sm font-bold text-foreground font-mono mb-4">🏗️ ASANSÖR MOTOR GÜÇLERİ</h2>
        <div className="space-y-3">
          {[
            { kw: '3.7', usage: '6 kişilik, 8 kat, 1 m/s', current: '~7A' },
            { kw: '5.5', usage: '8 kişilik, 10 kat, 1 m/s', current: '~10A' },
            { kw: '7.5', usage: '10 kişilik, 15 kat, 1.6 m/s', current: '~14A' },
            { kw: '11', usage: '13 kişilik, 20 kat, 2 m/s', current: '~20A' },
            { kw: '15', usage: '1000kg yük, 2.5 m/s', current: '~27A' },
            { kw: '22', usage: '1600kg yük, 3 m/s', current: '~40A' },
          ].map((m, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-lg border border-border">
              <div className="text-center min-w-[50px]">
                <div className="text-sm font-bold text-foreground font-mono">{m.kw}kW</div>
              </div>
              <div className="flex-1">
                <p className="text-[11px] text-muted-foreground">{m.usage}</p>
              </div>
              <span className="text-xs font-mono text-primary font-bold">{m.current}</span>
            </div>
          ))}
        </div>

        <div className="mt-4 bg-accent/10 rounded-lg p-3">
          <p className="text-[10px] text-muted-foreground">
            💡 <strong>cosφ nedir?</strong> Motorun aldığı gücün ne kadarını işe çevirdiğini gösterir. 
            cosφ=1 ideal, cosφ=0.85 tipik motor. Düşük cosφ = daha fazla akım çekilir.
          </p>
        </div>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════
// QUIZ
// ═══════════════════════════════════════
const QuizSection = () => {
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);

  const q = quizQuestions[currentQ];
  const answered = answers[currentQ] !== undefined;
  const isCorrect = answered && answers[currentQ] === q.correctIndex;

  const handleAnswer = (idx: number) => {
    if (answered) return;
    setAnswers(prev => ({ ...prev, [currentQ]: idx }));
  };

  const score = Object.entries(answers).filter(([i, a]) => quizQuestions[parseInt(i)].correctIndex === a).length;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="industrial-panel p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-foreground font-mono">📝 MİNİ SINAV</h2>
          <span className="text-xs font-mono text-muted-foreground">{currentQ + 1} / {quizQuestions.length}</span>
        </div>

        {/* Progress */}
        <div className="flex gap-1 mb-6">
          {quizQuestions.map((_, i) => (
            <div key={i} className={`flex-1 h-1.5 rounded-full ${
              answers[i] !== undefined
                ? quizQuestions[i].correctIndex === answers[i] ? 'bg-primary' : 'bg-destructive'
                : i === currentQ ? 'bg-accent' : 'bg-secondary'
            }`} />
          ))}
        </div>

        {!showResults ? (
          <>
            <h3 className="text-lg font-bold text-foreground mb-4">{q.question}</h3>
            <div className="space-y-2">
              {q.options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => handleAnswer(i)}
                  disabled={answered}
                  className={`w-full text-left p-3 rounded-lg border transition-all ${
                    answered && i === q.correctIndex ? 'border-primary bg-primary/10' :
                    answered && i === answers[currentQ] && i !== q.correctIndex ? 'border-destructive bg-destructive/10' :
                    !answered ? 'border-border hover:border-primary/30 cursor-pointer' : 'border-border opacity-50'
                  }`}
                >
                  <span className="text-sm text-foreground">{opt}</span>
                  {answered && i === q.correctIndex && <CheckCircle2 className="w-4 h-4 text-primary inline ml-2" />}
                  {answered && i === answers[currentQ] && i !== q.correctIndex && <XCircle className="w-4 h-4 text-destructive inline ml-2" />}
                </button>
              ))}
            </div>

            {answered && (
              <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                className={`mt-4 p-3 rounded-lg ${isCorrect ? 'bg-primary/10 border border-primary/20' : 'bg-destructive/10 border border-destructive/20'}`}>
                <p className="text-xs text-muted-foreground">{q.explanation}</p>
              </motion.div>
            )}

            <div className="flex items-center justify-between mt-6">
              <button
                onClick={() => setCurrentQ(c => Math.max(0, c - 1))}
                disabled={currentQ === 0}
                className="text-xs text-muted-foreground disabled:opacity-30"
              >
                ← Önceki
              </button>
              {currentQ < quizQuestions.length - 1 ? (
                <button
                  onClick={() => setCurrentQ(c => c + 1)}
                  className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold"
                >
                  Sonraki <ChevronRight className="w-3 h-3 inline" />
                </button>
              ) : answered ? (
                <button
                  onClick={() => setShowResults(true)}
                  className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold"
                >
                  Sonuçları Gör
                </button>
              ) : null}
            </div>
          </>
        ) : (
          <div className="text-center py-6">
            <div className="text-5xl mb-4">{score >= 6 ? '🏆' : score >= 4 ? '👍' : '📚'}</div>
            <div className="text-2xl font-bold text-foreground font-mono">{score} / {quizQuestions.length}</div>
            <p className="text-sm text-muted-foreground mt-2">
              {score >= 6 ? 'Harika! Temel elektrik bilgin çok iyi!' :
               score >= 4 ? 'İyi gidiyorsun! Biraz daha pratik yap.' :
               'Konuları tekrar gözden geçirmeni öneririm.'}
            </p>
            <button
              onClick={() => { setCurrentQ(0); setAnswers({}); setShowResults(false); }}
              className="mt-4 px-6 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-bold"
            >
              <RotateCcw className="w-3 h-3 inline mr-1" /> Tekrar Dene
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ElectricalBasics;
