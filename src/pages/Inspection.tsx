import Header from '@/components/layout/Header';
import ModuleCompleteButton from '@/components/progress/ModuleCompleteButton';
import { Shield, CheckCircle, Circle, AlertTriangle, Search, Filter } from 'lucide-react';
import { useState, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { inspectionChecklist, type InspectionItem } from '@/data/inspectionChecklist';

const Inspection = () => {
  const [checklist, setChecklist] = useState<InspectionItem[]>(inspectionChecklist);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const toggleStatus = (id: string) => {
    setChecklist(prev => prev.map(item => {
      if (item.id !== id) return item;
      const next = item.status === 'unchecked' ? 'ok' : item.status === 'ok' ? 'fail' : 'unchecked';
      return { ...item, status: next, checked: next !== 'unchecked' };
    }));
  };

  const categories = useMemo(() => {
    const seen = new Map<string, string>();
    checklist.forEach(c => { if (!seen.has(c.category)) seen.set(c.category, c.categoryColor); });
    return Array.from(seen.entries()).map(([name, color]) => ({ name, color }));
  }, [checklist]);

  const filtered = useMemo(() => {
    return checklist.filter(c => {
      if (activeCategory && c.category !== activeCategory) return false;
      if (search) {
        const q = search.toLowerCase();
        return c.item.toLowerCase().includes(q) || c.category.toLowerCase().includes(q) || c.standard.toLowerCase().includes(q);
      }
      return true;
    });
  }, [checklist, search, activeCategory]);

  const filteredCategories = useMemo(() => {
    const cats = new Map<string, string>();
    filtered.forEach(c => { if (!cats.has(c.category)) cats.set(c.category, c.categoryColor); });
    return Array.from(cats.entries()).map(([name, color]) => ({ name, color }));
  }, [filtered]);

  const total = filtered.length;
  const checked = filtered.filter(c => c.checked).length;
  const passed = filtered.filter(c => c.status === 'ok').length;
  const failed = filtered.filter(c => c.status === 'fail').length;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="pt-14 max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-safety-blue/10 flex items-center justify-center">
              <Shield className="w-5 h-5 text-safety-blue" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Periyodik Kontrol Eğitimi</h1>
              <p className="text-sm text-muted-foreground">{checklist.length} madde · Türkiye Asansör Yönetmeliği & TS EN 81 serisi</p>
            </div>
          </div>
          <ModuleCompleteButton moduleId="inspection" />
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Madde, kategori veya standart ara..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 bg-secondary border-border"
          />
        </div>

        {/* Category filter tags */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          <button
            onClick={() => setActiveCategory(null)}
            className={`px-3 py-1.5 rounded-full text-xs font-mono font-medium transition-colors border ${
              !activeCategory ? 'bg-primary text-primary-foreground border-primary' : 'bg-secondary text-muted-foreground border-border hover:border-primary/30'
            }`}
          >
            Tümü ({checklist.length})
          </button>
          {categories.map(cat => {
            const count = checklist.filter(c => c.category === cat.name).length;
            const isActive = activeCategory === cat.name;
            return (
              <button
                key={cat.name}
                onClick={() => setActiveCategory(isActive ? null : cat.name)}
                className="px-3 py-1.5 rounded-full text-xs font-mono font-medium transition-colors border"
                style={{
                  backgroundColor: isActive ? cat.color : cat.color + '15',
                  color: isActive ? '#fff' : cat.color,
                  borderColor: isActive ? cat.color : cat.color + '40',
                }}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>

        {/* Summary */}
        <div className="grid grid-cols-4 gap-3 mb-6">
          <div className="industrial-panel p-3 text-center">
            <div className="text-2xl font-bold text-foreground">{total}</div>
            <div className="text-xs text-muted-foreground">Toplam</div>
          </div>
          <div className="industrial-panel p-3 text-center">
            <div className="text-2xl font-bold text-primary">{checked}</div>
            <div className="text-xs text-muted-foreground">Kontrol Edildi</div>
          </div>
          <div className="industrial-panel p-3 text-center">
            <div className="text-2xl font-bold text-safety-green">{passed}</div>
            <div className="text-xs text-muted-foreground">Uygun</div>
          </div>
          <div className="industrial-panel p-3 text-center">
            <div className="text-2xl font-bold text-safety-red">{failed}</div>
            <div className="text-xs text-muted-foreground">Uygun Değil</div>
          </div>
        </div>

        {/* Checklist by category */}
        {filteredCategories.map(cat => {
          const items = filtered.filter(c => c.category === cat.name);
          const catPassed = items.filter(i => i.status === 'ok').length;
          const catFailed = items.filter(i => i.status === 'fail').length;
          return (
            <div key={cat.name} className="mb-4">
              <div className="flex items-center gap-2 mb-2 px-1">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                <h3 className="text-sm font-bold text-foreground flex-1">{cat.name}</h3>
                <span className="text-xs font-mono text-muted-foreground">
                  {items.length} madde
                  {catPassed > 0 && <span className="text-safety-green ml-2">✓{catPassed}</span>}
                  {catFailed > 0 && <span className="text-safety-red ml-2">✗{catFailed}</span>}
                </span>
              </div>
              <div className="industrial-panel divide-y divide-border/50">
                {items.map(item => (
                  <button
                    key={item.id}
                    onClick={() => toggleStatus(item.id)}
                    className="flex items-center gap-3 w-full px-4 py-2.5 text-left hover:bg-secondary/20 transition-colors"
                  >
                    {item.status === 'ok' ? (
                      <CheckCircle className="w-4 h-4 text-safety-green flex-shrink-0" />
                    ) : item.status === 'fail' ? (
                      <AlertTriangle className="w-4 h-4 text-safety-red flex-shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    )}
                    <span className={`text-sm flex-1 ${item.status === 'fail' ? 'text-safety-red' : 'text-foreground'}`}>
                      {item.item}
                    </span>
                    <span className="text-xs font-mono text-muted-foreground flex-shrink-0">{item.standard}</span>
                  </button>
                ))}
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">
            Arama kriterinize uygun madde bulunamadı.
          </div>
        )}

        <p className="text-[10px] text-muted-foreground mt-4 italic">
          Tıklayarak durumu değiştirebilirsiniz: Kontrol edilmedi → Uygun → Uygun Değil
        </p>
      </div>
    </div>
  );
};

export default Inspection;
