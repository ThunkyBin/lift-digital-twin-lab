import Header from '@/components/layout/Header';
import ModuleCompleteButton from '@/components/progress/ModuleCompleteButton';
import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, RotateCcw, ChevronRight, Zap, Cable, GripVertical, ArrowRight, Trophy, BookOpen, AlertTriangle, HelpCircle } from 'lucide-react';
import TutorialOverlay, { type TutorialStep } from '@/components/builder/TutorialOverlay';
import ErrorScenarioPanel, { type ErrorScenario } from '@/components/builder/ErrorScenarioPanel';

// ═══════════════════════════════════════
// TYPES
// ═══════════════════════════════════════
interface PanelSlot {
  id: string;
  label: string;
  labelEn: string;
  x: number;
  y: number;
  w: number;
  h: number;
  acceptTypes: string[];
  placed?: string | null;
}

interface DragItem {
  id: string;
  type: string;
  label: string;
  labelEn: string;
  icon: string;
  description: string;
  rating?: string;
}

interface WireConnection {
  id: string;
  from: string;
  to: string;
  label: string;
  color: string;
  connected: boolean;
}

interface BuildLevel {
  id: string;
  title: string;
  description: string;
  icon: string;
  slots: PanelSlot[];
  components: DragItem[];
  wires: WireConnection[];
  tips: string[];
  tutorialSteps: TutorialStep[];
  errorScenarios: ErrorScenario[];
}

// ═══════════════════════════════════════
// LEVEL DATA
// ═══════════════════════════════════════
const levels: BuildLevel[] = [
  {
    id: 'level-1',
    title: 'Güç Dağıtımı',
    description: 'Ana şalter, sigortalar ve trafoyu doğru sıraya monte et',
    icon: '⚡',
    slots: [
      { id: 's-q1', label: 'Ana Şalter Yuvası', labelEn: 'Main Switch', x: 50, y: 80, w: 80, h: 100, acceptTypes: ['breaker'] },
      { id: 's-f1', label: 'Sigorta 1', labelEn: 'Fuse 1', x: 150, y: 85, w: 35, h: 95, acceptTypes: ['fuse'] },
      { id: 's-f2', label: 'Sigorta 2', labelEn: 'Fuse 2', x: 195, y: 85, w: 35, h: 95, acceptTypes: ['fuse'] },
      { id: 's-f3', label: 'Sigorta 3', labelEn: 'Fuse 3', x: 240, y: 85, w: 35, h: 95, acceptTypes: ['fuse'] },
      { id: 's-spd', label: 'Parafudr', labelEn: 'SPD', x: 295, y: 80, w: 60, h: 100, acceptTypes: ['surge'] },
      { id: 's-tr1', label: 'Trafo', labelEn: 'Transformer', x: 375, y: 80, w: 80, h: 100, acceptTypes: ['transformer'] },
    ],
    components: [
      { id: 'c-q1', type: 'breaker', label: 'Ana Şalter', labelEn: 'Main Switch', icon: '🔌', description: 'Panoya giren 3 fazlı gücü açıp kapatır.', rating: '3×63A' },
      { id: 'c-f1', type: 'fuse', label: 'Sigorta L1', labelEn: 'Fuse L1', icon: '🔧', description: 'L1 fazını aşırı akımdan korur.', rating: '25A gG' },
      { id: 'c-f2', type: 'fuse', label: 'Sigorta L2', labelEn: 'Fuse L2', icon: '🔧', description: 'L2 fazını aşırı akımdan korur.', rating: '25A gG' },
      { id: 'c-f3', type: 'fuse', label: 'Sigorta L3', labelEn: 'Fuse L3', icon: '🔧', description: 'L3 fazını aşırı akımdan korur.', rating: '25A gG' },
      { id: 'c-spd', type: 'surge', label: 'Parafudr', labelEn: 'SPD', icon: '⚡', description: 'Yıldırım ve aşırı gerilimden korur.', rating: 'Type 2' },
      { id: 'c-tr1', type: 'transformer', label: 'Trafo', labelEn: 'Transformer', icon: '🔋', description: '400V AC\'yi 24V DC kumanda gerilimine düşürür.', rating: '400/24V' },
    ],
    wires: [
      { id: 'w1', from: 'c-q1', to: 'c-f1', label: 'L1 Faz', color: 'hsl(0 70% 50%)', connected: false },
      { id: 'w2', from: 'c-q1', to: 'c-f2', label: 'L2 Faz', color: 'hsl(48 80% 50%)', connected: false },
      { id: 'w3', from: 'c-q1', to: 'c-f3', label: 'L3 Faz', color: 'hsl(220 70% 55%)', connected: false },
      { id: 'w4', from: 'c-f1', to: 'c-tr1', label: 'Trafo Besleme', color: 'hsl(0 70% 50%)', connected: false },
    ],
    tips: [
      'Ana şalter daima ilk sıraya monte edilir',
      'Sigortalar fazlara göre L1, L2, L3 sırasıyla dizilir',
      'Parafudr sigortalardan sonra, trafodan önce gelir',
      'Trafo 400V AC\'yi 24V DC\'ye dönüştürür',
    ],
    tutorialSteps: [
      { title: 'Hoş geldin! 👋', description: 'Bu bölümde asansör panosunun güç dağıtım kısmını kuracaksın. Soldan elemanları sürükleyip sağdaki yuvalara bırakacaksın.', icon: '📍' },
      { title: 'Elemanı Sürükle', description: 'Sol panelden bir elemanın üzerine tıklayıp basılı tut, sonra sağdaki DIN ray üzerindeki uygun yuvaya sürükle.', icon: '✋' },
      { title: 'Doğru Sıra Önemli', description: 'Ana şalter en sola, sigortalar ortaya, parafudr ve trafo sağa gelir. Yanlış yere bırakırsan eleman yerleşmez.', icon: '📐' },
      { title: 'Kablolama Aşaması', description: 'Tüm elemanlar yerleşince "Kablolama" aşamasına geçersin. İki elemanı sırayla tıklayarak kablo çekersin.', icon: '🔌' },
    ],
    errorScenarios: [
      { id: 'e1', title: 'Sigortasız Besleme', icon: '💥', description: 'Ana şalterden doğrudan trafoya kablo çekilirse ne olur?', wrongAction: 'Sigortaları atlayıp şalterden trafoya bağlamak', consequence: 'Aşırı akımda koruma yok! Trafo yanar, kablolar erir, yangın riski!', explanation: 'Her fazda mutlaka sigorta olmalı. Sigorta, aşırı akımda eriyerek devreyi açar ve cihazları korur.', severity: 'critical' },
      { id: 'e2', title: 'Yanlış Sigorta Boyutu', icon: '🔥', description: '25A yerine 100A sigorta takılırsa ne olur?', wrongAction: '25A sigorta yerine 100A sigorta takmak', consequence: 'Kablo 25A taşır ama sigorta 100A\'da atar — kablo ısınır ve erir!', explanation: 'Sigorta değeri kablo kesitine uygun seçilmeli. 2.5mm² kablo max 25A taşır.', severity: 'high' },
      { id: 'e3', title: 'Parafudr Unutulursa', icon: '⚡', description: 'Parafudr takılmadan pano çalıştırılırsa ne olur?', wrongAction: 'SPD (parafudr) olmadan panoya enerji vermek', consequence: 'İlk yıldırımda veya şebeke darbisinde VVVF sürücü ve PLC yanar!', explanation: 'Parafudr (SPD) aşırı gerilimi toprağa aktararak elektronik cihazları korur.', severity: 'medium' },
    ],
  },
  {
    id: 'level-2',
    title: 'Motor Kontrol',
    description: 'Kontaktörler, termik röle ve VVVF sürücüyü monte et',
    icon: '⚙️',
    slots: [
      { id: 's-km1', label: 'Ana Kontaktör', labelEn: 'Main Contactor', x: 50, y: 80, w: 80, h: 100, acceptTypes: ['contactor'] },
      { id: 's-km2', label: 'Yukarı Kontaktör', labelEn: 'Up Contactor', x: 150, y: 80, w: 80, h: 100, acceptTypes: ['contactor'] },
      { id: 's-km3', label: 'Aşağı Kontaktör', labelEn: 'Down Contactor', x: 250, y: 80, w: 80, h: 100, acceptTypes: ['contactor'] },
      { id: 's-ol1', label: 'Termik Röle', labelEn: 'Thermal Overload', x: 350, y: 85, w: 65, h: 95, acceptTypes: ['relay'] },
      { id: 's-vfd', label: 'VVVF Sürücü', labelEn: 'VFD', x: 435, y: 70, w: 120, h: 130, acceptTypes: ['drive'] },
    ],
    components: [
      { id: 'c-km1', type: 'contactor', label: 'Ana Kontaktör', labelEn: 'KM1 - Main', icon: '🔘', description: 'Motor güç hattını açar/kapar.', rating: 'LC1-D25' },
      { id: 'c-km2', type: 'contactor', label: 'Yukarı Kontaktör', labelEn: 'KM2 - Up', icon: '⬆️', description: 'Motor yön kontrolü — yukarı hareket.', rating: 'LC1-D18' },
      { id: 'c-km3', type: 'contactor', label: 'Aşağı Kontaktör', labelEn: 'KM3 - Down', icon: '⬇️', description: 'Motor yön kontrolü — aşağı hareket.', rating: 'LC1-D18' },
      { id: 'c-ol1', type: 'relay', label: 'Termik Röle', labelEn: 'OL1 - Thermal', icon: '🌡️', description: 'Motoru aşırı akımdan korur.', rating: '12-18A' },
      { id: 'c-vfd', type: 'drive', label: 'VVVF Sürücü', labelEn: 'VFD Drive', icon: '📊', description: 'Motor hızını frekans değiştirerek kontrol eder.', rating: '7.5kW' },
    ],
    wires: [
      { id: 'w1', from: 'c-km1', to: 'c-km2', label: 'Yukarı Güç', color: 'hsl(0 70% 50%)', connected: false },
      { id: 'w2', from: 'c-km1', to: 'c-km3', label: 'Aşağı Güç', color: 'hsl(0 70% 50%)', connected: false },
      { id: 'w3', from: 'c-km2', to: 'c-ol1', label: 'Motor Besleme', color: 'hsl(0 70% 50%)', connected: false },
      { id: 'w4', from: 'c-ol1', to: 'c-vfd', label: 'Sürücü Besleme', color: 'hsl(0 70% 50%)', connected: false },
    ],
    tips: [
      'Ana kontaktör (KM1) emniyet zinciriyle kontrol edilir',
      'Yukarı ve aşağı kontaktörler aynı anda çekilemez (interlock)',
      'Termik röle motorun nominal akımına göre ayarlanır',
      'VVVF sürücü frekans ve voltajı birlikte değiştirir',
    ],
    tutorialSteps: [
      { title: 'Motor Kontrol 🏗️', description: 'Bu seviyede motorun güç ve yön kontrolünü sağlayan kontaktörleri, termik röleyi ve VVVF sürücüyü monte edeceksin.', icon: '⚙️' },
      { title: 'Kontaktör Nedir?', description: 'Kontaktör, elektromanyetik bir anahtardır. Bobinine gerilim verilince kontakları kapanır ve motor güç alır. Bobinden gerilim kesilince açılır.', icon: '🔘' },
      { title: 'Yön Kilitleme (Interlock)', description: 'Yukarı ve aşağı kontaktörler asla aynı anda çekilemez! Bu durum kısa devreye neden olur. Elektriksel ve mekanik kilitleme yapılır.', icon: '🔒' },
    ],
    errorScenarios: [
      { id: 'e4', title: 'Interlock Arızası', icon: '💥', description: 'İki yön kontaktörü aynı anda çekilirse ne olur?', wrongAction: 'KM2 ve KM3 kontaktörlerinin aynı anda çekmesi', consequence: 'İki faz kısa devre! Motor sargıları yanar, sigortalar atar, VVVF sürücü hasar görür.', explanation: 'Mekanik interlock + elektriksel kilitleme devreleri kullanılır. KM2 çekerken KM3 bobini kesilir.', severity: 'critical' },
      { id: 'e5', title: 'Termik Röle Bypassı', icon: '🔥', description: 'Termik röle sürekli atıyor diye devre dışı bırakılırsa?', wrongAction: 'Termik röleyi köprüleyerek devre dışı bırakmak', consequence: 'Motor aşırı ısınır → izolasyon bozulur → sargılar yanar → motor çöpe gider!', explanation: 'Termik röle motoru korur. Sürekli atıyorsa motor yükü, rulman veya bağlantı kontrol edilmeli.', severity: 'critical' },
    ],
  },
  {
    id: 'level-3',
    title: 'Kumanda & Güvenlik',
    description: 'PLC, emniyet rölesi ve yardımcı elemanları monte et',
    icon: '🛡️',
    slots: [
      { id: 's-plc', label: 'Kumanda Kartı', labelEn: 'PLC / Main Board', x: 50, y: 80, w: 140, h: 110, acceptTypes: ['plc'] },
      { id: 's-k1', label: 'Emniyet Rölesi', labelEn: 'Safety Relay', x: 210, y: 85, w: 55, h: 95, acceptTypes: ['safety-relay'] },
      { id: 's-tmr1', label: 'Kapı Zamanlayıcı', labelEn: 'Door Timer', x: 285, y: 85, w: 50, h: 95, acceptTypes: ['timer'] },
      { id: 's-ard', label: 'Kurtarıcı (ARD)', labelEn: 'Rescue Device', x: 355, y: 80, w: 70, h: 110, acceptTypes: ['ard'] },
      { id: 's-enc', label: 'Encoder Kartı', labelEn: 'Encoder Card', x: 445, y: 85, w: 90, h: 80, acceptTypes: ['encoder'] },
    ],
    components: [
      { id: 'c-plc', type: 'plc', label: 'Kumanda Kartı', labelEn: 'PLC', icon: '🧠', description: 'Asansörün beyni — tüm kararları verir.', rating: 'ARKEL ARL-300' },
      { id: 'c-k1', type: 'safety-relay', label: 'Emniyet Rölesi', labelEn: 'Safety Relay', icon: '🛡️', description: 'Emniyet zincirindeki cihaz açılınca sistemi durdurur.', rating: 'Pilz PNOZ X3' },
      { id: 'c-tmr1', type: 'timer', label: 'Kapı Zamanlayıcı', labelEn: 'Door Timer', icon: '⏱️', description: 'Kapının ne kadar süre açık kalacağını belirler.', rating: '0-30s' },
      { id: 'c-ard', type: 'ard', label: 'Kurtarıcı', labelEn: 'ARD', icon: '🆘', description: 'Elektrik kesilince kabini en yakın kata taşır.', rating: '24V/7Ah' },
      { id: 'c-enc', type: 'encoder', label: 'Encoder Kartı', labelEn: 'Encoder', icon: '📡', description: 'Motor dönüş hızını ve konumunu ölçer.', rating: 'SinCos 1Vpp' },
    ],
    wires: [
      { id: 'w1', from: 'c-plc', to: 'c-k1', label: 'Emniyet Zinciri', color: 'hsl(142 60% 45%)', connected: false },
      { id: 'w2', from: 'c-plc', to: 'c-tmr1', label: 'Kapı Kontrol', color: 'hsl(200 60% 50%)', connected: false },
      { id: 'w3', from: 'c-ard', to: 'c-plc', label: 'Kurtarma Sinyali', color: 'hsl(48 80% 50%)', connected: false },
      { id: 'w4', from: 'c-enc', to: 'c-plc', label: 'Hız Geri Bildirim', color: 'hsl(270 50% 55%)', connected: false },
    ],
    tips: [
      'PLC tüm giriş/çıkışları işler ve kontaktörlere komut verir',
      'Emniyet rölesi "fail-safe" çalışır — enerji kesilirse durur',
      'ARD kurtarıcı bataryalı çalışır, elektrik kesintisinde devreye girer',
      'Encoder motor hızını 1024 puls/devir hassasiyetle ölçer',
    ],
    tutorialSteps: [
      { title: 'Kumanda & Güvenlik 🛡️', description: 'Son seviye! Asansörün beynini (PLC), emniyet sistemlerini ve yardımcı cihazları monte edeceksin.', icon: '🛡️' },
      { title: 'Emniyet Zinciri', description: 'Emniyet rölesi seri bağlı bir zincir oluşturur. Zincirdeki herhangi bir eleman açılırsa (kapı, regülatör, tampon) asansör DURUR.', icon: '⛓️' },
    ],
    errorScenarios: [
      { id: 'e6', title: 'Emniyet Zinciri Bypass', icon: '☠️', description: 'Emniyet zinciri sürekli düşüyor diye köprülenirse?', wrongAction: 'Emniyet rölesi kontaklarını köprüleyerek bypass etmek', consequence: 'CAN GÜVENLİĞİ TEHLİKESİ! Kapılar açıkken hareket, regülatör çalışmaz, tampon koruması yok!', explanation: 'Emniyet zinciri ASLA bypass edilmez. Düşüyorsa sebebi bulunup onarılmalıdır.', severity: 'critical' },
      { id: 'e7', title: 'ARD Bataryası Boş', icon: '🔋', description: 'ARD kurtarıcının bataryası şarj edilmezse?', wrongAction: 'ARD bataryasını kontrol etmemek', consequence: 'Elektrik kesintisinde yolcular kabinde mahsur kalır! Kurtarma yapılamaz.', explanation: 'ARD batarya gerilimi ayda bir kontrol edilmeli. 24V altına düştüyse batarya değişmeli.', severity: 'high' },
    ],
  },
];

// ═══════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════
const PanelBuilder = () => {
  const [currentLevel, setCurrentLevel] = useState(0);
  const [phase, setPhase] = useState<'mount' | 'wire' | 'complete'>('mount');
  const [placements, setPlacements] = useState<Record<string, string | null>>({});
  const [wireConnections, setWireConnections] = useState<Record<string, boolean>>({});
  const [draggingItem, setDraggingItem] = useState<string | null>(null);
  const [wireStart, setWireStart] = useState<string | null>(null);
  const [showTips, setShowTips] = useState(true);
  const [completedLevels, setCompletedLevels] = useState<Set<string>>(new Set());
  const [showTutorial, setShowTutorial] = useState(true);
  const [tutorialStep, setTutorialStep] = useState(0);
  const [showErrors, setShowErrors] = useState(false);
  const [wrongPlacement, setWrongPlacement] = useState<string | null>(null);

  const level = levels[currentLevel];

  const placedComponents = useMemo(() => {
    return new Set(Object.values(placements).filter(Boolean));
  }, [placements]);

  const availableComponents = level.components.filter(c => !placedComponents.has(c.id));

  const allSlotsFilled = level.slots.every(s => placements[s.id]);
  const allWiresConnected = level.wires.every(w => wireConnections[w.id]);

  const checkMountCorrect = () => {
    return level.slots.every(s => {
      const placedId = placements[s.id];
      if (!placedId) return false;
      const comp = level.components.find(c => c.id === placedId);
      return comp && s.acceptTypes.includes(comp.type);
    });
  };

  const handleDrop = (slotId: string) => {
    if (!draggingItem) return;
    const comp = level.components.find(c => c.id === draggingItem);
    const slot = level.slots.find(s => s.id === slotId);
    if (!comp || !slot) return;

    if (slot.acceptTypes.includes(comp.type)) {
      setPlacements(prev => ({ ...prev, [slotId]: comp.id }));
      setWrongPlacement(null);
    } else {
      // Wrong placement feedback
      setWrongPlacement(slotId);
      setTimeout(() => setWrongPlacement(null), 1500);
    }
    setDraggingItem(null);
  };

  const handleWireClick = (componentId: string) => {
    if (phase !== 'wire') return;
    if (!wireStart) {
      setWireStart(componentId);
    } else {
      const matchingWire = level.wires.find(w =>
        (w.from === wireStart && w.to === componentId) ||
        (w.to === wireStart && w.from === componentId)
      );
      if (matchingWire) {
        setWireConnections(prev => ({ ...prev, [matchingWire.id]: true }));
      }
      setWireStart(null);
    }
  };

  const handleReset = () => {
    setPlacements({});
    setWireConnections({});
    setPhase('mount');
    setWireStart(null);
    setWrongPlacement(null);
  };

  const handleNextPhase = () => {
    if (phase === 'mount' && allSlotsFilled && checkMountCorrect()) {
      setPhase('wire');
    } else if (phase === 'wire' && allWiresConnected) {
      setPhase('complete');
      setCompletedLevels(prev => new Set([...prev, level.id]));
    }
  };

  const handleNextLevel = () => {
    if (currentLevel < levels.length - 1) {
      setCurrentLevel(currentLevel + 1);
      handleReset();
      setShowTutorial(true);
      setTutorialStep(0);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="pt-14 px-6 py-8 max-w-6xl mx-auto">
        {/* Title */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
            <Cable className="w-6 h-6 text-primary" />
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-foreground">Pano Kur — Adım Adım</h1>
            <p className="text-sm text-muted-foreground">Elemanları sürükle, doğru yere monte et, sonra kabloları bağla</p>
          </div>
          <div className="flex items-center gap-2">
            <ModuleCompleteButton moduleId="builder" />
            <button
              onClick={() => { setShowTutorial(true); setTutorialStep(0); }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-mono hover:bg-primary/20 transition-colors"
            >
              <HelpCircle className="w-3 h-3" /> Rehber
            </button>
            <button
              onClick={() => setShowErrors(!showErrors)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                showErrors ? 'bg-destructive/20 text-destructive' : 'bg-secondary text-muted-foreground hover:text-foreground'
              }`}
            >
              <AlertTriangle className="w-3 h-3" /> Hatalar
            </button>
          </div>
        </div>

        {/* Level selector */}
        <div className="flex items-center gap-3 mb-6">
          {levels.map((lvl, i) => (
            <button
              key={lvl.id}
              onClick={() => { setCurrentLevel(i); handleReset(); setShowTutorial(true); setTutorialStep(0); }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-mono transition-colors ${
                i === currentLevel
                  ? 'bg-primary text-primary-foreground font-bold'
                  : completedLevels.has(lvl.id)
                  ? 'bg-primary/10 text-primary'
                  : 'bg-secondary text-muted-foreground hover:text-foreground'
              }`}
            >
              <span>{lvl.icon}</span>
              <span>{lvl.title}</span>
              {completedLevels.has(lvl.id) && <CheckCircle2 className="w-4 h-4" />}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Component inventory */}
          <div className="lg:col-span-1 space-y-4">
            <div className="industrial-panel p-4 sticky top-20">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-foreground font-mono">
                  {phase === 'mount' ? '📦 ELEMANLAR' : phase === 'wire' ? '🔌 KABLOLAMA' : '✅ TAMAMLANDI'}
                </h2>
                <button onClick={handleReset} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
                  <RotateCcw className="w-3 h-3" /> Sıfırla
                </button>
              </div>

              {phase === 'mount' && (
                <div className="space-y-2">
                  {availableComponents.map(comp => (
                    <motion.div
                      key={comp.id}
                      draggable
                      onDragStart={() => setDraggingItem(comp.id)}
                      onDragEnd={() => setDraggingItem(null)}
                      className={`p-3 rounded-lg border border-border bg-card cursor-grab active:cursor-grabbing hover:border-primary/40 transition-colors ${
                        draggingItem === comp.id ? 'opacity-50 border-primary' : ''
                      }`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <GripVertical className="w-3 h-3 text-muted-foreground" />
                        <span className="text-lg">{comp.icon}</span>
                        <span className="text-xs font-bold text-foreground">{comp.label}</span>
                        {comp.rating && <span className="text-[9px] font-mono text-muted-foreground ml-auto">{comp.rating}</span>}
                      </div>
                      <p className="text-[10px] text-muted-foreground pl-8">{comp.description}</p>
                    </motion.div>
                  ))}

                  {availableComponents.length === 0 && (
                    <div className="text-center py-4">
                      <CheckCircle2 className="w-8 h-8 text-primary mx-auto mb-2" />
                      <p className="text-xs text-muted-foreground">Tüm elemanlar yerleştirildi!</p>
                      <button
                        onClick={handleNextPhase}
                        disabled={!checkMountCorrect()}
                        className="mt-3 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold disabled:opacity-40"
                      >
                        Kablolama Aşamasına Geç <ArrowRight className="w-3 h-3 inline ml-1" />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {phase === 'wire' && (
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground mb-3">
                    Bağlamak istediğin iki elemanı sırayla tıkla. Kablo otomatik çekilecek.
                  </p>
                  {level.wires.map(wire => (
                    <div key={wire.id} className={`flex items-center gap-2 p-2 rounded text-xs font-mono ${
                      wireConnections[wire.id] ? 'bg-primary/10 text-primary' : 'bg-secondary text-muted-foreground'
                    }`}>
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: wire.color }} />
                      <span>{wire.label}</span>
                      <span className="ml-auto">{wireConnections[wire.id] ? '✅' : '⬜'}</span>
                    </div>
                  ))}
                  {allWiresConnected && (
                    <button
                      onClick={handleNextPhase}
                      className="w-full mt-3 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold"
                    >
                      Tamamla <CheckCircle2 className="w-3 h-3 inline ml-1" />
                    </button>
                  )}
                </div>
              )}

              {phase === 'complete' && (
                <div className="text-center py-6">
                  <Trophy className="w-12 h-12 text-primary mx-auto mb-3" />
                  <h3 className="text-lg font-bold text-foreground mb-2">Tebrikler!</h3>
                  <p className="text-xs text-muted-foreground mb-4">{level.title} bölümünü başarıyla tamamladın.</p>
                  {currentLevel < levels.length - 1 && (
                    <button onClick={handleNextLevel} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-bold">
                      Sonraki: {levels[currentLevel + 1].title} <ChevronRight className="w-4 h-4 inline" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Tips */}
            {showTips && phase !== 'complete' && (
              <div className="industrial-panel p-4">
                <div className="flex items-center gap-2 mb-2">
                  <BookOpen className="w-4 h-4 text-accent" />
                  <h3 className="text-xs font-bold text-foreground font-mono">İPUÇLARI</h3>
                </div>
                <ul className="space-y-1.5">
                  {level.tips.map((tip, i) => (
                    <li key={i} className="text-[10px] text-muted-foreground flex items-start gap-1.5">
                      <span className="text-accent mt-0.5">💡</span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Error Scenarios */}
            {showErrors && (
              <ErrorScenarioPanel
                scenarios={level.errorScenarios}
                onClose={() => setShowErrors(false)}
              />
            )}
          </div>

          {/* Right: Build area */}
          <div className="lg:col-span-2">
            <div className="industrial-panel p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-sm font-bold text-foreground font-mono">{level.icon} {level.title.toUpperCase()}</h2>
                  <p className="text-[10px] text-muted-foreground">{level.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-mono px-2 py-1 rounded font-bold ${
                    phase === 'mount' ? 'bg-accent/20 text-accent-foreground' :
                    phase === 'wire' ? 'bg-primary/20 text-primary' :
                    'bg-primary text-primary-foreground'
                  }`}>
                    {phase === 'mount' ? '1/2 MONTAJ' : phase === 'wire' ? '2/2 KABLOLAMA' : '✅ TAMAM'}
                  </span>
                </div>
              </div>

              {/* Panel Build Area */}
              <div className="bg-muted/30 rounded-lg border-2 border-dashed border-border p-4 min-h-[400px]">
                {/* DIN Rail */}
                <div className="relative w-full h-[220px]">
                  <div className="absolute top-[70px] left-0 right-0 h-2 bg-gradient-to-b from-muted-foreground/30 to-muted-foreground/15 rounded" />

                  {level.slots.map(slot => {
                    const placed = placements[slot.id];
                    const comp = placed ? level.components.find(c => c.id === placed) : null;
                    const isWireTarget = phase === 'wire' && wireStart && wireStart !== placed;
                    const isWrong = wrongPlacement === slot.id;

                    return (
                      <div
                        key={slot.id}
                        className={`absolute rounded-lg border-2 transition-all flex flex-col items-center justify-center ${
                          isWrong
                            ? 'border-destructive bg-destructive/10 animate-pulse'
                            : comp
                            ? 'border-primary/40 bg-card shadow-lg'
                            : draggingItem
                            ? 'border-primary border-dashed bg-primary/5 animate-pulse'
                            : 'border-border border-dashed bg-muted/20'
                        } ${isWireTarget ? 'ring-2 ring-accent cursor-pointer' : ''}`}
                        style={{
                          left: slot.x,
                          top: slot.y,
                          width: slot.w,
                          height: slot.h,
                        }}
                        onDragOver={e => { e.preventDefault(); }}
                        onDrop={e => { e.preventDefault(); handleDrop(slot.id); }}
                        onClick={() => comp && handleWireClick(comp.id)}
                      >
                        {comp ? (
                          <motion.div
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="text-center p-1"
                          >
                            <span className="text-2xl">{comp.icon}</span>
                            <div className="text-[8px] font-mono font-bold text-foreground mt-1">{comp.label}</div>
                            {comp.rating && <div className="text-[7px] font-mono text-muted-foreground">{comp.rating}</div>}
                            {wireStart === comp.id && (
                              <motion.div
                                className="absolute inset-0 rounded-lg border-2 border-accent"
                                animate={{ opacity: [0.5, 1, 0.5] }}
                                transition={{ duration: 0.8, repeat: Infinity }}
                              />
                            )}
                          </motion.div>
                        ) : (
                          <div className="text-center">
                            <div className="text-[9px] font-mono text-muted-foreground/60">{slot.label}</div>
                            {isWrong && (
                              <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="text-[8px] text-destructive font-bold mt-1"
                              >
                                ❌ Yanlış yere!
                              </motion.div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Connected wires */}
                  <svg className="absolute inset-0 w-full h-full pointer-events-none">
                    {level.wires.filter(w => wireConnections[w.id]).map(wire => {
                      const fromSlot = level.slots.find(s => placements[s.id] === wire.from);
                      const toSlot = level.slots.find(s => placements[s.id] === wire.to);
                      if (!fromSlot || !toSlot) return null;
                      const x1 = fromSlot.x + fromSlot.w / 2;
                      const y1 = fromSlot.y + fromSlot.h;
                      const x2 = toSlot.x + toSlot.w / 2;
                      const y2 = toSlot.y + toSlot.h;
                      return (
                        <g key={wire.id}>
                          <motion.line
                            x1={x1} y1={y1} x2={x2} y2={y2}
                            stroke={wire.color} strokeWidth={2.5} strokeLinecap="round"
                            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
                            transition={{ duration: 0.5 }}
                          />
                          <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 6} textAnchor="middle"
                            fill={wire.color} fontSize="8" fontFamily="monospace" fontWeight="bold">
                            {wire.label}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>

              {/* Phase Progress */}
              <div className="flex items-center gap-4 mt-4">
                <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-primary rounded-full"
                    initial={{ width: '0%' }}
                    animate={{
                      width: phase === 'complete' ? '100%' :
                        phase === 'wire' ? `${50 + (Object.values(wireConnections).filter(Boolean).length / level.wires.length) * 50}%` :
                        `${(Object.keys(placements).length / level.slots.length) * 50}%`
                    }}
                  />
                </div>
                <span className="text-[10px] font-mono text-muted-foreground">
                  {phase === 'complete' ? 'Tamamlandı!' :
                    phase === 'wire' ? `${Object.values(wireConnections).filter(Boolean).length}/${level.wires.length} kablo` :
                    `${Object.keys(placements).length}/${level.slots.length} eleman`
                  }
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tutorial overlay */}
      {showTutorial && level.tutorialSteps.length > 0 && (
        <TutorialOverlay
          steps={level.tutorialSteps}
          currentStep={tutorialStep}
          onNext={() => setTutorialStep(s => Math.min(s + 1, level.tutorialSteps.length - 1))}
          onPrev={() => setTutorialStep(s => Math.max(s - 1, 0))}
          onClose={() => setShowTutorial(false)}
          onComplete={() => setShowTutorial(false)}
        />
      )}
    </div>
  );
};

export default PanelBuilder;
