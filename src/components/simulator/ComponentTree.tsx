import { useState } from 'react';
import { ChevronDown, ChevronRight, Search, Eye, EyeOff } from 'lucide-react';
import { useElevatorStore } from '@/store/elevatorStore';
import { elevatorComponents, categoryLabels, type ComponentCategory } from '@/data/elevatorComponents';
import { Input } from '@/components/ui/input';

const ComponentTree = () => {
  const {
    selectedComponentId,
    selectComponent,
    visibleCategories,
    toggleCategory,
    searchQuery,
    setSearchQuery,
  } = useElevatorStore();

  const [expandedCategories, setExpandedCategories] = useState<ComponentCategory[]>(
    Object.keys(categoryLabels) as ComponentCategory[]
  );

  const toggleExpand = (cat: ComponentCategory) => {
    setExpandedCategories(prev =>
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );
  };

  const grouped = (Object.keys(categoryLabels) as ComponentCategory[]).map(cat => ({
    category: cat,
    label: categoryLabels[cat],
    components: elevatorComponents.filter(c => {
      if (c.category !== cat) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return c.name.toLowerCase().includes(q) || c.nameEn.toLowerCase().includes(q);
      }
      return true;
    }),
  })).filter(g => g.components.length > 0);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Search */}
      <div className="p-3 border-b border-border">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input
            placeholder="Bileşen ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 h-8 text-xs bg-secondary border-border"
          />
        </div>
      </div>

      {/* Tree */}
      <div className="flex-1 overflow-y-auto scrollbar-industrial p-2">
        {grouped.map(({ category, label, components }) => {
          const isExpanded = expandedCategories.includes(category);
          const isVisible = visibleCategories.includes(category);

          return (
            <div key={category} className="mb-1">
              <div className="flex items-center gap-1 px-2 py-1.5 rounded hover:bg-secondary/50 cursor-pointer group">
                <button onClick={() => toggleExpand(category)} className="flex items-center gap-1 flex-1 text-left">
                  {isExpanded ? (
                    <ChevronDown className="w-3 h-3 text-muted-foreground" />
                  ) : (
                    <ChevronRight className="w-3 h-3 text-muted-foreground" />
                  )}
                  <span
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: label.color }}
                  />
                  <span className="text-xs font-medium text-foreground">{label.name}</span>
                  <span className="text-[10px] text-muted-foreground ml-1">({components.length})</span>
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); toggleCategory(category); }}
                  className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5"
                >
                  {isVisible ? (
                    <Eye className="w-3 h-3 text-muted-foreground" />
                  ) : (
                    <EyeOff className="w-3 h-3 text-destructive" />
                  )}
                </button>
              </div>

              {isExpanded && (
                <div className="ml-4 border-l border-border/50">
                  {components.map((comp) => {
                    const isSelected = selectedComponentId === comp.id;
                    return (
                      <button
                        key={comp.id}
                        onClick={() => selectComponent(isSelected ? null : comp.id)}
                        className={`flex items-center gap-2 w-full text-left px-3 py-1.5 text-xs transition-colors rounded-r ${
                          isSelected
                            ? 'bg-primary/10 text-primary border-l-2 border-primary -ml-px'
                            : 'text-muted-foreground hover:text-foreground hover:bg-secondary/30'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${isSelected ? 'bg-primary' : 'bg-muted-foreground/30'}`} />
                        <span className="truncate">{comp.name}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ComponentTree;
