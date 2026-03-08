import Header from '@/components/layout/Header';
import ModuleCompleteButton from '@/components/progress/ModuleCompleteButton';
import { elevatorComponents, categoryLabels, type ElevatorComponent, type ComponentCategory } from '@/data/elevatorComponents';
import { useState, useMemo } from 'react';
import { Search, BookOpen, Zap, Shield, Cog, MonitorSmartphone, DoorOpen, Box, ChevronRight, AlertTriangle, Wrench, Info, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { motion, AnimatePresence } from 'framer-motion';

const categoryIcons: Record<ComponentCategory, React.ReactNode> = {
  electrical: <Zap className="w-5 h-5" />,
  control: <MonitorSmartphone className="w-5 h-5" />,
  drive: <Cog className="w-5 h-5" />,
  safety: <Shield className="w-5 h-5" />,
  door: <DoorOpen className="w-5 h-5" />,
  mechanical: <Cog className="w-5 h-5" />,
  cabin: <Box className="w-5 h-5" />,
  shaft: <Box className="w-5 h-5" />,
};

const categoryColors: Record<ComponentCategory, string> = {
  electrical: 'hsl(var(--safety-red))',
  control: 'hsl(var(--primary))',
  drive: 'hsl(var(--accent))',
  safety: 'hsl(var(--safety-green))',
  door: 'hsl(var(--safety-yellow))',
  mechanical: 'hsl(var(--copper))',
  cabin: 'hsl(var(--safety-blue))',
  shaft: 'hsl(var(--muted-foreground))',
};

const Encyclopedia = () => {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<ComponentCategory | 'all'>('all');
  const [selectedComponent, setSelectedComponent] = useState<ElevatorComponent | null>(null);
  const [expertMode, setExpertMode] = useState(false);

  const categories = useMemo(() => {
    const cats = new Set(elevatorComponents.map(c => c.category));
    return Array.from(cats) as ComponentCategory[];
  }, []);

  const filtered = useMemo(() => {
    return elevatorComponents.filter(c => {
      if (activeCategory !== 'all' && c.category !== activeCategory) return false;
      if (!search) return true;
      const q = search.toLowerCase();
      return c.name.toLowerCase().includes(q) || c.nameEn.toLowerCase().includes(q) || c.description.toLowerCase().includes(q);
    });
  }, [search, activeCategory]);

  const grouped = useMemo(() => {
    const groups: Record<string, ElevatorComponent[]> = {};
    filtered.forEach(c => {
      if (!groups[c.category]) groups[c.category] = [];
      groups[c.category].push(c);
    });
    return groups;
  }, [filtered]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="pt-14">
        {/* Hero */}
        <div className="bg-gradient-to-b from-primary/5 to-background px-6 py-10">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-foreground">Asansör Bileşen Ansiklopedisi</h1>
                  <p className="text-sm text-muted-foreground">Her elemanın ne olduğunu, ne işe yaradığını ve nasıl çalıştığını öğren</p>
                </div>
              </div>
              <ModuleCompleteButton moduleId="encyclopedia" />
            </div>

            {/* Search & Filters */}
            <div className="flex flex-wrap items-center gap-3 mt-6">
              <div className="relative flex-1 min-w-[250px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Bileşen ara... (kontaktör, sigorta, encoder...)"
                  className="pl-10"
                />
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  onClick={() => setActiveCategory('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-colors ${
                    activeCategory === 'all'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-muted-foreground hover:text-foreground'
                  }`}
                >
                  TÜMÜ ({elevatorComponents.length})
                </button>
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors flex items-center gap-1.5 ${
                      activeCategory === cat
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {categoryIcons[cat]}
                    {categoryLabels[cat]?.name || cat}
                  </button>
                ))}
              </div>

              {/* Expert/Beginner toggle */}
              <button
                onClick={() => setExpertMode(!expertMode)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-colors ${
                  expertMode
                    ? 'bg-accent text-accent-foreground'
                    : 'bg-secondary text-muted-foreground'
                }`}
              >
                {expertMode ? '🎓 UZMAN' : '📖 BAŞLANGIÇ'}
              </button>
            </div>
          </div>
        </div>

        {/* Component Grid */}
        <div className="max-w-6xl mx-auto px-6 py-8">
          {Object.entries(grouped).map(([cat, components]) => (
            <div key={cat} className="mb-10">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${categoryColors[cat as ComponentCategory]}20` }}>
                  <span style={{ color: categoryColors[cat as ComponentCategory] }}>{categoryIcons[cat as ComponentCategory]}</span>
                </div>
                <h2 className="text-lg font-bold text-foreground font-mono">
                  {categoryLabels[cat as ComponentCategory]?.name || cat}
                </h2>
                <span className="text-xs text-muted-foreground font-mono">({components.length})</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {components.map(comp => (
                  <motion.div
                    key={comp.id}
                    layoutId={comp.id}
                    onClick={() => setSelectedComponent(comp)}
                    className="industrial-panel p-4 cursor-pointer hover:border-primary/30 transition-colors group"
                    whileHover={{ y: -2 }}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="text-sm font-bold text-foreground">{comp.name}</h3>
                        <p className="text-[10px] font-mono text-muted-foreground">{comp.nameEn}</p>
                      </div>
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: categoryColors[comp.category] }}
                      />
                    </div>

                    <p className="text-xs text-muted-foreground leading-relaxed mb-3 line-clamp-2">
                      {expertMode ? comp.expertExplanation : comp.beginnerExplanation}
                    </p>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-secondary text-muted-foreground">
                          {comp.location}
                        </span>
                        {comp.faults.length > 0 && (
                          <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-destructive/10 text-destructive">
                            {comp.faults.length} arıza
                          </span>
                        )}
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="text-center py-20">
              <Search className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground">Aramanızla eşleşen bileşen bulunamadı</p>
            </div>
          )}
        </div>
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedComponent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSelectedComponent(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="bg-card border border-border rounded-xl shadow-2xl max-w-3xl w-full max-h-[85vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <ComponentDetail component={selectedComponent} expertMode={expertMode} onClose={() => setSelectedComponent(null)} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const ComponentDetail = ({ component: c, expertMode, onClose }: { component: ElevatorComponent; expertMode: boolean; onClose: () => void }) => {
  const color = categoryColors[c.category];

  return (
    <div>
      {/* Header */}
      <div className="sticky top-0 bg-card border-b border-border p-5 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${color}20` }}>
            <span style={{ color }}>{categoryIcons[c.category]}</span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">{c.name}</h2>
            <p className="text-xs font-mono text-muted-foreground">{c.nameEn} {c.alternativeName ? `• ${c.alternativeName}` : ''}</p>
          </div>
        </div>
        <button onClick={onClose} className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center hover:bg-destructive/20 transition-colors">
          <X className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>

      <div className="p-5 space-y-6">
        {/* Main description */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Info className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-bold text-foreground">Ne İşe Yarar?</h3>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {expertMode ? c.expertExplanation : c.beginnerExplanation}
          </p>
        </div>

        {/* Function */}
        <div className="bg-primary/5 rounded-lg p-4">
          <h3 className="text-sm font-bold text-foreground mb-2">🎯 Görevi</h3>
          <p className="text-sm text-muted-foreground">{c.function}</p>
        </div>

        {/* Technical Details Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="industrial-panel p-3">
            <h4 className="text-[10px] font-mono font-bold text-muted-foreground mb-2">📍 KONUMU</h4>
            <p className="text-sm text-foreground">{c.location}</p>
          </div>
          <div className="industrial-panel p-3">
            <h4 className="text-[10px] font-mono font-bold text-muted-foreground mb-2">🔗 BAĞLANTILAR</h4>
            <div className="flex flex-wrap gap-1">
              {c.connections.map((conn, i) => (
                <span key={i} className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-secondary text-foreground">{conn}</span>
              ))}
            </div>
          </div>
        </div>

        {/* I/O */}
        <div className="grid grid-cols-2 gap-4">
          <div className="industrial-panel p-3">
            <h4 className="text-[10px] font-mono font-bold text-muted-foreground mb-2">📥 GİRİŞLER</h4>
            <ul className="space-y-1">
              {c.inputs.map((inp, i) => (
                <li key={i} className="text-xs text-muted-foreground flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                  {inp}
                </li>
              ))}
            </ul>
          </div>
          <div className="industrial-panel p-3">
            <h4 className="text-[10px] font-mono font-bold text-muted-foreground mb-2">📤 ÇIKIŞLAR</h4>
            <ul className="space-y-1">
              {c.outputs.map((out, i) => (
                <li key={i} className="text-xs text-muted-foreground flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                  {out}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Faults */}
        {c.faults.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="w-4 h-4 text-destructive" />
              <h3 className="text-sm font-bold text-foreground">Arıza Modları ({c.faults.length})</h3>
            </div>
            <div className="space-y-3">
              {c.faults.map(fault => (
                <div key={fault.id} className="industrial-panel p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-foreground">{fault.name}</span>
                    <span className={`text-[9px] font-mono px-2 py-0.5 rounded font-bold ${
                      fault.severity === 'critical' ? 'bg-destructive/20 text-destructive' :
                      fault.severity === 'high' ? 'bg-destructive/10 text-destructive' :
                      fault.severity === 'medium' ? 'bg-accent/20 text-accent-foreground' :
                      'bg-secondary text-muted-foreground'
                    }`}>
                      {fault.severity.toUpperCase()}
                    </span>
                  </div>
                  <div className="space-y-1.5 text-xs text-muted-foreground">
                    <p><strong>Belirtiler:</strong> {fault.symptoms.join(', ')}</p>
                    <p><strong>Sebepler:</strong> {fault.causes.join(', ')}</p>
                    <p><strong>İlk Kontrol:</strong> {fault.firstCheckPoint}</p>
                    <p className="text-primary"><strong>Çözüm:</strong> {fault.solution}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Maintenance */}
        {c.maintenanceNotes.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Wrench className="w-4 h-4 text-accent" />
              <h3 className="text-sm font-bold text-foreground">Bakım Notları</h3>
            </div>
            <ul className="space-y-1.5">
              {c.maintenanceNotes.map((note, i) => (
                <li key={i} className="text-xs text-muted-foreground flex items-start gap-2">
                  <span className="text-accent mt-0.5">•</span>
                  {note}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Related */}
        {c.relatedComponents.length > 0 && (
          <div>
            <h3 className="text-sm font-bold text-foreground mb-2">🔗 İlişkili Bileşenler</h3>
            <div className="flex flex-wrap gap-2">
              {c.relatedComponents.map(relId => {
                const rel = elevatorComponents.find(e => e.id === relId);
                return rel ? (
                  <span key={relId} className="text-[10px] font-mono px-2 py-1 rounded bg-secondary text-foreground">
                    {rel.name}
                  </span>
                ) : null;
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Encyclopedia;
