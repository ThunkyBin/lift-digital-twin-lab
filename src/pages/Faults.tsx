import Header from '@/components/layout/Header';
import ModuleCompleteButton from '@/components/progress/ModuleCompleteButton';
import { useI18n } from '@/lib/i18n';
import { faultScenarios } from '@/data/faultScenarios';
import { AlertTriangle, ChevronRight, Search, Play } from 'lucide-react';
import { useState, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { motion, AnimatePresence } from 'framer-motion';
import { useElevatorStore } from '@/store/elevatorStore';
import { useNavigate } from 'react-router-dom';

const severityColors = {
  beginner: 'bg-safety-green/10 text-safety-green border-safety-green/20',
  intermediate: 'bg-safety-yellow/10 text-safety-yellow border-safety-yellow/20',
  advanced: 'bg-safety-red/10 text-safety-red border-safety-red/20',
};

const severityLabels = {
  beginner: 'Başlangıç',
  intermediate: 'Orta',
  advanced: 'İleri',
};

const categoryLabels: Record<string, string> = {
  door: 'Kapı',
  motor: 'Motor',
  safety: 'Güvenlik',
  electrical: 'Elektrik',
  mechanical: 'Mekanik',
  sensor: 'Sensör',
  hydraulic: 'Hidrolik',
  communication: 'Haberleşme',
  controller: 'Kumanda',
};

const categoryColors: Record<string, string> = {
  door: 'hsl(142 60% 40%)',
  motor: 'hsl(210 70% 50%)',
  safety: 'hsl(0 70% 50%)',
  electrical: 'hsl(48 90% 50%)',
  mechanical: 'hsl(220 10% 50%)',
  sensor: 'hsl(270 50% 55%)',
  hydraulic: 'hsl(190 60% 45%)',
  communication: 'hsl(30 70% 50%)',
  controller: 'hsl(310 50% 50%)',
};

const elevatorTypeLabels: Record<string, string> = {
  all: 'Genel',
  mrl: 'MRL (Makine Dairesiz)',
  geared: 'Dişlili',
  hydraulic: 'Hidrolik',
  freight: 'Yük/Monşarj',
};

const controllerBrandLabels: Record<string, string> = {
  arkel: 'ARKEL',
  kone: 'KONE',
  otis: 'OTIS',
  schindler: 'Schindler',
  thyssen: 'ThyssenKrupp',
  yilmaz: 'Yılmaz',
  generic: 'Genel/PLC',
};

const Faults = () => {
  const [search, setSearch] = useState('');
  const [selectedFault, setSelectedFault] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeType, setActiveType] = useState<string | null>(null);
  const [activeBrand, setActiveBrand] = useState<string | null>(null);
  const { activateFault, setViewMode } = useElevatorStore();
  const navigate = useNavigate();

  const handleSimulate = (faultId: string) => {
    activateFault(faultId);
    setViewMode('schematic');
    navigate('/simulator');
  };

  const filtered = useMemo(() => {
    return faultScenarios.filter(f => {
      if (activeCategory && f.category !== activeCategory) return false;
      if (activeType && (f.elevatorType || 'all') !== activeType) return false;
      if (activeBrand && (f.controllerBrand || 'generic') !== activeBrand) return false;
      if (!search) return true;
      const q = search.toLowerCase();
      return f.name.toLowerCase().includes(q) || f.nameEn.toLowerCase().includes(q) || f.description.toLowerCase().includes(q);
    });
  }, [search, activeCategory, activeType, activeBrand]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    faultScenarios.forEach(f => { counts[f.category] = (counts[f.category] || 0) + 1; });
    return counts;
  }, []);

  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    faultScenarios.forEach(f => {
      const t = f.elevatorType || 'all';
      counts[t] = (counts[t] || 0) + 1;
    });
    return counts;
  }, []);

  const brandCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    faultScenarios.forEach(f => {
      if (f.controllerBrand) counts[f.controllerBrand] = (counts[f.controllerBrand] || 0) + 1;
    });
    return counts;
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="pt-14 max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-safety-red/10 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-safety-red" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Arıza Laboratuvarı</h1>
              <p className="text-sm text-muted-foreground">{faultScenarios.length} arıza senaryosu — teşhis ve çözüm</p>
            </div>
          </div>
          <ModuleCompleteButton moduleId="faults" />
        </div>

        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Arıza ara..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-secondary border-border"
          />
        </div>

        {/* Elevator Type filter */}
        <div className="mb-3">
          <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider mb-1.5">Asansör Tipi</div>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setActiveType(null)}
              className={`px-3 py-1.5 rounded-full text-xs font-mono font-medium transition-colors border ${
                !activeType ? 'bg-primary text-primary-foreground border-primary' : 'bg-secondary text-muted-foreground border-border hover:border-primary/30'
              }`}
            >
              Tümü
            </button>
            {Object.entries(elevatorTypeLabels).map(([key, label]) => {
              const count = typeCounts[key] || 0;
              if (count === 0) return null;
              const isActive = activeType === key;
              return (
                <button
                  key={key}
                  onClick={() => setActiveType(isActive ? null : key)}
                  className={`px-3 py-1.5 rounded-full text-xs font-mono font-medium transition-colors border ${
                    isActive ? 'bg-primary text-primary-foreground border-primary' : 'bg-secondary text-muted-foreground border-border hover:border-primary/30'
                  }`}
                >
                  {label} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Controller Brand filter */}
        <div className="mb-3">
          <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider mb-1.5">Kumanda Kartı</div>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setActiveBrand(null)}
              className={`px-3 py-1.5 rounded-full text-xs font-mono font-medium transition-colors border ${
                !activeBrand ? 'bg-primary text-primary-foreground border-primary' : 'bg-secondary text-muted-foreground border-border hover:border-primary/30'
              }`}
            >
              Tümü
            </button>
            {Object.entries(controllerBrandLabels).map(([key, label]) => {
              const count = brandCounts[key] || 0;
              if (count === 0) return null;
              const isActive = activeBrand === key;
              return (
                <button
                  key={key}
                  onClick={() => setActiveBrand(isActive ? null : key)}
                  className={`px-3 py-1.5 rounded-full text-xs font-mono font-medium transition-colors border ${
                    isActive ? 'bg-primary text-primary-foreground border-primary' : 'bg-secondary text-muted-foreground border-border hover:border-primary/30'
                  }`}
                >
                  {label} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Category filter tags */}
        <div className="mb-3">
          <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider mb-1.5">Kategori</div>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setActiveCategory(null)}
              className={`px-3 py-1.5 rounded-full text-xs font-mono font-medium transition-colors border ${
                !activeCategory ? 'bg-primary text-primary-foreground border-primary' : 'bg-secondary text-muted-foreground border-border hover:border-primary/30'
              }`}
            >
              Tümü
            </button>
            {Object.entries(categoryLabels).map(([key, label]) => {
              const count = categoryCounts[key] || 0;
              if (count === 0) return null;
              const isActive = activeCategory === key;
              const color = categoryColors[key];
              return (
                <button
                  key={key}
                  onClick={() => setActiveCategory(isActive ? null : key)}
                  className="px-3 py-1.5 rounded-full text-xs font-mono font-medium transition-colors border"
                  style={{
                    backgroundColor: isActive ? color : color + '15',
                    color: isActive ? '#fff' : color,
                    borderColor: isActive ? color : color + '40',
                  }}
                >
                  {label} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Active filter count & clear */}
        {(activeCategory || activeType || activeBrand || search) && (
          <div className="flex items-center justify-between mb-4 px-3 py-2 rounded-lg bg-secondary/50 border border-border">
            <span className="text-xs text-muted-foreground font-mono">
              {filtered.length} / {faultScenarios.length} arıza gösteriliyor
            </span>
            <button
              onClick={() => { setActiveCategory(null); setActiveType(null); setActiveBrand(null); setSearch(''); }}
              className="text-xs text-primary hover:underline font-mono"
            >
              Filtreleri Temizle
            </button>
          </div>
        )}

        <div className="space-y-3">
          {filtered.map((fault) => {
            const isOpen = selectedFault === fault.id;
            return (
              <div key={fault.id} className="industrial-panel overflow-hidden">
                <button
                  onClick={() => setSelectedFault(isOpen ? null : fault.id)}
                  className="flex items-center gap-3 w-full px-4 py-3 text-left hover:bg-secondary/30 transition-colors"
                >
                  <AlertTriangle className="w-4 h-4 text-safety-yellow flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-foreground">{fault.name}</div>
                    <div className="text-xs font-mono text-muted-foreground">{fault.nameEn}</div>
                  </div>
                  <span className={`safety-badge border flex-shrink-0 ${severityColors[fault.difficulty]}`}>
                    {severityLabels[fault.difficulty]}
                  </span>
                  <span
                    className="safety-badge flex-shrink-0 border"
                    style={{
                      backgroundColor: categoryColors[fault.category] + '15',
                      color: categoryColors[fault.category],
                      borderColor: categoryColors[fault.category] + '40',
                    }}
                  >
                    {categoryLabels[fault.category]}
                  </span>
                  <ChevronRight className={`w-4 h-4 text-muted-foreground transition-transform flex-shrink-0 ${isOpen ? 'rotate-90' : ''}`} />
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-4 border-t border-border/50 pt-3 text-xs space-y-4">
                        <p className="text-muted-foreground">{fault.description}</p>

                        <div>
                          <h4 className="font-medium text-foreground mb-1">Belirtiler:</h4>
                          <ul className="list-disc list-inside text-muted-foreground space-y-0.5">
                            {fault.symptoms.map((s, i) => <li key={i}>{s}</li>)}
                          </ul>
                        </div>

                        <div>
                          <h4 className="font-medium text-foreground mb-1">Teşhis Adımları:</h4>
                          <ol className="space-y-1">
                            {fault.diagnosticSteps.map((step, i) => (
                              <li key={i} className="flex items-start gap-2 text-muted-foreground">
                                <span className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center flex-shrink-0 text-[10px] font-bold mt-0.5">
                                  {i + 1}
                                </span>
                                <span>{step}</span>
                              </li>
                            ))}
                          </ol>
                        </div>

                        <div className="p-3 rounded bg-safety-green/5 border border-safety-green/20">
                          <h4 className="font-medium text-safety-green mb-1">✓ Çözüm:</h4>
                          <p className="text-muted-foreground">{fault.solution}</p>
                        </div>

                        <button
                          onClick={() => handleSimulate(fault.id)}
                          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-safety-red/10 border border-safety-red/30 text-safety-red hover:bg-safety-red/20 transition-colors font-mono text-xs font-bold"
                        >
                          <Play className="w-3.5 h-3.5" />
                          Simülatörde Simüle Et
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">
            Arama kriterinize uygun arıza bulunamadı.
          </div>
        )}
      </div>
    </div>
  );
};

export default Faults;
