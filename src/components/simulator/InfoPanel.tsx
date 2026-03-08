import { X, AlertTriangle, Wrench, Shield, Link2, BookOpen, ChevronDown } from 'lucide-react';
import { useElevatorStore } from '@/store/elevatorStore';
import { elevatorComponents, categoryLabels } from '@/data/elevatorComponents';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const Section = ({ title, icon: Icon, children, defaultOpen = false }: {
  title: string;
  icon: React.ElementType;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-border/50">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 w-full px-4 py-2.5 text-xs font-medium text-foreground hover:bg-secondary/30 transition-colors"
      >
        <Icon className="w-3.5 h-3.5 text-primary" />
        <span className="flex-1 text-left">{title}</span>
        <ChevronDown className={`w-3 h-3 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-3 text-xs text-muted-foreground leading-relaxed">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const InfoPanel = () => {
  const { selectedComponentId, selectComponent } = useElevatorStore();
  const component = elevatorComponents.find(c => c.id === selectedComponentId);

  if (!component) {
    return (
      <div className="flex flex-col items-center justify-center h-full px-6 text-center">
        <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center mb-3">
          <BookOpen className="w-5 h-5 text-muted-foreground" />
        </div>
        <p className="text-xs text-muted-foreground">
          3D modelde bir bileşene tıklayın veya sol panelden seçin
        </p>
      </div>
    );
  }

  const catLabel = categoryLabels[component.category];

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-border bg-secondary/20">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span
                className="safety-badge"
                style={{ backgroundColor: catLabel.color + '20', color: catLabel.color, borderColor: catLabel.color + '40' }}
              >
                {catLabel.name}
              </span>
            </div>
            <h3 className="text-sm font-bold text-foreground">{component.name}</h3>
            <p className="text-[10px] font-mono text-muted-foreground">{component.nameEn}</p>
            {component.alternativeName && (
              <p className="text-[10px] text-muted-foreground mt-0.5">Diğer ad: {component.alternativeName}</p>
            )}
          </div>
          <button
            onClick={() => selectComponent(null)}
            className="p-1 rounded hover:bg-secondary transition-colors"
          >
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">{component.description}</p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto scrollbar-industrial">
        <Section title="Görev ve Konum" icon={BookOpen} defaultOpen={true}>
          <div className="space-y-2">
            <div>
              <span className="text-foreground font-medium">Görev: </span>
              {component.function}
            </div>
            <div>
              <span className="text-foreground font-medium">Konum: </span>
              {component.location}
            </div>
          </div>
        </Section>

        <Section title="Başlangıç Açıklaması" icon={BookOpen} defaultOpen={true}>
          {component.beginnerExplanation}
        </Section>

        <Section title="Teknik Detay (Uzman)" icon={BookOpen}>
          {component.expertExplanation}
        </Section>

        <Section title={`Olası Arızalar (${component.faults.length})`} icon={AlertTriangle}>
          {component.faults.length === 0 ? (
            <p className="italic">Bu bileşen için tanımlı arıza yok.</p>
          ) : (
            <div className="space-y-3">
              {component.faults.map((fault) => (
                <div key={fault.id} className="p-2 rounded bg-secondary/50 border border-border/50">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`w-2 h-2 rounded-full ${
                      fault.severity === 'critical' ? 'bg-safety-red' :
                      fault.severity === 'high' ? 'bg-safety-yellow' :
                      'bg-safety-blue'
                    }`} />
                    <span className="font-medium text-foreground">{fault.name}</span>
                  </div>
                  <div className="space-y-1 text-[11px]">
                    <div><span className="text-foreground">Belirtiler:</span> {fault.symptoms.join(', ')}</div>
                    <div><span className="text-foreground">Nedenler:</span> {fault.causes.join(', ')}</div>
                    <div><span className="text-foreground">İlk kontrol:</span> {fault.firstCheckPoint}</div>
                    <div><span className="text-foreground">Çözüm:</span> {fault.solution}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Section>

        <Section title="Bakım Notları" icon={Wrench}>
          <ul className="list-disc list-inside space-y-1">
            {component.maintenanceNotes.map((note, i) => (
              <li key={i}>{note}</li>
            ))}
          </ul>
        </Section>

        <Section title="Denetim Notları" icon={Shield}>
          <ul className="list-disc list-inside space-y-1">
            {component.inspectionNotes.map((note, i) => (
              <li key={i}>{note}</li>
            ))}
          </ul>
        </Section>

        <Section title="Bağlantılar" icon={Link2}>
          <div className="space-y-1">
            <div><span className="text-foreground">Girişler:</span> {component.inputs.length > 0 ? component.inputs.join(', ') : 'Yok'}</div>
            <div><span className="text-foreground">Çıkışlar:</span> {component.outputs.length > 0 ? component.outputs.join(', ') : 'Yok'}</div>
            <div className="mt-2">
              <span className="text-foreground">İlişkili bileşenler:</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {component.relatedComponents.map(relId => {
                  const rel = elevatorComponents.find(c => c.id === relId);
                  return rel ? (
                    <button
                      key={relId}
                      onClick={() => useElevatorStore.getState().selectComponent(relId)}
                      className="px-2 py-0.5 rounded bg-secondary text-[10px] font-mono text-foreground hover:bg-primary/20 hover:text-primary transition-colors"
                    >
                      {rel.name}
                    </button>
                  ) : null;
                })}
              </div>
            </div>
          </div>
        </Section>
      </div>
    </div>
  );
};

export default InfoPanel;
