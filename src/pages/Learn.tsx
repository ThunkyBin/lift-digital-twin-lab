import Header from '@/components/layout/Header';
import ModuleCompleteButton from '@/components/progress/ModuleCompleteButton';
import { BookOpen, ChevronRight, Play, Zap, Cable, Wrench, Shield, AlertTriangle, HelpCircle, Monitor, ScanSearch, Trophy, Lock, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useProgressStore } from '@/store/progressStore';

// ═══════════════════════════════════════
// LEARNING TRACKS
// ═══════════════════════════════════════
type TrackId = 'beginner' | 'intermediate' | 'advanced';

interface LearningModule {
  id: string;
  title: string;
  description: string;
  duration: string;
  link: string;
  icon: typeof BookOpen;
  objectives: string[];
  prerequisites?: string[];
}

interface LearningTrack {
  id: TrackId;
  title: string;
  subtitle: string;
  icon: string;
  color: string;
  borderColor: string;
  modules: LearningModule[];
}

const learningTracks: LearningTrack[] = [
  {
    id: 'beginner',
    title: 'Başlangıç Seviyesi',
    subtitle: 'Asansör dünyasına ilk adım — temel kavramlar ve bileşenler',
    icon: '🌱',
    color: 'bg-emerald-500/10 text-emerald-600',
    borderColor: 'border-emerald-500/20',
    modules: [
      {
        id: 'electrical-basics',
        title: 'Temel Elektrik Eğitimi',
        description: 'Ohm kanunu, AC/DC farkı, 3 faz sistemi ve güç hesaplamaları. İnteraktif hesaplayıcılar ve mini sınav ile öğren.',
        duration: '45 dk',
        link: '/electrical',
        icon: Zap,
        objectives: [
          'Gerilim, akım ve direnç ilişkisini anlama',
          'AC ve DC akım farkını kavrama',
          '3 fazlı sistem ve kablo renk kodlarını öğrenme',
          'Motor akımı hesaplama formülünü kullanabilme',
        ],
      },
      {
        id: 'know-elevator',
        title: 'Asansörü Tanı — Bileşen Ansiklopedisi',
        description: 'Bir asansörün tüm mekanik ve elektriksel bileşenlerini tanı. Her parçanın görevini ve çalışma prensibini öğren.',
        duration: '30 dk',
        link: '/encyclopedia',
        icon: BookOpen,
        objectives: [
          'Asansör ana bileşenlerini (motor, fren, regülatör, tampon) tanıma',
          'Kumanda panosu elemanlarını (kontaktör, röle, sigorta) tanıma',
          'Her bileşenin asansör güvenliğindeki rolünü anlama',
        ],
      },
      {
        id: 'motor-connection',
        title: 'Motor Bağlantı Eğitimi',
        description: 'Kablo renk kodları, yıldız-üçgen bağlantı, encoder ve multimetre ile ölçüm alıştırmaları.',
        duration: '40 dk',
        link: '/motor',
        icon: Cable,
        objectives: [
          'L1-L2-L3-N-PE kablo renklerini bilme',
          'Yıldız ve üçgen bağlantı arasındaki farkı kavrama',
          'Encoder ve termistör kablolarını doğru bağlayabilme',
          'Motor sargı direncini multimetre ile ölçebilme',
        ],
      },
    ],
  },
  {
    id: 'intermediate',
    title: 'Orta Seviye',
    subtitle: 'Panel okuma, arıza teşhisi ve karar ağaçları',
    icon: '⚡',
    color: 'bg-amber-500/10 text-amber-600',
    borderColor: 'border-amber-500/20',
    modules: [
      {
        id: 'panel-intro',
        title: 'Kumanda Panosu Elemanlarını Öğren',
        description: 'PanelLab\'da kontaktör, röle, sigorta, sürücü ve kumanda kartı gibi pano bileşenlerini yakın plandan keşfet.',
        duration: '30 dk',
        link: '/panel',
        icon: Monitor,
        prerequisites: ['electrical-basics'],
        objectives: [
          'Pano içindeki her elemanın konumunu bilme',
          'Güç, emniyet ve haberleşme zincirlerini ayırt etme',
          'ARKEL kumanda kartı temel fonksiyonlarını anlama',
        ],
      },
      {
        id: 'safety-chain',
        title: 'Emniyet Zincirini Takip Et',
        description: 'Simülatörde seri bağlı emniyet kontaklarını ve hareket iznini incele.',
        duration: '25 dk',
        link: '/simulator',
        icon: Shield,
        prerequisites: ['panel-intro'],
        objectives: [
          'Seri emniyet kontaklarının görevini açıklama',
          'Bir kontak açıldığında simülatörde hareket izninin durumunu gözlemleme',
        ],
      },
      {
        id: 'schematic-reading',
        title: 'Şema Okuma',
        description: 'Güç, emniyet ve haberleşme zincirlerini elektrik şeması üzerinden oku ve takip et.',
        duration: '35 dk',
        link: '/schematics',
        icon: ScanSearch,
        prerequisites: ['electrical-basics', 'panel-intro'],
        objectives: [
          'Güç devresi şemasını okuyabilme',
          'Emniyet zinciri şemasını takip edebilme',
          'Haberleşme (CAN-bus) bağlantılarını anlama',
        ],
      },
      {
        id: 'troubleshoot-trees',
        title: 'Arıza Teşhis Karar Ağaçları',
        description: 'Belirti bazlı adım adım karar ağaçlarıyla arıza teşhisi mantığını öğren.',
        duration: '25 dk',
        link: '/troubleshoot',
        icon: HelpCircle,
        prerequisites: ['panel-intro'],
        objectives: [
          'Asansör hareket etmiyor senaryosunu teşhis edebilme',
          'Kapı arızası karar ağacını takip edebilme',
          'Tesviye problemi ve ses/titreşim teşhisi yapabilme',
        ],
      },
      {
        id: 'tool-guide',
        title: 'Alet Rehberi',
        description: 'Sahada hangi alet neyi ölçer, hangi arızayı ayırt eder — önce burada hatırla.',
        duration: '20 dk',
        link: '/tools',
        icon: Wrench,
        objectives: [
          'Multimetre, pens ampermetre, megohmmetre kullanımını bilme',
          'Doğru alet seçimini yapabilme',
          'Ölçüm güvenliği kurallarını bilme',
        ],
      },
    ],
  },
  {
    id: 'advanced',
    title: 'İleri Seviye',
    subtitle: 'Arıza simülasyonları, denetim ve tampon modeli',
    icon: '🏆',
    color: 'bg-rose-500/10 text-rose-600',
    borderColor: 'border-rose-500/20',
    modules: [
      {
        id: 'buffer-lab',
        title: 'Tampon: Hareketten Enerjiye',
        description: 'Kütle, hız ve enerji ilişkisini idealize tampon animasyonuyla incele.',
        duration: '15 dk',
        link: '/learn/buffer',
        icon: Zap,
        prerequisites: ['know-elevator'],
        objectives: [
          'Hız ve kütle değişimlerinin kinetik enerjiye etkisini karşılaştırma',
          'Yaylı ve hidrolik tampon modellerini ayırt etme',
          'Enerji sınırı ile dönüş sinyali arasındaki farkı açıklama',
        ],
      },
      {
        id: 'fault-lab',
        title: 'Arıza Laboratuvarı',
        description: 'Tüm arıza kütüphanesini tara, interaktif senaryoları PanelLab\'da çöz.',
        duration: '60 dk+',
        link: '/faults',
        icon: AlertTriangle,
        prerequisites: ['schematic-reading', 'troubleshoot-trees'],
        objectives: [
          'Kapı, motor, güvenlik arızalarını teşhis ve çözme',
          'VVVF sürücü hata kodlarını anlama',
          'İnteraktif PanelLab oturumlarında arıza giderme',
        ],
      },
      {
        id: 'motor-drive',
        title: 'Motor Sürücü Mantığını Anla',
        description: 'Simülatörde sürücü, enkoder geri beslemesi ve fren sırasını incele.',
        duration: '35 dk',
        link: '/simulator',
        icon: Zap,
        objectives: [
          'Sürücü ve enkoder geri beslemesinin görevlerini ayırt etme',
          'Hareket öncesi ve duruş sırasındaki durum değişikliklerini gözlemleme',
        ],
      },
      {
        id: 'inspection',
        title: 'Denetim ve Kanıt Mantığı',
        description: 'Periyodik kontrol checklist\'i üzerinden ölçüm ve gözlemi denetim maddesiyle bağla.',
        duration: '30 dk',
        link: '/inspection',
        icon: Shield,
        prerequisites: ['tool-guide', 'fault-lab'],
        objectives: [
          'Periyodik kontrol prosedürünü bilme',
          'Ölçüm sonucunu denetim maddesiyle ilişkilendirme',
          'Uygun/uygunsuz kararını kanıtla destekleme',
        ],
      },
    ],
  },
];

const trackColors: Record<TrackId, string> = {
  beginner: 'border-emerald-500/25 bg-emerald-500/8',
  intermediate: 'border-amber-500/25 bg-amber-500/8',
  advanced: 'border-rose-500/25 bg-rose-500/8',
};

const trackBadgeColors: Record<TrackId, string> = {
  beginner: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
  intermediate: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
  advanced: 'bg-rose-500/10 text-rose-600 border-rose-500/20',
};

const Learn = () => {
  const [activeTrack, setActiveTrack] = useState<TrackId>('beginner');
  const [expandedModule, setExpandedModule] = useState<string | null>(null);
  const progress = useProgressStore((state) => state.getProgress());

  const track = learningTracks.find(t => t.id === activeTrack) ?? learningTracks[0];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="pt-14 max-w-5xl mx-auto px-4 py-8">
        {/* Hero */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Öğrenme Merkezi</h1>
              <p className="text-sm text-muted-foreground">Sıfırdan ustalığa yapılandırılmış öğrenme yolu</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 rounded-full border border-primary/15 bg-primary/8 px-3 py-1.5">
              <Trophy className="h-3.5 w-3.5 text-primary" />
              <div className="h-1.5 w-16 overflow-hidden rounded-full bg-secondary">
                <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progress}%` }} />
              </div>
              <span className="text-[10px] font-mono text-primary">{progress}%</span>
            </div>
            <ModuleCompleteButton moduleId="learn" />
          </div>
        </div>

        {/* Öğrenme Yolu Modülleri */}
        <div className="industrial-panel p-5 mb-6">
          <div className="text-[10px] font-mono uppercase tracking-[0.24em] text-primary mb-3">Öğrenme Yolu Haritası</div>
          <p className="text-sm text-muted-foreground mb-4">
            Asansörü sıfırdan öğrenmek istiyorsan aşağıdaki sırayı takip et. Her seviye bir öncekinin üzerine kuruludur.
          </p>
          <div className="flex items-center gap-2 flex-wrap">
            {learningTracks.map((t, index) => (
              <div key={t.id} className="flex items-center gap-2">
                <button
                  aria-pressed={activeTrack === t.id}
                  onClick={() => setActiveTrack(t.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all border ${
                    activeTrack === t.id
                      ? `${trackColors[t.id]} shadow-sm`
                      : 'border-border/70 bg-card text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <span>{t.icon}</span>
                  <span>{t.title}</span>
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full border ${trackBadgeColors[t.id]}`}>
                    {t.modules.length} modül
                  </span>
                </button>
                {index < learningTracks.length - 1 && (
                  <ChevronRight className="w-4 h-4 text-muted-foreground/40 hidden sm:block" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Active Track Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTrack}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
          >
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xl">{track.icon}</span>
                <h2 className="text-lg font-bold text-foreground">{track.title}</h2>
              </div>
              <p className="text-sm text-muted-foreground">{track.subtitle}</p>
            </div>

            <div className="space-y-3">
              {track.modules.map((module, index) => {
                const isExpanded = expandedModule === module.id;
                const ModuleIcon = module.icon;

                return (
                  <div key={module.id} className={`rounded-2xl border transition-all ${isExpanded ? `${trackColors[activeTrack]} shadow-sm` : 'border-border/70 bg-card'}`}>
                    <button
                      aria-expanded={isExpanded}
                      onClick={() => setExpandedModule(isExpanded ? null : module.id)}
                      className="flex items-center gap-4 w-full px-5 py-4 text-left"
                    >
                      <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-secondary flex-shrink-0 group-hover:bg-primary/10 transition-colors">
                        <span className="text-[11px] font-mono font-bold text-primary">0{index + 1}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <ModuleIcon className="w-4 h-4 text-primary flex-shrink-0" />
                          <span className="text-sm font-semibold text-foreground">{module.title}</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{module.description}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-[10px] font-mono text-muted-foreground">{module.duration}</span>
                        <ChevronRight className={`w-4 h-4 text-muted-foreground transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                      </div>
                    </button>

                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 pb-5 border-t border-border/40 pt-4">
                            <p className="text-sm text-muted-foreground leading-relaxed mb-4">{module.description}</p>

                            {module.prerequisites && module.prerequisites.length > 0 && (
                              <div className="mb-4 flex items-center gap-2 text-[11px] text-muted-foreground">
                                <Lock className="w-3.5 h-3.5" />
                                <span>Önkoşul: </span>
                                {module.prerequisites.map((p, i) => {
                                  const prereqModule = learningTracks.flatMap(t => t.modules).find(m => m.id === p);
                                  return (
                                    <span key={p} className="font-mono text-foreground">
                                      {prereqModule?.title || p}{i < module.prerequisites!.length - 1 ? ', ' : ''}
                                    </span>
                                  );
                                })}
                              </div>
                            )}

                            <div className="mb-4">
                              <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-primary mb-2">
                                Öğrenme Hedefleri
                              </div>
                              <ul className="space-y-1.5">
                                {module.objectives.map((obj, i) => (
                                  <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-primary/60 mt-0.5 flex-shrink-0" />
                                    <span>{obj}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <Link
                              to={module.link}
                              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-[0_14px_28px_-18px_rgba(217,133,19,0.5)] transition-all hover:-translate-y-0.5 hover:opacity-95"
                            >
                              <Play className="w-4 h-4" />
                              Modülü Başlat
                            </Link>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Alt bilgi */}
        <div className="mt-8 industrial-panel p-5">
          <div className="text-[10px] font-mono uppercase tracking-[0.24em] text-primary mb-2">Öğrenme İpucu</div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Her modülü bitirdikten sonra ilgili sayfadaki <strong>"Modülü Tamamla"</strong> butonuna basarak ilerleme çubuğunu güncelle.
            Ustalık seviyesine ulaşmak için tüm modülleri sırayla tamamla.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Learn;
