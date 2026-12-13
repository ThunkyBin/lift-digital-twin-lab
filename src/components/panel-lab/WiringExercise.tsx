/**
 * Interactive Wiring Exercise
 * Kullanıcı sürükle-bırak ile doğru terminal bağlantılarını yaparak kablolama öğrenir
 */
import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cable, CheckCircle2, XCircle, RotateCcw, ChevronRight, Zap, Shield, Cpu, Trophy, HelpCircle, Undo2 } from 'lucide-react';
import { soundEngine } from '@/lib/soundEngine';

// ─── Types ───
interface Terminal {
  id: string;
  label: string;
  description: string;
  x: number;
  y: number;
  side: 'left' | 'right';
  color: string;
  group: string;
}

interface WireConnection {
  from: string;
  to: string;
  color: string;
  label: string;
  hint: string;
}

interface WiringExercise {
  id: string;
  title: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  icon: React.ReactNode;
  terminals: Terminal[];
  correctConnections: WireConnection[];
}

// ─── Exercise Data ───
const exercises: WiringExercise[] = [
  {
    id: 'ex-motor-power',
    title: 'Motor Güç Bağlantısı',
    description: 'Ana şalterden VVVF sürücüye 3 fazlı güç hattını bağlayın. Doğru sıralama: L1→R, L2→S, L3→T',
    difficulty: 'beginner',
    icon: <Zap className="w-4 h-4" />,
    terminals: [
      { id: 'q1-l1', label: 'Q1 - L1', description: 'Ana Şalter L1 Çıkışı', x: 60, y: 80, side: 'left', color: '#ef4444', group: 'Şalter' },
      { id: 'q1-l2', label: 'Q1 - L2', description: 'Ana Şalter L2 Çıkışı', x: 60, y: 130, side: 'left', color: '#eab308', group: 'Şalter' },
      { id: 'q1-l3', label: 'Q1 - L3', description: 'Ana Şalter L3 Çıkışı', x: 60, y: 180, side: 'left', color: '#3b82f6', group: 'Şalter' },
      { id: 'q1-pe', label: 'Q1 - PE', description: 'Topraklama', x: 60, y: 230, side: 'left', color: '#22c55e', group: 'Şalter' },
      { id: 'vfd-r', label: 'VFD - R', description: 'Sürücü R Girişi', x: 540, y: 80, side: 'right', color: '#ef4444', group: 'Sürücü' },
      { id: 'vfd-s', label: 'VFD - S', description: 'Sürücü S Girişi', x: 540, y: 130, side: 'right', color: '#eab308', group: 'Sürücü' },
      { id: 'vfd-t', label: 'VFD - T', description: 'Sürücü T Girişi', x: 540, y: 180, side: 'right', color: '#3b82f6', group: 'Sürücü' },
      { id: 'vfd-pe', label: 'VFD - PE', description: 'Sürücü Topraklama', x: 540, y: 230, side: 'right', color: '#22c55e', group: 'Sürücü' },
    ],
    correctConnections: [
      { from: 'q1-l1', to: 'vfd-r', color: '#ef4444', label: 'L1 → R', hint: 'L1 fazı sürücünün R girişine bağlanır' },
      { from: 'q1-l2', to: 'vfd-s', color: '#eab308', label: 'L2 → S', hint: 'L2 fazı sürücünün S girişine bağlanır' },
      { from: 'q1-l3', to: 'vfd-t', color: '#3b82f6', label: 'L3 → T', hint: 'L3 fazı sürücünün T girişine bağlanır' },
      { from: 'q1-pe', to: 'vfd-pe', color: '#22c55e', label: 'PE → PE', hint: 'Topraklama her zaman bağlanmalıdır' },
    ],
  },
  {
    id: 'ex-safety-chain',
    title: 'Emniyet Zinciri Bağlantısı',
    description: 'Emniyet zinciri elemanlarını seri olarak doğru sırayla bağlayın. Zincir koptuğunda asansör durmalıdır.',
    difficulty: 'intermediate',
    icon: <Shield className="w-4 h-4" />,
    terminals: [
      { id: 'sc-24v', label: '+24V', description: '24V DC Besleme', x: 60, y: 60, side: 'left', color: '#ef4444', group: 'Besleme' },
      { id: 'sc-gov', label: 'GOV', description: 'Regülatör Kontağı', x: 60, y: 120, side: 'left', color: '#f97316', group: 'Emniyet' },
      { id: 'sc-para', label: 'PARA', description: 'Paraşüt Kontağı', x: 60, y: 180, side: 'left', color: '#f97316', group: 'Emniyet' },
      { id: 'sc-door', label: 'KAPI', description: 'Kapı Kilidi Kontağı', x: 60, y: 240, side: 'left', color: '#f97316', group: 'Emniyet' },
      { id: 'sc-gov-in', label: 'GOV IN', description: 'Regülatör Giriş', x: 540, y: 60, side: 'right', color: '#f97316', group: 'Giriş' },
      { id: 'sc-para-in', label: 'PARA IN', description: 'Paraşüt Giriş', x: 540, y: 120, side: 'right', color: '#f97316', group: 'Giriş' },
      { id: 'sc-door-in', label: 'KAPI IN', description: 'Kapı Giriş', x: 540, y: 180, side: 'right', color: '#f97316', group: 'Giriş' },
      { id: 'sc-relay', label: 'RÖLE K1', description: 'Emniyet Rölesi', x: 540, y: 240, side: 'right', color: '#22c55e', group: 'Çıkış' },
    ],
    correctConnections: [
      { from: 'sc-24v', to: 'sc-gov-in', color: '#ef4444', label: '+24V → GOV', hint: 'Besleme regülatör kontağına girer' },
      { from: 'sc-gov', to: 'sc-para-in', color: '#f97316', label: 'GOV → PARA', hint: 'Regülatör çıkışı paraşüte seri bağlanır' },
      { from: 'sc-para', to: 'sc-door-in', color: '#f97316', label: 'PARA → KAPI', hint: 'Paraşüt çıkışı kapı kilidine seri bağlanır' },
      { from: 'sc-door', to: 'sc-relay', color: '#22c55e', label: 'KAPI → RÖLE', hint: 'Son eleman emniyet rölesine bağlanır' },
    ],
  },
  {
    id: 'ex-encoder',
    title: 'Enkoder & Kontrol Bağlantısı',
    description: 'Enkoder sinyallerini sürücüye, sürücü çıkışlarını PLC\'ye doğru bağlayın.',
    difficulty: 'advanced',
    icon: <Cpu className="w-4 h-4" />,
    terminals: [
      { id: 'enc-a', label: 'ENC A', description: 'Enkoder A Kanalı', x: 60, y: 60, side: 'left', color: '#8b5cf6', group: 'Enkoder' },
      { id: 'enc-b', label: 'ENC B', description: 'Enkoder B Kanalı', x: 60, y: 110, side: 'left', color: '#8b5cf6', group: 'Enkoder' },
      { id: 'enc-z', label: 'ENC Z', description: 'Enkoder Z (Referans)', x: 60, y: 160, side: 'left', color: '#8b5cf6', group: 'Enkoder' },
      { id: 'enc-5v', label: '+5V', description: 'Enkoder Besleme', x: 60, y: 210, side: 'left', color: '#ef4444', group: 'Enkoder' },
      { id: 'enc-gnd', label: 'GND', description: 'Enkoder Toprak', x: 60, y: 260, side: 'left', color: '#6b7280', group: 'Enkoder' },
      { id: 'vfd-a', label: 'VFD PA', description: 'Sürücü Enkoder A', x: 540, y: 60, side: 'right', color: '#8b5cf6', group: 'Sürücü' },
      { id: 'vfd-b', label: 'VFD PB', description: 'Sürücü Enkoder B', x: 540, y: 110, side: 'right', color: '#8b5cf6', group: 'Sürücü' },
      { id: 'vfd-z', label: 'VFD PZ', description: 'Sürücü Enkoder Z', x: 540, y: 160, side: 'right', color: '#8b5cf6', group: 'Sürücü' },
      { id: 'vfd-5v', label: 'VFD +5V', description: 'Sürücü 5V Çıkış', x: 540, y: 210, side: 'right', color: '#ef4444', group: 'Sürücü' },
      { id: 'vfd-gnd', label: 'VFD GND', description: 'Sürücü Toprak', x: 540, y: 260, side: 'right', color: '#6b7280', group: 'Sürücü' },
    ],
    correctConnections: [
      { from: 'enc-a', to: 'vfd-a', color: '#8b5cf6', label: 'A → PA', hint: 'A kanalı sürücünün PA girişine' },
      { from: 'enc-b', to: 'vfd-b', color: '#a78bfa', label: 'B → PB', hint: 'B kanalı sürücünün PB girişine' },
      { from: 'enc-z', to: 'vfd-z', color: '#c4b5fd', label: 'Z → PZ', hint: 'Z referans sürücünün PZ girişine' },
      { from: 'enc-5v', to: 'vfd-5v', color: '#ef4444', label: '+5V → +5V', hint: 'Enkoder beslemesi sürücüden alınır' },
      { from: 'enc-gnd', to: 'vfd-gnd', color: '#6b7280', label: 'GND → GND', hint: 'Toprak bağlantısı şarttır' },
    ],
  },
];

const difficultyColors = {
  beginner: { bg: 'bg-green-500/10', text: 'text-green-500', border: 'border-green-500/30', label: 'Başlangıç' },
  intermediate: { bg: 'bg-yellow-500/10', text: 'text-yellow-500', border: 'border-yellow-500/30', label: 'Orta' },
  advanced: { bg: 'bg-red-500/10', text: 'text-red-500', border: 'border-red-500/30', label: 'İleri' },
};

// ─── Main Component ───
const WiringExercise = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<WiringExercise | null>(null);
  const [userConnections, setUserConnections] = useState<{ from: string; to: string }[]>([]);
  const [dragging, setDragging] = useState<{ terminalId: string; x: number; y: number } | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [results, setResults] = useState<{ correct: boolean; connection: WireConnection }[] | null>(null);
  const [showHints, setShowHints] = useState(false);
  const [completedExercises, setCompletedExercises] = useState<string[]>([]);
  const svgRef = useRef<SVGSVGElement>(null);

  const handleStartExercise = (ex: WiringExercise) => {
    setSelectedExercise(ex);
    setUserConnections([]);
    setResults(null);
    setShowHints(false);
    setDragging(null);
  };

  const getTerminalPos = useCallback((terminalId: string) => {
    if (!selectedExercise) return { x: 0, y: 0 };
    const t = selectedExercise.terminals.find(t => t.id === terminalId);
    if (!t) return { x: 0, y: 0 };
    return { x: t.x, y: t.y };
  }, [selectedExercise]);

  const handleTerminalMouseDown = useCallback((terminalId: string, e: React.MouseEvent) => {
    e.preventDefault();
    if (results) return;
    const terminal = selectedExercise?.terminals.find(t => t.id === terminalId);
    if (!terminal) return;
    
    // Check if already connected from this terminal
    const existingIdx = userConnections.findIndex(c => c.from === terminalId || c.to === terminalId);
    if (existingIdx >= 0) {
      // Remove existing connection
      setUserConnections(prev => prev.filter((_, i) => i !== existingIdx));
      soundEngine.multimeterClick();
      return;
    }
    
    setDragging({ terminalId, x: terminal.x, y: terminal.y });
    soundEngine.multimeterProbeTouch();
  }, [selectedExercise, results, userConnections]);

  const handleMouseMove = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    if (!dragging || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    setMousePos({
      x: ((e.clientX - rect.left) / rect.width) * 600,
      y: ((e.clientY - rect.top) / rect.height) * 320,
    });
  }, [dragging]);

  const handleTerminalMouseUp = useCallback((terminalId: string) => {
    if (!dragging || !selectedExercise || results) return;
    const fromTerminal = selectedExercise.terminals.find(t => t.id === dragging.terminalId);
    const toTerminal = selectedExercise.terminals.find(t => t.id === terminalId);
    
    if (fromTerminal && toTerminal && fromTerminal.side !== toTerminal.side) {
      const from = fromTerminal.side === 'left' ? dragging.terminalId : terminalId;
      const to = fromTerminal.side === 'left' ? terminalId : dragging.terminalId;
      
      // Don't duplicate
      const exists = userConnections.some(c => c.from === from || c.to === to || c.from === to || c.to === from);
      if (!exists) {
        setUserConnections(prev => [...prev, { from, to }]);
        soundEngine.multimeterBeep();
      }
    }
    setDragging(null);
  }, [dragging, selectedExercise, results, userConnections]);

  const handleSvgMouseUp = useCallback(() => {
    setDragging(null);
  }, []);

  const checkResults = useCallback(() => {
    if (!selectedExercise) return;
    const res = selectedExercise.correctConnections.map(cc => {
      const match = userConnections.some(uc => uc.from === cc.from && uc.to === cc.to);
      return { correct: match, connection: cc };
    });
    setResults(res);
    
    const allCorrect = res.every(r => r.correct) && userConnections.length === selectedExercise.correctConnections.length;
    if (allCorrect) {
      soundEngine.diagnosticComplete();
      if (!completedExercises.includes(selectedExercise.id)) {
        setCompletedExercises(prev => [...prev, selectedExercise.id]);
      }
    } else {
      soundEngine.panelFaultAlarm();
    }
  }, [selectedExercise, userConnections, completedExercises]);

  const getConnectionColor = (from: string, to: string) => {
    if (!results || !selectedExercise) {
      // Find matching correct connection for color
      const cc = selectedExercise?.correctConnections.find(c => c.from === from);
      const terminal = selectedExercise?.terminals.find(t => t.id === from);
      return terminal?.color || '#888';
    }
    const isCorrect = selectedExercise.correctConnections.some(cc => cc.from === from && cc.to === to);
    return isCorrect ? '#22c55e' : '#ef4444';
  };

  // ─── Exercise selector view ───
  if (!selectedExercise) {
    return (
      <>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono transition-colors ${isOpen ? 'bg-accent text-accent-foreground' : 'bg-secondary text-muted-foreground hover:text-foreground'}`}
        >
          <Cable className="w-3.5 h-3.5" />
          KABLOLAMA
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
              onClick={() => setIsOpen(false)}
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="w-[520px] max-h-[80vh] bg-card border border-border rounded-xl shadow-2xl overflow-y-auto"
                onClick={e => e.stopPropagation()}
              >
                <div className="p-5 border-b border-border">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Cable className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-foreground">İnteraktif Kablolama Alıştırmaları</h2>
                      <p className="text-xs text-muted-foreground">Sürükle-bırak ile doğru bağlantıları yap</p>
                    </div>
                    {completedExercises.length > 0 && (
                      <div className="ml-auto flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-500/10 border border-green-500/30">
                        <Trophy className="w-3.5 h-3.5 text-green-500" />
                        <span className="text-xs font-mono font-bold text-green-500">{completedExercises.length}/{exercises.length}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-4 space-y-3">
                  {exercises.map(ex => {
                    const diff = difficultyColors[ex.difficulty];
                    const completed = completedExercises.includes(ex.id);
                    return (
                      <button
                        key={ex.id}
                        onClick={() => { handleStartExercise(ex); setIsOpen(false); }}
                        className={`w-full text-left p-4 rounded-lg border transition-all hover:border-primary/40 hover:bg-secondary/30 ${
                          completed ? 'border-green-500/30 bg-green-500/5' : 'border-border'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-lg ${diff.bg} flex items-center justify-center ${diff.text}`}>
                            {ex.icon}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-foreground">{ex.title}</span>
                              {completed && <CheckCircle2 className="w-4 h-4 text-green-500" />}
                            </div>
                            <p className="text-[10px] text-muted-foreground mt-0.5">{ex.description}</p>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold ${diff.bg} ${diff.text} border ${diff.border}`}>
                              {diff.label}
                            </span>
                            <span className="text-[9px] text-muted-foreground">{ex.correctConnections.length} bağlantı</span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-muted-foreground" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </>
    );
  }

  // ─── Active exercise view ───
  const allCorrect = results?.every(r => r.correct) && userConnections.length === selectedExercise.correctConnections.length;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="w-[700px] max-h-[90vh] bg-card border border-border rounded-xl shadow-2xl overflow-hidden flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-border flex items-center gap-3">
          <div className={`w-8 h-8 rounded-lg ${difficultyColors[selectedExercise.difficulty].bg} flex items-center justify-center ${difficultyColors[selectedExercise.difficulty].text}`}>
            {selectedExercise.icon}
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-bold text-foreground">{selectedExercise.title}</h3>
            <p className="text-[10px] text-muted-foreground">{selectedExercise.description}</p>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-mono text-muted-foreground mr-2">
              {userConnections.length}/{selectedExercise.correctConnections.length}
            </span>
            <button
              onClick={() => setShowHints(!showHints)}
              className={`p-1.5 rounded transition-colors ${showHints ? 'bg-yellow-500/10 text-yellow-500' : 'bg-secondary text-muted-foreground hover:text-foreground'}`}
              title="İpuçlarını göster"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
            <button
              onClick={() => { setUserConnections(prev => prev.slice(0, -1)); setResults(null); soundEngine.multimeterClick(); }}
              disabled={userConnections.length === 0}
              className="p-1.5 rounded bg-secondary text-muted-foreground hover:text-foreground transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              aria-label="Son bağlantıyı geri al"
              title="Son bağlantıyı geri al"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => { setUserConnections([]); setResults(null); }}
              className="p-1.5 rounded bg-secondary text-muted-foreground hover:text-foreground transition-colors"
              title="Sıfırla"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={() => { setSelectedExercise(null); setResults(null); setUserConnections([]); setIsOpen(true); }}
              className="px-3 py-1.5 rounded text-xs font-mono bg-secondary text-muted-foreground hover:text-foreground transition-colors ml-2"
            >
              GERİ
            </button>
          </div>
        </div>

        {/* Wiring Canvas */}
        <div className="flex-1 p-4 relative">
          <AnimatePresence>
            {userConnections.length === 0 && !dragging && !results && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="absolute top-8 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-4 py-2 rounded-full text-xs font-bold shadow-lg flex items-center gap-2 pointer-events-none z-10"
              >
                <Cable className="w-4 h-4" />
                Başlamak için bir terminale basılı tut ve karşıya sürükle
              </motion.div>
            )}
          </AnimatePresence>
          <svg
            ref={svgRef}
            viewBox="0 0 600 320"
            className="w-full h-auto bg-secondary/30 rounded-lg border border-border"
            onMouseMove={handleMouseMove}
            onMouseUp={handleSvgMouseUp}
            onMouseLeave={handleSvgMouseUp}
          >
            {/* Grid background */}
            <defs>
              <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="hsl(var(--border))" strokeWidth="0.3" opacity="0.4" />
              </pattern>
            </defs>
            <rect width="600" height="320" fill="url(#grid)" />

            {/* Group labels */}
            {(() => {
              const groups = new Map<string, { side: 'left' | 'right'; minY: number }>();
              selectedExercise.terminals.forEach(t => {
                if (!groups.has(t.group + t.side)) {
                  groups.set(t.group + t.side, { side: t.side, minY: t.y });
                }
              });
              return Array.from(groups.entries()).map(([key, val]) => (
                <text
                  key={key}
                  x={val.side === 'left' ? 60 : 540}
                  y={val.minY - 18}
                  textAnchor="middle"
                  className="fill-muted-foreground text-[9px] font-mono font-bold"
                  opacity={0.6}
                >
                  {key.replace('left', '').replace('right', '')}
                </text>
              ));
            })()}

            {/* User connections */}
            {userConnections.map((uc, i) => {
              const fromPos = getTerminalPos(uc.from);
              const toPos = getTerminalPos(uc.to);
              const color = getConnectionColor(uc.from, uc.to);
              const midX = (fromPos.x + toPos.x) / 2;
              return (
                <g key={`conn-${i}`}>
                  <path
                    d={`M ${fromPos.x + 14} ${fromPos.y} C ${midX} ${fromPos.y}, ${midX} ${toPos.y}, ${toPos.x - 14} ${toPos.y}`}
                    fill="none"
                    stroke={color}
                    strokeWidth="3"
                    strokeLinecap="round"
                    opacity={0.8}
                  />
                  {/* Glow effect */}
                  <path
                    d={`M ${fromPos.x + 14} ${fromPos.y} C ${midX} ${fromPos.y}, ${midX} ${toPos.y}, ${toPos.x - 14} ${toPos.y}`}
                    fill="none"
                    stroke={color}
                    strokeWidth="6"
                    strokeLinecap="round"
                    opacity={0.15}
                  />
                </g>
              );
            })}

            {/* Dragging wire */}
            {dragging && (
              <path
                d={`M ${dragging.x + 14} ${dragging.y} C ${(dragging.x + mousePos.x) / 2} ${dragging.y}, ${(dragging.x + mousePos.x) / 2} ${mousePos.y}, ${mousePos.x} ${mousePos.y}`}
                fill="none"
                stroke="hsl(var(--primary))"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="6 4"
                opacity={0.7}
              />
            )}

            {/* Correct connection guides (hints) */}
            {showHints && selectedExercise.correctConnections.map((cc, i) => {
              const fromPos = getTerminalPos(cc.from);
              const toPos = getTerminalPos(cc.to);
              const alreadyConnected = userConnections.some(uc => uc.from === cc.from && uc.to === cc.to);
              if (alreadyConnected) return null;
              const midX = (fromPos.x + toPos.x) / 2;
              return (
                <g key={`hint-${i}`}>
                  <path
                    d={`M ${fromPos.x + 14} ${fromPos.y} C ${midX} ${fromPos.y}, ${midX} ${toPos.y}, ${toPos.x - 14} ${toPos.y}`}
                    fill="none"
                    stroke={cc.color}
                    strokeWidth="1.5"
                    strokeDasharray="4 6"
                    opacity={0.25}
                  />
                  <text
                    x={midX}
                    y={((fromPos.y + toPos.y) / 2) - 8}
                    textAnchor="middle"
                    className="text-[8px] font-mono"
                    fill={cc.color}
                    opacity={0.5}
                  >
                    {cc.hint}
                  </text>
                </g>
              );
            })}

            {/* Terminal nodes */}
            {selectedExercise.terminals.map(t => {
              const isConnected = userConnections.some(uc => uc.from === t.id || uc.to === t.id);
              const isDragTarget = dragging && dragging.terminalId !== t.id;
              const isDraggingThis = dragging?.terminalId === t.id;

              return (
                <g
                  key={t.id}
                  onMouseDown={(e) => handleTerminalMouseDown(t.id, e)}
                  onMouseUp={() => handleTerminalMouseUp(t.id)}
                  style={{ cursor: results ? 'default' : 'pointer' }}
                >
                  {/* Terminal background */}
                  <rect
                    x={t.x - 14}
                    y={t.y - 14}
                    width={28}
                    height={28}
                    rx={6}
                    fill={isDraggingThis ? t.color : isConnected ? t.color + '30' : 'hsl(var(--card))'}
                    stroke={isDragTarget ? 'hsl(var(--primary))' : isConnected ? t.color : 'hsl(var(--border))'}
                    strokeWidth={isDragTarget ? 2 : 1.5}
                    opacity={isDragTarget ? 1 : 0.9}
                  />
                  {/* Terminal dot */}
                  <circle
                    cx={t.x}
                    cy={t.y}
                    r={isConnected ? 5 : 4}
                    fill={t.color}
                    opacity={isConnected ? 1 : 0.7}
                  />
                  {/* Pulse effect when dragging */}
                  {isDragTarget && (
                    <circle cx={t.x} cy={t.y} r={16} fill="none" stroke="hsl(var(--primary))" strokeWidth="1" opacity="0.4">
                      <animate attributeName="r" values="12;18;12" dur="1s" repeatCount="indefinite" />
                      <animate attributeName="opacity" values="0.4;0.1;0.4" dur="1s" repeatCount="indefinite" />
                    </circle>
                  )}
                  {/* Label */}
                  <text
                    x={t.side === 'left' ? t.x + 22 : t.x - 22}
                    y={t.y + 4}
                    textAnchor={t.side === 'left' ? 'start' : 'end'}
                    className="text-[10px] font-mono font-bold"
                    fill="hsl(var(--foreground))"
                  >
                    {t.label}
                  </text>
                  {/* Description */}
                  <text
                    x={t.side === 'left' ? t.x + 22 : t.x - 22}
                    y={t.y + 16}
                    textAnchor={t.side === 'left' ? 'start' : 'end'}
                    className="text-[8px] font-mono"
                    fill="hsl(var(--muted-foreground))"
                    opacity={0.7}
                  >
                    {t.description}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Results area */}
        <div className="p-4 border-t border-border">
          {results ? (
            <div className="space-y-2">
              <div className={`flex items-center gap-2 p-2.5 rounded-lg ${allCorrect ? 'bg-green-500/10 border border-green-500/30' : 'bg-red-500/10 border border-red-500/30'}`}>
                {allCorrect ? (
                  <>
                    <Trophy className="w-5 h-5 text-green-500" />
                    <span className="text-sm font-bold text-green-500">Tebrikler! Tüm bağlantılar doğru!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-red-500" />
                    <span className="text-sm font-bold text-red-500">
                      {results.filter(r => r.correct).length}/{results.length} doğru bağlantı
                    </span>
                  </>
                )}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {results.map((r, i) => (
                  <div key={i} className={`flex items-center gap-2 px-2.5 py-1.5 rounded text-[10px] font-mono ${
                    r.correct ? 'bg-green-500/5 text-green-600' : 'bg-red-500/5 text-red-500'
                  }`}>
                    {r.correct ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                    <span className="font-bold">{r.connection.label}</span>
                    {!r.correct && <span className="text-[9px] text-muted-foreground ml-1">— {r.connection.hint}</span>}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <button
                onClick={checkResults}
                disabled={userConnections.length === 0}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-xs font-mono font-bold hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <CheckCircle2 className="w-4 h-4" />
                KONTROL ET
              </button>
              <div className="text-[11px] text-muted-foreground font-medium">
                <span className="text-foreground font-bold">Kullanım:</span> Bir terminale basılı tut ve karşıya sürükle · Tıkla: tek bağlantıyı sil
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default WiringExercise;
