import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Gauge, AlertTriangle, Wrench, BookOpen, Shield, Zap, Eye, HelpCircle, Library, Cable, Plug, FileText, ChevronRight } from 'lucide-react';
import { elevatorComponents } from '@/data/elevatorComponents';
import { faultScenarios } from '@/data/faultScenarios';
import { inspectionChecklist } from '@/data/inspectionChecklist';
import { useI18n } from '@/lib/i18n';

interface SearchResult {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  icon: React.ReactNode;
  path: string;
  keywords: string;
}

// Build search index
const buildIndex = (): SearchResult[] => {
  const results: SearchResult[] = [];

  // Pages
  const pages = [
    { id: 'p-sim', title: 'Simülatör', subtitle: '3D asansör modeli', category: 'Sayfa', icon: <Gauge className="w-4 h-4" />, path: '/simulator', keywords: 'simulator 3d model asansör elevator' },
    { id: 'p-faults', title: 'Arıza Lab', subtitle: 'Arıza senaryoları', category: 'Sayfa', icon: <AlertTriangle className="w-4 h-4" />, path: '/faults', keywords: 'arıza fault hata error lab' },
    { id: 'p-panel', title: 'Pano Lab', subtitle: 'Kumanda panosu', category: 'Sayfa', icon: <Wrench className="w-4 h-4" />, path: '/panel', keywords: 'pano panel kumanda control board' },
    { id: 'p-builder', title: 'Pano Kur', subtitle: 'Adım adım pano montajı', category: 'Sayfa', icon: <Cable className="w-4 h-4" />, path: '/builder', keywords: 'pano kur build montaj mount' },
    { id: 'p-motor', title: 'Motor Bağlantı', subtitle: 'Motor bağlantı eğitimi', category: 'Sayfa', icon: <Plug className="w-4 h-4" />, path: '/motor', keywords: 'motor bağlantı connection yıldız üçgen star delta encoder' },
    { id: 'p-electrical', title: 'Temel Elektrik', subtitle: 'Ohm, AC/DC, 3 faz', category: 'Sayfa', icon: <Zap className="w-4 h-4" />, path: '/electrical', keywords: 'elektrik electrical ohm ac dc faz phase volt amper' },
    { id: 'p-schematics', title: 'Şema Okuma', subtitle: 'Elektrik şeması pratiği', category: 'Sayfa', icon: <Eye className="w-4 h-4" />, path: '/schematics', keywords: 'şema schematic devre circuit sembol symbol klemens terminal' },
    { id: 'p-tools', title: 'Alet Rehberi', subtitle: 'Teknisyen aletleri', category: 'Sayfa', icon: <Wrench className="w-4 h-4" />, path: '/tools', keywords: 'alet tool multimetre pense tornavida megger' },
    { id: 'p-troubleshoot', title: 'Sorun Giderme', subtitle: 'Akış şemaları', category: 'Sayfa', icon: <HelpCircle className="w-4 h-4" />, path: '/troubleshoot', keywords: 'sorun giderme troubleshoot akış flowchart karar decision' },
    { id: 'p-encyclopedia', title: 'Ansiklopedi', subtitle: 'Bileşen ansiklopedisi', category: 'Sayfa', icon: <Library className="w-4 h-4" />, path: '/encyclopedia', keywords: 'ansiklopedi encyclopedia bileşen component' },
    { id: 'p-inspection', title: 'Denetim', subtitle: 'Periyodik kontrol', category: 'Sayfa', icon: <Shield className="w-4 h-4" />, path: '/inspection', keywords: 'denetim inspection kontrol periyodik periodic' },
    { id: 'p-learn', title: 'Öğrenme Merkezi', subtitle: 'Senaryo bazlı eğitim', category: 'Sayfa', icon: <BookOpen className="w-4 h-4" />, path: '/learn', keywords: 'öğrenme learn eğitim training' },
    { id: 'p-cards', title: 'Referans Kartları', subtitle: 'Yazdırılabilir saha kartları', category: 'Sayfa', icon: <FileText className="w-4 h-4" />, path: '/cards', keywords: 'kart card referans reference yazdır print pdf' },
    { id: 'p-progress', title: 'İlerleme Takibi', subtitle: 'Rozet ve sertifika', category: 'Sayfa', icon: <Shield className="w-4 h-4" />, path: '/progress', keywords: 'ilerleme progress rozet badge sertifika certificate' },
  ];
  results.push(...pages);

  // Components
  elevatorComponents.forEach(c => {
    results.push({
      id: `comp-${c.id}`,
      title: c.name,
      subtitle: c.nameEn + ' — ' + c.description.substring(0, 60),
      category: 'Bileşen',
      icon: <Wrench className="w-4 h-4" />,
      path: '/encyclopedia',
      keywords: `${c.name} ${c.nameEn} ${c.alternativeName || ''} ${c.description} ${c.function} ${c.location}`.toLowerCase(),
    });
  });

  // Fault scenarios
  faultScenarios.forEach(f => {
    results.push({
      id: `fault-${f.id}`,
      title: f.name,
      subtitle: f.nameEn + ' — ' + f.description.substring(0, 60),
      category: 'Arıza',
      icon: <AlertTriangle className="w-4 h-4" />,
      path: '/faults',
      keywords: `${f.name} ${f.nameEn} ${f.description} ${f.symptoms.join(' ')} ${f.solution}`.toLowerCase(),
    });
  });

  // Inspection items
  inspectionChecklist.forEach(item => {
    results.push({
      id: `insp-${item.id}`,
      title: item.item,
      subtitle: `${item.category} — ${item.standard}`,
      category: 'Denetim',
      icon: <Shield className="w-4 h-4" />,
      path: '/inspection',
      keywords: `${item.item} ${item.category} ${item.standard}`.toLowerCase(),
    });
  });

  return results;
};

const GlobalSearch = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { t } = useI18n();
  const searchIndex = useMemo(buildIndex, []);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase().trim();
    const terms = q.split(/\s+/);
    return searchIndex
      .filter(item => {
        const searchable = `${item.title} ${item.subtitle} ${item.keywords}`.toLowerCase();
        return terms.every(term => searchable.includes(term));
      })
      .slice(0, 12);
  }, [query, searchIndex]);

  const handleSelect = useCallback((path: string) => {
    navigate(path);
    setOpen(false);
    setQuery('');
  }, [navigate]);

  // Ctrl+K shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen(prev => !prev);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Group results by category
  const grouped = useMemo(() => {
    const groups: Record<string, SearchResult[]> = {};
    results.forEach(r => {
      if (!groups[r.category]) groups[r.category] = [];
      groups[r.category].push(r);
    });
    return groups;
  }, [results]);

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-secondary hover:bg-secondary/80 transition-colors"
      >
        <Search className="w-3 h-3 text-muted-foreground" />
        <span className="text-[10px] text-muted-foreground hidden sm:inline">
          {t('common.search')}
        </span>
        <kbd className="hidden sm:inline text-[9px] font-mono text-muted-foreground bg-background px-1 rounded border border-border">
          ⌘K
        </kbd>
      </button>

      {/* Modal */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-start justify-center pt-[15vh]"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              onClick={e => e.stopPropagation()}
              className="w-full max-w-lg mx-4 bg-card border border-border rounded-xl shadow-2xl overflow-hidden"
            >
              {/* Search input */}
              <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
                <Search className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                <input
                  autoFocus
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder={t('common.search')}
                  className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
                />
                {query && (
                  <button onClick={() => setQuery('')}>
                    <X className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                  </button>
                )}
                <kbd className="text-[9px] font-mono text-muted-foreground bg-secondary px-1.5 py-0.5 rounded border border-border">
                  ESC
                </kbd>
              </div>

              {/* Results */}
              <div className="max-h-[50vh] overflow-y-auto">
                {query.trim() && results.length === 0 && (
                  <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                    Sonuç bulunamadı
                  </div>
                )}

                {Object.entries(grouped).map(([category, items]) => (
                  <div key={category}>
                    <div className="px-4 py-1.5 text-[9px] font-mono font-bold text-muted-foreground bg-secondary/30 sticky top-0">
                      {category.toUpperCase()} ({items.length})
                    </div>
                    {items.map(item => (
                      <button
                        key={item.id}
                        onClick={() => handleSelect(item.path)}
                        className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-secondary/50 transition-colors text-left"
                      >
                        <span className="text-muted-foreground flex-shrink-0">{item.icon}</span>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-foreground truncate">{item.title}</div>
                          <div className="text-[11px] text-muted-foreground truncate">{item.subtitle}</div>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                      </button>
                    ))}
                  </div>
                ))}

                {!query.trim() && (
                  <div className="px-4 py-6 text-center text-xs text-muted-foreground">
                    Sayfa, bileşen, arıza veya denetim maddesi ara...
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default GlobalSearch;
