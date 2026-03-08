import { useState, useCallback, useRef, useEffect } from 'react';
import { Search, X, Cable, Cpu } from 'lucide-react';
import { elevatorComponents } from '@/data/elevatorComponents';
import { wireDatabase } from './WireDetailPanel';
import { useElevatorStore } from '@/store/elevatorStore';

interface SchematicSearchProps {
  onWireSelect: (wireId: string) => void;
}

type ResultItem = {
  type: 'component' | 'wire';
  id: string;
  name: string;
  nameEn?: string;
  detail: string;
};

const SchematicSearch = ({ onWireSelect }: SchematicSearchProps) => {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const { selectComponent, hoverComponent } = useElevatorStore();
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const results: ResultItem[] = (() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();

    const components: ResultItem[] = elevatorComponents
      .filter(c => c.name.toLowerCase().includes(q) || c.nameEn.toLowerCase().includes(q) || c.category.toLowerCase().includes(q))
      .slice(0, 8)
      .map(c => ({
        type: 'component',
        id: c.id,
        name: c.name,
        nameEn: c.nameEn,
        detail: c.category,
      }));

    const wires: ResultItem[] = wireDatabase
      .filter(w => w.label.toLowerCase().includes(q) || w.from.toLowerCase().includes(q) || w.to.toLowerCase().includes(q) || w.section.toLowerCase().includes(q))
      .slice(0, 5)
      .map(w => ({
        type: 'wire',
        id: w.id,
        name: w.label,
        detail: `${w.section} — ${w.voltage}`,
      }));

    return [...components, ...wires];
  })();

  const handleSelect = (item: ResultItem) => {
    if (item.type === 'component') {
      selectComponent(item.id);
      hoverComponent(item.id);
      setTimeout(() => hoverComponent(null), 2000);
    } else {
      onWireSelect(item.id);
    }
    setOpen(false);
    setQuery('');
  };

  return (
    <div ref={panelRef} className="absolute top-2 left-2 z-30" style={{ width: open ? 280 : 'auto' }}>
      {!open ? (
        <button
          onClick={() => { setOpen(true); setTimeout(() => inputRef.current?.focus(), 50); }}
          className="w-8 h-8 rounded bg-card/90 backdrop-blur-sm border border-border flex items-center justify-center hover:bg-secondary/80 transition-colors"
          title="Ara"
        >
          <Search className="w-3.5 h-3.5 text-foreground" />
        </button>
      ) : (
        <div className="bg-card/95 backdrop-blur-sm border border-border rounded-lg shadow-xl overflow-hidden">
          {/* Search input */}
          <div className="flex items-center gap-2 px-3 py-2 border-b border-border">
            <Search className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            <input
              ref={inputRef}
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Bileşen veya kablo ara..."
              className="flex-1 bg-transparent text-[11px] font-mono text-foreground outline-none placeholder:text-muted-foreground"
              onKeyDown={e => {
                if (e.key === 'Escape') { setOpen(false); setQuery(''); }
                if (e.key === 'Enter' && results.length > 0) handleSelect(results[0]);
              }}
            />
            <button onClick={() => { setOpen(false); setQuery(''); }} className="text-muted-foreground hover:text-foreground">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Results */}
          {query.trim() && (
            <div className="max-h-64 overflow-y-auto">
              {results.length === 0 ? (
                <div className="px-3 py-4 text-center text-[10px] font-mono text-muted-foreground">Sonuç bulunamadı</div>
              ) : (
                results.map(item => (
                  <button
                    key={`${item.type}-${item.id}`}
                    onClick={() => handleSelect(item)}
                    onMouseEnter={() => item.type === 'component' && hoverComponent(item.id)}
                    onMouseLeave={() => hoverComponent(null)}
                    className="w-full flex items-center gap-2 px-3 py-2 hover:bg-secondary/60 transition-colors text-left"
                  >
                    {item.type === 'component' ? (
                      <Cpu className="w-3.5 h-3.5 text-primary shrink-0" />
                    ) : (
                      <Cable className="w-3.5 h-3.5 text-accent shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="text-[10px] font-mono font-bold text-foreground truncate">{item.name}</div>
                      <div className="text-[8px] font-mono text-muted-foreground truncate">
                        {item.nameEn ? `${item.nameEn} — ` : ''}{item.detail}
                      </div>
                    </div>
                    <span className="text-[7px] font-mono text-muted-foreground uppercase shrink-0">
                      {item.type === 'component' ? 'BİLEŞEN' : 'KABLO'}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}

          {/* Quick filters when empty */}
          {!query.trim() && (
            <div className="px-3 py-2 space-y-1">
              <div className="text-[8px] font-mono text-muted-foreground mb-1">Hızlı filtre:</div>
              {['motor', 'fren', 'kapı', 'güç', 'enkoder'].map(tag => (
                <button
                  key={tag}
                  onClick={() => setQuery(tag)}
                  className="inline-block mr-1 mb-1 px-2 py-0.5 rounded bg-secondary text-[8px] font-mono text-muted-foreground hover:text-foreground transition-colors"
                >
                  {tag}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SchematicSearch;
