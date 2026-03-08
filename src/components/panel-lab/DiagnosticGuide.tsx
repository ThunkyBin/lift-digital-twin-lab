import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, CheckCircle2, Circle, ChevronRight, RotateCcw, Award, X } from 'lucide-react';
import { type PanelFault } from './PanelFaultSimulator';
import { getMeasurement } from './PanelMultimeter';

interface DiagnosticStep {
  id: string;
  instruction: string;
  mode: 'ac-voltage' | 'dc-voltage' | 'resistance' | 'continuity';
  probeA: string;
  probeB: string;
  expectedNormal: string;
  expectedFault: string;
  hint: string;
  isCritical: boolean; // This step reveals the fault
}

interface DiagnosticExercise {
  faultId: string;
  title: string;
  description: string;
  steps: DiagnosticStep[];
}

const exercises: DiagnosticExercise[] = [
  {
    faultId: 'pf-fuse-blown-l1',
    title: 'Sigorta Arızası Teşhisi',
    description: 'Asansör tek fazda çalışmaya çalışıyor, termik atıyor. Adım adım arızayı bulun.',
    steps: [
      { id: 's1', instruction: 'Ana şalter Q1 çıkışından gerilim ölçün', mode: 'ac-voltage', probeA: 'q1-in', probeB: 'q1-out', expectedNormal: '~0V (şalter kapalı = iletken)', expectedFault: '~0V', hint: 'Şalter sağlam, sorun başka yerde.', isCritical: false },
      { id: 's2', instruction: 'F1 sigortası üzerinden süreklilik ölçün', mode: 'continuity', probeA: 'f1-in', probeB: 'f1-out', expectedNormal: 'BİP (sürekli)', expectedFault: 'AÇIK ✗ (kopuk)', hint: 'F1 sigortası atmış! Süreklilik yok.', isCritical: true },
      { id: 's3', instruction: 'F2 sigortasını da kontrol edin', mode: 'continuity', probeA: 'f2-in', probeB: 'f2-out', expectedNormal: 'BİP (sürekli)', expectedFault: 'BİP (sürekli)', hint: 'F2 sağlam.', isCritical: false },
      { id: 's4', instruction: 'VFD giriş gerilimini kontrol edin', mode: 'ac-voltage', probeA: 'vfd-input', probeB: 'vfd-output', expectedNormal: '~380V', expectedFault: '~0V (faz eksik)', hint: 'Sürücüye gerilim gelmiyor — sigorta arızası doğrulandı.', isCritical: false },
    ],
  },
  {
    faultId: 'pf-contactor-stuck',
    title: 'Kontaktör Yapışması Teşhisi',
    description: 'Motor durma komutu sonrası çalışmaya devam ediyor. Arızayı bulun.',
    steps: [
      { id: 's1', instruction: 'KM1 kontaktör bobini direncini ölçün', mode: 'resistance', probeA: 'km1-coil', probeB: 'km1-contact', expectedNormal: '~85Ω', expectedFault: '~0.1Ω (yapışmış)', hint: 'Kontaklar ergimiş — direnç çok düşük!', isCritical: true },
      { id: 's2', instruction: 'VFD çıkış gerilimini kontrol edin', mode: 'ac-voltage', probeA: 'vfd-output', probeB: 'vfd-input', expectedNormal: '~380V', expectedFault: '~385V (sürekli enerji)', hint: 'Yapışık kontaktör nedeniyle motora sürekli gerilim var.', isCritical: false },
      { id: 's3', instruction: 'Emniyet rölesi K1 kontrol edin', mode: 'continuity', probeA: 'k1-coil', probeB: 'k1-contact', expectedNormal: 'BİP', expectedFault: 'BİP', hint: 'Emniyet rölesi sağlam.', isCritical: false },
    ],
  },
  {
    faultId: 'pf-thermal-trip',
    title: 'Termik Röle Teşhisi',
    description: 'Motor durmuş, termik röle trip LED\'i yanıyor. Kontrol edin.',
    steps: [
      { id: 's1', instruction: 'OL1 termik röle süreklilik ölçün', mode: 'continuity', probeA: 'ol1-in', probeB: 'ol1-out', expectedNormal: 'BİP (sürekli)', expectedFault: 'AÇIK ✗ (trip)', hint: 'Termik röle atmış! Kontaklar açık.', isCritical: true },
      { id: 's2', instruction: 'Kumanda kartı besleme gerilimini kontrol edin', mode: 'dc-voltage', probeA: 'plc1-24v', probeB: 'plc1-gnd', expectedNormal: '~24V', expectedFault: '~24V', hint: 'Kumanda kartı beslemesi sağlam.', isCritical: false },
      { id: 's3', instruction: 'OL1 direncini ölçün (trip durumunda)', mode: 'resistance', probeA: 'ol1-in', probeB: 'ol1-out', expectedNormal: '~0.3Ω', expectedFault: 'OL (sonsuz)', hint: 'Sonsuz direnç — termik trip doğrulandı.', isCritical: false },
    ],
  },
  {
    faultId: 'pf-brake-contactor',
    title: 'Fren Kontaktörü Teşhisi',
    description: 'Asansör hareket etmiyor, motor yüklenme sesi geliyor.',
    steps: [
      { id: 's1', instruction: 'Ana kontaktör KM1 süreklilik kontrol edin', mode: 'continuity', probeA: 'km1-coil', probeB: 'km1-contact', expectedNormal: 'BİP', expectedFault: 'BİP', hint: 'Ana kontaktör sağlam, sorun başka yerde.', isCritical: false },
      { id: 's2', instruction: 'KM4 fren kontaktörü bobini direnci ölçün', mode: 'resistance', probeA: 'km4-coil', probeB: 'km4-contact', expectedNormal: '~65Ω', expectedFault: 'OL (sonsuz — bobin yanık)', hint: 'Fren kontaktörü bobini yanmış!', isCritical: true },
      { id: 's3', instruction: 'Kumanda kartı 24V kontrol edin', mode: 'dc-voltage', probeA: 'plc1-24v', probeB: 'plc1-gnd', expectedNormal: '~24V', expectedFault: '~24V', hint: 'Kumanda beslemesi sağlam.', isCritical: false },
    ],
  },
  {
    faultId: 'pf-breaker-trip',
    title: 'Ana Şalter Arızası Teşhisi',
    description: 'Panoda hiç enerji yok, tüm LED\'ler sönük.',
    steps: [
      { id: 's1', instruction: 'Q1 şalter süreklilik ölçün', mode: 'continuity', probeA: 'q1-in', probeB: 'q1-out', expectedNormal: 'BİP (kapalı)', expectedFault: 'AÇIK ✗ (atmış)', hint: 'Ana şalter atmış!', isCritical: true },
      { id: 's2', instruction: 'Q1 üzerinden gerilim ölçün', mode: 'ac-voltage', probeA: 'q1-in', probeB: 'q1-out', expectedNormal: '~0V', expectedFault: '~400V (gerilim farkı)', hint: 'Şalter açık — giriş var ama çıkış yok.', isCritical: false },
      { id: 's3', instruction: 'PLC besleme gerilimini kontrol edin', mode: 'dc-voltage', probeA: 'plc1-24v', probeB: 'plc1-gnd', expectedNormal: '~24V', expectedFault: '~0V', hint: 'Beklenen: enerji yok.', isCritical: false },
    ],
  },
  {
    faultId: 'pf-transformer',
    title: 'Trafo Arızası Teşhisi',
    description: 'Kumanda kartı karanlık, 24V kumanda gerilimi yok.',
    steps: [
      { id: 's1', instruction: 'Ana şalter ve sigortaları kontrol edin (Q1 süreklilik)', mode: 'continuity', probeA: 'q1-in', probeB: 'q1-out', expectedNormal: 'BİP', expectedFault: 'BİP', hint: 'Şalter sağlam, sorun devrede.', isCritical: false },
      { id: 's2', instruction: 'TR1 trafo sekonder çıkışını ölçün', mode: 'dc-voltage', probeA: 'tr1-sekonder', probeB: 'tr1-primer', expectedNormal: '~24V', expectedFault: '~0V (trafo arızalı)', hint: 'Trafo çıkışı yok!', isCritical: true },
      { id: 's3', instruction: 'TR1 primer sargı direncini ölçün', mode: 'resistance', probeA: 'tr1-primer', probeB: 'tr1-sekonder', expectedNormal: '~düşük', expectedFault: 'OL (sonsuz — sargı kopuk)', hint: 'Trafo sargısı kopmuş, trafo değişecek.', isCritical: false },
    ],
  },
  {
    faultId: 'pf-safety-relay',
    title: 'Emniyet Rölesi Teşhisi',
    description: 'Emniyet zinciri açık hatası, asansör hareket etmiyor.',
    steps: [
      { id: 's1', instruction: 'K1 emniyet rölesi gerilimini ölçün', mode: 'dc-voltage', probeA: 'k1-coil', probeB: 'k1-contact', expectedNormal: '~24V', expectedFault: '~0V (emniyet açık)', hint: 'Emniyet rölesi enerjisiz!', isCritical: true },
      { id: 's2', instruction: 'Trafo çıkışını kontrol edin', mode: 'dc-voltage', probeA: 'tr1-sekonder', probeB: 'tr1-primer', expectedNormal: '~24V', expectedFault: '~24V', hint: 'Trafo sağlam, sorun emniyet zincirinde.', isCritical: false },
      { id: 's3', instruction: 'K1 kontağını kontrol edin', mode: 'continuity', probeA: 'k1-coil', probeB: 'k1-contact', expectedNormal: 'BİP', expectedFault: 'AÇIK ✗', hint: 'Emniyet zinciri kopuk — kapı kilitleri, regülatör vb. kontrol edin.', isCritical: false },
    ],
  },
];

interface Props {
  activeFaultId: string | null;
  onActivateFault: (id: string | null) => void;
}

const DiagnosticGuide = ({ activeFaultId, onActivateFault }: Props) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<string | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Set<string>>(new Set());
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [stepResult, setStepResult] = useState<{ value: number; unit: string } | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [exerciseComplete, setExerciseComplete] = useState(false);

  const exercise = exercises.find(e => e.faultId === selectedExercise);
  const currentStep = exercise?.steps[currentStepIdx];

  const startExercise = (faultId: string) => {
    setSelectedExercise(faultId);
    setCompletedSteps(new Set());
    setCurrentStepIdx(0);
    setStepResult(null);
    setShowHint(false);
    setExerciseComplete(false);
    onActivateFault(faultId);
  };

  const performMeasurement = () => {
    if (!currentStep || !selectedExercise) return;
    const result = getMeasurement(currentStep.mode, currentStep.probeA, currentStep.probeB, selectedExercise);
    setStepResult(result);
    setShowHint(true);
  };

  const completeStep = () => {
    if (!currentStep || !exercise) return;
    const newCompleted = new Set(completedSteps);
    newCompleted.add(currentStep.id);
    setCompletedSteps(newCompleted);

    if (currentStepIdx + 1 < exercise.steps.length) {
      setCurrentStepIdx(currentStepIdx + 1);
      setStepResult(null);
      setShowHint(false);
    } else {
      setExerciseComplete(true);
    }
  };

  const resetExercise = () => {
    setSelectedExercise(null);
    setCompletedSteps(new Set());
    setCurrentStepIdx(0);
    setStepResult(null);
    setShowHint(false);
    setExerciseComplete(false);
    onActivateFault(null);
  };

  const formatReading = (result: { value: number; unit: string }, mode: string) => {
    if (mode === 'continuity') return result.value === 1 ? 'BİP ✓' : 'AÇIK ✗';
    if (result.value >= 99999) return 'OL (Sonsuz)';
    return `${result.value.toFixed(1)} ${result.unit}`;
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono transition-colors ${
          selectedExercise
            ? 'bg-accent text-accent-foreground'
            : isOpen
            ? 'bg-accent text-accent-foreground'
            : 'bg-secondary text-muted-foreground hover:text-foreground'
        }`}
      >
        <BookOpen className="w-3.5 h-3.5" />
        TEŞHİS REHBERİ
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -5, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -5, scale: 0.95 }}
            className="absolute right-0 top-full mt-2 z-50 w-[400px] max-h-[75vh] overflow-y-auto rounded-lg border border-border bg-card shadow-xl"
          >
            {/* Header */}
            <div className="sticky top-0 bg-card border-b border-border px-3 py-2 flex items-center justify-between z-10">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-accent" />
                <span className="text-xs font-mono font-bold text-foreground">TEŞHİS ALIŞTIRMASI</span>
              </div>
              <div className="flex items-center gap-1">
                {selectedExercise && (
                  <button onClick={resetExercise} className="flex items-center gap-1 px-2 py-1 rounded text-[9px] font-mono bg-secondary text-muted-foreground hover:text-foreground">
                    <RotateCcw className="w-3 h-3" />
                    SIFIRLA
                  </button>
                )}
                <button onClick={() => setIsOpen(false)} className="w-6 h-6 rounded flex items-center justify-center hover:bg-secondary">
                  <X className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
              </div>
            </div>

            {!selectedExercise ? (
              /* Exercise list */
              <div className="p-2 space-y-1.5">
                <div className="px-2 py-1 text-[9px] font-mono text-muted-foreground">
                  Bir arıza senaryosu seçin. Adım adım ölçüm yaparak arızayı teşhis edin.
                </div>
                {exercises.map(ex => (
                  <button
                    key={ex.faultId}
                    onClick={() => startExercise(ex.faultId)}
                    className="w-full text-left px-3 py-2.5 rounded border border-border hover:border-primary/30 hover:bg-secondary/30 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <ChevronRight className="w-3.5 h-3.5 text-primary" />
                      <span className="text-[11px] font-mono font-bold text-foreground">{ex.title}</span>
                    </div>
                    <p className="text-[9px] text-muted-foreground mt-1 ml-5.5">{ex.description}</p>
                    <div className="text-[8px] text-muted-foreground mt-1 ml-5.5">{ex.steps.length} adım</div>
                  </button>
                ))}
              </div>
            ) : exerciseComplete ? (
              /* Completion screen */
              <div className="p-6 text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                >
                  <Award className="w-16 h-16 text-primary mx-auto mb-3" />
                </motion.div>
                <h3 className="text-sm font-bold text-foreground mb-2">TEŞHİS TAMAMLANDI!</h3>
                <p className="text-xs text-muted-foreground mb-4">
                  {exercise?.title} — Tüm adımları başarıyla tamamladınız.
                </p>
                <div className="flex gap-2 justify-center">
                  <button onClick={resetExercise} className="px-4 py-2 rounded bg-secondary text-foreground text-xs font-mono hover:bg-secondary/80">
                    YENİ ALIŞTIRMA
                  </button>
                </div>
              </div>
            ) : exercise && currentStep ? (
              /* Active exercise */
              <div className="p-3">
                {/* Progress */}
                <div className="flex items-center gap-1.5 mb-3">
                  {exercise.steps.map((step, i) => (
                    <div key={step.id} className="flex items-center gap-1">
                      {completedSteps.has(step.id) ? (
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                      ) : i === currentStepIdx ? (
                        <motion.div
                          className="w-4 h-4 rounded-full border-2 border-primary bg-primary/20"
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                        />
                      ) : (
                        <Circle className="w-4 h-4 text-muted-foreground/30" />
                      )}
                      {i < exercise.steps.length - 1 && (
                        <div className={`w-6 h-0.5 rounded ${completedSteps.has(step.id) ? 'bg-green-500' : 'bg-muted'}`} />
                      )}
                    </div>
                  ))}
                  <span className="text-[9px] font-mono text-muted-foreground ml-auto">
                    {currentStepIdx + 1}/{exercise.steps.length}
                  </span>
                </div>

                {/* Step info */}
                <div className="p-2.5 rounded bg-secondary/50 border border-border mb-3">
                  <div className="text-[9px] font-mono text-muted-foreground mb-1">
                    ADIM {currentStepIdx + 1}
                    {currentStep.isCritical && <span className="ml-2 text-destructive">★ KRİTİK ÖLÇÜM</span>}
                  </div>
                  <p className="text-xs font-medium text-foreground">{currentStep.instruction}</p>
                  <div className="flex items-center gap-2 mt-2 text-[9px] font-mono text-muted-foreground">
                    <span className="px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                      {currentStep.mode === 'ac-voltage' ? 'V AC' : currentStep.mode === 'dc-voltage' ? 'V DC' : currentStep.mode === 'resistance' ? 'Ω' : ')))'}
                    </span>
                    <span>Prob A: {currentStep.probeA}</span>
                    <span>→</span>
                    <span>Prob B: {currentStep.probeB}</span>
                  </div>
                </div>

                {/* Expected values */}
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div className="p-2 rounded bg-green-500/5 border border-green-500/20">
                    <div className="text-[8px] font-mono text-green-600 mb-0.5">NORMAL DEĞER</div>
                    <div className="text-[10px] font-mono font-bold text-green-600">{currentStep.expectedNormal}</div>
                  </div>
                  <div className="p-2 rounded bg-destructive/5 border border-destructive/20">
                    <div className="text-[8px] font-mono text-destructive mb-0.5">ARIZALI DEĞER</div>
                    <div className="text-[10px] font-mono font-bold text-destructive">{currentStep.expectedFault}</div>
                  </div>
                </div>

                {/* Measure button */}
                {!stepResult ? (
                  <button
                    onClick={performMeasurement}
                    className="w-full py-2 rounded bg-primary text-primary-foreground text-xs font-mono font-bold hover:bg-primary/90 transition-colors"
                  >
                    🔍 ÖLÇÜM YAP
                  </button>
                ) : (
                  <>
                    {/* Result */}
                    <div className={`p-3 rounded border text-center mb-2 ${
                      currentStep.isCritical ? 'bg-destructive/5 border-destructive/30' : 'bg-secondary/50 border-border'
                    }`}>
                      <div className="text-[9px] font-mono text-muted-foreground mb-1">ÖLÇÜM SONUCU</div>
                      <div className={`text-lg font-mono font-bold tabular-nums ${
                        currentStep.isCritical ? 'text-destructive' : 'text-primary'
                      }`}>
                        {formatReading(stepResult, currentStep.mode)}
                      </div>
                    </div>

                    {/* Hint */}
                    {showHint && (
                      <motion.div
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`p-2 rounded text-[10px] font-mono mb-2 ${
                          currentStep.isCritical
                            ? 'bg-destructive/10 border border-destructive/20 text-destructive'
                            : 'bg-primary/5 border border-primary/10 text-primary'
                        }`}
                      >
                        💡 {currentStep.hint}
                      </motion.div>
                    )}

                    {/* Next */}
                    <button
                      onClick={completeStep}
                      className="w-full py-2 rounded bg-accent text-accent-foreground text-xs font-mono font-bold hover:bg-accent/90 transition-colors"
                    >
                      {currentStepIdx + 1 < exercise.steps.length ? 'SONRAKİ ADIM →' : 'TEŞHİSİ TAMAMLA ✓'}
                    </button>
                  </>
                )}
              </div>
            ) : null}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DiagnosticGuide;
