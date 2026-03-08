import { useState, useEffect, useCallback } from 'react';
import { useElevatorStore } from '@/store/elevatorStore';
import { GraduationCap, ChevronRight, ChevronLeft, X, Play, RotateCcw, CheckCircle2, Lightbulb } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface TutorialStep {
  id: string;
  title: string;
  description: string;
  highlightComponents: string[];
  highlightWires?: string[];
  tip?: string;
  quiz?: {
    question: string;
    options: string[];
    correctIndex: number;
  };
}

interface TutorialLesson {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  steps: TutorialStep[];
}

const tutorials: TutorialLesson[] = [
  {
    id: 'power-flow',
    title: 'Güç Akış Yolu',
    subtitle: 'Şebekeden motora güç nasıl ulaşır?',
    icon: '⚡',
    steps: [
      {
        id: 'pf-1',
        title: '1. Şebeke Girişi (3~ 400V)',
        description: '3 fazlı şebeke gerilimi (L1, L2, L3) bina ana panosundan asansör panosuna gelir. Türkiye\'de standart gerilim 400V AC\'dir.',
        highlightComponents: ['main-switch'],
        tip: 'Asansör beslemesi ayrı bir devre kesici üzerinden sağlanmalıdır (TS EN 81-20).',
      },
      {
        id: 'pf-2',
        title: '2. Ana Şalter (Q1)',
        description: 'Ana şalter, asansörün tüm elektrik enerjisini kesen bir devre kesicidir. Bakım ve acil durumlarda burada enerji kesilir.',
        highlightComponents: ['main-switch'],
        highlightWires: ['w-power-main'],
        quiz: {
          question: 'Ana şalter hangi durumda açılmalıdır?',
          options: ['Asansör çalışırken', 'Bakım yaparken', 'Yolcu binerken', 'Kapı açıkken'],
          correctIndex: 1,
        },
      },
      {
        id: 'pf-3',
        title: '3. VVVF Sürücü',
        description: 'Variable Voltage Variable Frequency — frekans dönüştürücü. Şebeke gerilimini doğrultur (AC→DC), ardından istenen frekansta yeniden üretir (DC→AC). Motor hızı bu frekansia kontrol edilir.',
        highlightComponents: ['vvvf-drive'],
        highlightWires: ['w-drive-input'],
        tip: 'VVVF sürücüler %30-40 enerji tasarrufu sağlar. Rejeneratif modellerde frenleme enerjisi şebekeye geri verilir.',
      },
      {
        id: 'pf-4',
        title: '4. Motor (PMSM / ASM)',
        description: 'Sürücüden gelen değişken frekanslı gerilim motoru döndürür. MRL sistemlerde PMSM (kalıcı mıknatıslı senkron), dişlili sistemlerde ASM (asenkron) motor kullanılır.',
        highlightComponents: ['motor'],
        highlightWires: ['w-motor'],
        quiz: {
          question: 'MRL asansörlerde hangi motor tipi kullanılır?',
          options: ['DC Motor', 'ASM (Asenkron)', 'PMSM (Senkron)', 'Step Motor'],
          correctIndex: 2,
        },
      },
      {
        id: 'pf-5',
        title: '5. Enkoder Geri Beslemesi',
        description: 'Enkoder motor miline bağlıdır ve dönüş hızı/pozisyonu bilgisini sürücüye geri gönderir. Bu sayede hassas hız ve konum kontrolü sağlanır.',
        highlightComponents: ['encoder'],
        highlightWires: ['w-encoder'],
        tip: 'Mutlak enkoder kullanılırsa güç kesintisi sonrası pozisyon bilgisi korunur.',
      },
      {
        id: 'pf-6',
        title: '6. Fren Sistemi',
        description: 'Elektromanyetik fren normalde kapalı (güvenli) konumdadır. Bobine gerilim uygulanınca fren açılır. Gerilim kesilince yay kuvvetiyle otomatik kapanır.',
        highlightComponents: ['brake'],
        highlightWires: ['w-brake'],
        quiz: {
          question: 'Elektrik kesildiğinde fren ne yapar?',
          options: ['Açılır', 'Kapanır (tutar)', 'Değişmez', 'Kısmen açılır'],
          correctIndex: 1,
        },
      },
    ],
  },
  {
    id: 'safety-chain',
    title: 'Emniyet Zinciri',
    subtitle: 'Güvenlik kontakları nasıl çalışır?',
    icon: '🛡️',
    steps: [
      {
        id: 'sc-1',
        title: '1. Emniyet Zinciri Prensibi',
        description: 'Emniyet zinciri, tüm güvenlik kontaklarını SERİ bağlayan bir devredir. Herhangi bir kontak açılırsa tüm zincir kesilir ve asansör DURUR. Bu "fail-safe" prensibidir.',
        highlightComponents: ['speed-governor', 'safety-gear'],
        highlightWires: ['w-safety-chain'],
        tip: 'Emniyet zinciri EN 81-20 standardına göre tasarlanır. Seri bağlantı sayesinde tek bir arıza bile sistemi durdurur.',
      },
      {
        id: 'sc-2',
        title: '2. Hız Regülatörü',
        description: 'Kabin hızını sürekli izler. Aşırı hız algılarsa mekanik olarak tetiklenir ve emniyet zincirini keser. Aynı zamanda paraşüt mekanizmasını da devreye sokar.',
        highlightComponents: ['speed-governor'],
        quiz: {
          question: 'Hız regülatörü hangi durumda devreye girer?',
          options: ['Normal hızda', 'Nominal hızın %115\'inde', 'Kapı açıkken', 'Yük fazlayken'],
          correctIndex: 1,
        },
      },
      {
        id: 'sc-3',
        title: '3. Kapı Kilidi Kontağı',
        description: 'Her kat kapısında mekanik kilit ve elektrik kontağı bulunur. Kapı TAM kapalı ve kilitli olmadığı sürece emniyet zinciri açıktır ve asansör hareket edemez.',
        highlightComponents: ['door-lock', 'landing-door'],
        highlightWires: ['w-door-lock'],
      },
      {
        id: 'sc-4',
        title: '4. Paraşüt (Güvenlik Dişlisi)',
        description: 'Hız regülatörü tarafından tetiklenen mekanik frenleme sistemi. Kılavuz raylara tutunarak kabini durdurur. Serbest düşme durumunda son savunma hattıdır.',
        highlightComponents: ['safety-gear'],
        quiz: {
          question: 'Paraşüt mekanizmasını ne tetikler?',
          options: ['Kumanda kartı', 'Hız regülatörü', 'Kapı kontağı', 'Yük hücresi'],
          correctIndex: 1,
        },
      },
      {
        id: 'sc-5',
        title: '5. Tamponlar (Kuyu Dibi)',
        description: 'Kuyu dibindeki darbe sönümleyiciler, kabin veya karşı ağırlığın en alt seviyeye çarpması durumunda enerjiyi absorbe eder. Yay veya hidrolik tip olabilir.',
        highlightComponents: ['buffers'],
        tip: 'Hidrolik tamponlar yüksek hızlı asansörlerde, yay tamponlar düşük hızlı asansörlerde kullanılır.',
      },
    ],
  },
  {
    id: 'door-system',
    title: 'Kapı Sistemi',
    subtitle: 'Kapı açma/kapama ve güvenlik',
    icon: '🚪',
    steps: [
      {
        id: 'ds-1',
        title: '1. Kapı Operatörü',
        description: 'Kabin kapısını açıp kapatan motorlu mekanizma. Genellikle 24V DC motor ile çalışır. VVVF kontrollü modeller hassas hız profili sunar.',
        highlightComponents: ['door-operator'],
        tip: 'Modern kapı operatörleri kapanma kuvvetini 150N ile sınırlar (EN 81-20 gereksinimi).',
      },
      {
        id: 'ds-2',
        title: '2. Kapı Kilitleme Mekanizması',
        description: 'Mekanik kilit + elektrik kontağından oluşur. Kapı tam kapandığında kilit devreye girer ve kontak kapanır. Bu sayede emniyet zinciri tamamlanır.',
        highlightComponents: ['door-lock', 'landing-door'],
        highlightWires: ['w-door-lock'],
        quiz: {
          question: 'Kapı kilidi hangi iki unsurdan oluşur?',
          options: ['Motor + Sensör', 'Mekanik kilit + Elektrik kontağı', 'Yay + Mıknatıs', 'Piston + Valf'],
          correctIndex: 1,
        },
      },
      {
        id: 'ds-3',
        title: '3. Fotosel / Işık Perdesi',
        description: 'Kapı eşiğinde kızılötesi ışın bariyeri oluşturur. Bir engel algılandığında kapının kapanmasını durdurur ve yeniden açar. Yolcu güvenliği için kritiktir.',
        highlightComponents: ['photocell'],
        tip: 'Işık perdesi 40+ ışın kullanarak kapı yüksekliğinin tamamını tarar.',
      },
    ],
  },
];

const SchematicTutorial = () => {
  const { selectComponent, hoverComponent } = useElevatorStore();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState<TutorialLesson | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<Set<string>>(new Set());
  const [autoPlay, setAutoPlay] = useState(false);

  const step = selectedLesson?.steps[currentStep];

  // Highlight components when step changes
  useEffect(() => {
    if (!step) return;
    // Highlight first component
    if (step.highlightComponents.length > 0) {
      selectComponent(step.highlightComponents[0]);
      hoverComponent(step.highlightComponents[0]);
    }
    return () => {
      hoverComponent(null);
    };
  }, [step, selectComponent, hoverComponent]);

  // Auto-play timer
  useEffect(() => {
    if (!autoPlay || !selectedLesson) return;
    const timer = setInterval(() => {
      setCurrentStep(prev => {
        const next = prev + 1;
        if (next >= selectedLesson.steps.length) {
          setAutoPlay(false);
          return prev;
        }
        return next;
      });
    }, 8000);
    return () => clearInterval(timer);
  }, [autoPlay, selectedLesson]);

  const goNext = () => {
    if (!selectedLesson) return;
    markComplete();
    if (currentStep < selectedLesson.steps.length - 1) {
      setCurrentStep(prev => prev + 1);
      setQuizAnswer(null);
      setQuizSubmitted(false);
    }
  };

  const goPrev = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
      setQuizAnswer(null);
      setQuizSubmitted(false);
    }
  };

  const markComplete = () => {
    if (step) {
      setCompletedSteps(prev => new Set([...prev, step.id]));
    }
  };

  const startLesson = (lesson: TutorialLesson) => {
    setSelectedLesson(lesson);
    setCurrentStep(0);
    setQuizAnswer(null);
    setQuizSubmitted(false);
  };

  const exitLesson = () => {
    setSelectedLesson(null);
    setCurrentStep(0);
    setAutoPlay(false);
    selectComponent(null);
    hoverComponent(null);
  };

  const totalCompleted = tutorials.reduce((acc, l) => 
    acc + l.steps.filter(s => completedSteps.has(s.id)).length, 0
  );
  const totalSteps = tutorials.reduce((acc, l) => acc + l.steps.length, 0);

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="absolute top-14 left-2 z-30 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-card/90 backdrop-blur-sm border border-border text-[10px] font-mono font-bold text-muted-foreground hover:text-foreground hover:border-primary/50 transition-all"
      >
        <GraduationCap className="w-3.5 h-3.5" />
        EĞİTİM MODU
        {totalCompleted > 0 && (
          <span className="ml-1 px-1.5 py-0.5 rounded-full bg-primary/20 text-primary text-[8px]">
            {totalCompleted}/{totalSteps}
          </span>
        )}
      </button>
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        className="absolute top-2 left-12 z-30 w-80 max-h-[calc(100%-16px)] bg-card/95 backdrop-blur-sm border border-border rounded-lg shadow-xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-3 py-2 border-b border-border bg-primary/5 shrink-0">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-primary" />
            <span className="text-[11px] font-mono font-bold text-foreground">
              {selectedLesson ? selectedLesson.title : 'İNTERAKTİF EĞİTİM'}
            </span>
          </div>
          <div className="flex items-center gap-1">
            {selectedLesson && (
              <button onClick={exitLesson} className="text-[9px] font-mono text-muted-foreground hover:text-foreground px-1.5 py-0.5 rounded hover:bg-secondary transition-colors">
                ← Dersler
              </button>
            )}
            <button onClick={() => { setIsOpen(false); exitLesson(); }} className="text-muted-foreground hover:text-foreground transition-colors">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto flex-1">
          {!selectedLesson ? (
            /* Lesson list */
            <div className="p-3 space-y-2">
              <div className="text-[9px] font-mono text-muted-foreground mb-2">
                Devre şemasını adım adım öğrenmek için bir ders seçin:
              </div>
              {/* Progress bar */}
              <div className="flex items-center gap-2 mb-3">
                <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all"
                    style={{ width: `${(totalCompleted / totalSteps) * 100}%` }}
                  />
                </div>
                <span className="text-[8px] font-mono text-muted-foreground">{totalCompleted}/{totalSteps}</span>
              </div>

              {tutorials.map(lesson => {
                const completed = lesson.steps.filter(s => completedSteps.has(s.id)).length;
                const isComplete = completed === lesson.steps.length;
                return (
                  <button
                    key={lesson.id}
                    onClick={() => startLesson(lesson)}
                    className="w-full text-left p-3 rounded-lg border border-border hover:border-primary/40 hover:bg-primary/5 transition-all group"
                  >
                    <div className="flex items-start gap-2.5">
                      <span className="text-lg">{lesson.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold text-foreground group-hover:text-primary transition-colors">
                            {lesson.title}
                          </span>
                          {isComplete && <CheckCircle2 className="w-3 h-3 text-green-500" />}
                        </div>
                        <div className="text-[8px] font-mono text-muted-foreground mt-0.5">{lesson.subtitle}</div>
                        <div className="flex items-center gap-2 mt-1.5">
                          <div className="flex-1 h-1 bg-secondary rounded-full overflow-hidden">
                            <div className="h-full bg-primary/60 rounded-full transition-all" style={{ width: `${(completed / lesson.steps.length) * 100}%` }} />
                          </div>
                          <span className="text-[7px] font-mono text-muted-foreground">{completed}/{lesson.steps.length}</span>
                        </div>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-colors mt-0.5" />
                    </div>
                  </button>
                );
              })}

              {totalCompleted > 0 && (
                <button
                  onClick={() => { setCompletedSteps(new Set()); }}
                  className="w-full flex items-center justify-center gap-1.5 py-2 text-[9px] font-mono text-muted-foreground hover:text-foreground transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  İlerlemeyi sıfırla
                </button>
              )}
            </div>
          ) : step ? (
            /* Step view */
            <div className="p-3">
              {/* Step progress */}
              <div className="flex items-center gap-1 mb-3">
                {selectedLesson.steps.map((s, i) => (
                  <button
                    key={s.id}
                    onClick={() => { setCurrentStep(i); setQuizAnswer(null); setQuizSubmitted(false); }}
                    className={`flex-1 h-1.5 rounded-full transition-all cursor-pointer ${
                      i === currentStep
                        ? 'bg-primary'
                        : completedSteps.has(s.id)
                        ? 'bg-primary/40'
                        : 'bg-secondary'
                    }`}
                  />
                ))}
              </div>

              {/* Step content */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="text-[11px] font-mono font-bold text-primary mb-1">{step.title}</div>
                  <div className="text-[9px] font-mono text-foreground leading-relaxed mb-3">{step.description}</div>

                  {/* Highlighted components chips */}
                  <div className="flex flex-wrap gap-1 mb-2">
                    {step.highlightComponents.map(id => (
                      <button
                        key={id}
                        onClick={() => { selectComponent(id); hoverComponent(id); setTimeout(() => hoverComponent(null), 2000); }}
                        className="px-2 py-0.5 rounded bg-primary/10 border border-primary/30 text-[8px] font-mono text-primary hover:bg-primary/20 transition-colors"
                      >
                        📍 {id}
                      </button>
                    ))}
                  </div>

                  {/* Tip */}
                  {step.tip && (
                    <div className="flex items-start gap-1.5 p-2 rounded bg-accent/10 border border-accent/20 mb-3">
                      <Lightbulb className="w-3 h-3 text-accent shrink-0 mt-0.5" />
                      <span className="text-[8px] font-mono text-accent leading-relaxed">{step.tip}</span>
                    </div>
                  )}

                  {/* Quiz */}
                  {step.quiz && (
                    <div className="p-2.5 rounded-lg border border-border bg-background/50 mb-3">
                      <div className="text-[9px] font-mono font-bold text-foreground mb-2">
                        🧠 {step.quiz.question}
                      </div>
                      <div className="space-y-1">
                        {step.quiz.options.map((opt, i) => {
                          const isCorrect = i === step.quiz!.correctIndex;
                          const isSelected = quizAnswer === i;
                          let borderClass = 'border-border';
                          let bgClass = '';
                          if (quizSubmitted && isSelected) {
                            borderClass = isCorrect ? 'border-green-500' : 'border-destructive';
                            bgClass = isCorrect ? 'bg-green-500/10' : 'bg-destructive/10';
                          } else if (quizSubmitted && isCorrect) {
                            borderClass = 'border-green-500/50';
                            bgClass = 'bg-green-500/5';
                          } else if (isSelected) {
                            borderClass = 'border-primary';
                            bgClass = 'bg-primary/5';
                          }
                          return (
                            <button
                              key={i}
                              onClick={() => { if (!quizSubmitted) setQuizAnswer(i); }}
                              className={`w-full text-left px-2.5 py-1.5 rounded border ${borderClass} ${bgClass} text-[8px] font-mono text-foreground transition-all ${!quizSubmitted ? 'hover:border-primary/50 cursor-pointer' : ''}`}
                            >
                              {String.fromCharCode(65 + i)}) {opt}
                              {quizSubmitted && isCorrect && ' ✓'}
                              {quizSubmitted && isSelected && !isCorrect && ' ✗'}
                            </button>
                          );
                        })}
                      </div>
                      {quizAnswer !== null && !quizSubmitted && (
                        <button
                          onClick={() => setQuizSubmitted(true)}
                          className="mt-2 w-full py-1.5 rounded bg-primary text-primary-foreground text-[9px] font-mono font-bold hover:bg-primary/90 transition-colors"
                        >
                          Cevabı Kontrol Et
                        </button>
                      )}
                      {quizSubmitted && (
                        <div className={`mt-2 text-[8px] font-mono ${quizAnswer === step.quiz!.correctIndex ? 'text-green-500' : 'text-destructive'}`}>
                          {quizAnswer === step.quiz!.correctIndex ? '✓ Doğru! Harika!' : `✗ Yanlış. Doğru cevap: ${step.quiz!.options[step.quiz!.correctIndex]}`}
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          ) : null}
        </div>

        {/* Navigation footer */}
        {selectedLesson && (
          <div className="shrink-0 flex items-center justify-between px-3 py-2 border-t border-border bg-background/50">
            <button
              onClick={goPrev}
              disabled={currentStep === 0}
              className="flex items-center gap-1 text-[9px] font-mono text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-3 h-3" /> Önceki
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setAutoPlay(!autoPlay)}
                className={`p-1 rounded transition-colors ${autoPlay ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                title={autoPlay ? 'Durdur' : 'Otomatik oynat'}
              >
                <Play className={`w-3 h-3 ${autoPlay ? 'fill-primary' : ''}`} />
              </button>
              <span className="text-[8px] font-mono text-muted-foreground">
                {currentStep + 1}/{selectedLesson.steps.length}
              </span>
            </div>

            <button
              onClick={goNext}
              disabled={currentStep >= selectedLesson.steps.length - 1}
              className="flex items-center gap-1 text-[9px] font-mono text-primary hover:text-primary/80 disabled:opacity-30 disabled:cursor-not-allowed transition-colors font-bold"
            >
              Sonraki <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
};

export default SchematicTutorial;
