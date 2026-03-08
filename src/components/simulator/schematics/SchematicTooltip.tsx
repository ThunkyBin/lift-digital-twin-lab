import { useElevatorStore } from '@/store/elevatorStore';
import { elevatorComponents } from '@/data/elevatorComponents';
import { useState, useEffect, useCallback, useRef } from 'react';

// Technical specs for tooltip display
const quickSpecs: Record<string, { voltage?: string; current?: string; tip: string }> = {
  'main-switch': { voltage: '400V 3~', current: '63A', tip: 'Ana şebeke bağlantı kesici' },
  'vvvf-drive': { voltage: '380-400V', current: '25A', tip: 'Frekans dönüştürücü — V/f veya vektör kontrol' },
  'motor': { voltage: '380V', current: '12.5A', tip: 'Asansör tahrik motoru' },
  'brake': { voltage: '110V DC', current: '2A', tip: 'Elektromanyetik disk fren' },
  'encoder': { voltage: '5V DC', tip: 'Artışlı/mutlak konum geri bildirimi' },
  'main-contactor': { voltage: '400V', current: '40A', tip: 'Ana güç kontaktörü — emniyet zinciri kontrollü' },
  'door-lock': { voltage: '24V DC', tip: 'Mekanik kilitleme + elektrik kontağı' },
  'rescue-device': { voltage: '24V DC', tip: 'Otomatik kurtarma cihazı (ARD)' },
  'door-operator': { voltage: '24V DC', current: '3A', tip: 'Kapı motoru sürücüsü' },
  'speed-governor': { tip: 'Aşırı hız algılama — mekanik + elektrik' },
  'safety-gear': { tip: 'Kabin/karşı ağırlık paraşüt mekanizması' },
  'landing-door': { voltage: '24V DC', tip: 'Kat kapısı kilitleme kontağı' },
  'photocell': { voltage: '24V DC', tip: 'Kapı eşiği engel algılama' },
  'buffers': { tip: 'Kuyu dibi darbe sönümleme tamponu' },
  'cabin': { tip: 'Yolcu/yük taşıma kabini' },
  'floor-sensors': { voltage: '24V DC', tip: 'Kat seviyesi manyetik algılayıcı' },
};

const SchematicTooltip = () => {
  const { hoveredComponentId } = useElevatorStore();
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [visible, setVisible] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>();

  const handleMouseMove = useCallback((e: MouseEvent) => {
    setPosition({ x: e.clientX + 14, y: e.clientY + 14 });
  }, []);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [handleMouseMove]);

  useEffect(() => {
    if (hoveredComponentId) {
      timeoutRef.current = setTimeout(() => setVisible(true), 200);
    } else {
      setVisible(false);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    }
    return () => { if (timeoutRef.current) clearTimeout(timeoutRef.current); };
  }, [hoveredComponentId]);

  if (!visible || !hoveredComponentId) return null;

  const component = elevatorComponents.find(c => c.id === hoveredComponentId);
  const specs = quickSpecs[hoveredComponentId];
  if (!component && !specs) return null;

  const name = component?.name || hoveredComponentId;
  const nameEn = component?.nameEn;
  const tip = specs?.tip || component?.function?.slice(0, 80);

  return (
    <div
      className="fixed z-50 pointer-events-none animate-fade-in"
      style={{ left: position.x, top: position.y, maxWidth: 260 }}
    >
      <div className="bg-card/95 backdrop-blur-sm border border-border rounded-lg shadow-xl px-3 py-2">
        <div className="text-[11px] font-mono font-bold text-foreground">{name}</div>
        {nameEn && <div className="text-[9px] font-mono text-muted-foreground">{nameEn}</div>}
        {tip && <div className="text-[9px] font-mono text-muted-foreground mt-1">{tip}</div>}
        {(specs?.voltage || specs?.current) && (
          <div className="flex gap-3 mt-1.5">
            {specs.voltage && (
              <div className="text-[8px] font-mono">
                <span className="text-muted-foreground">Gerilim: </span>
                <span className="text-primary font-bold">{specs.voltage}</span>
              </div>
            )}
            {specs.current && (
              <div className="text-[8px] font-mono">
                <span className="text-muted-foreground">Akım: </span>
                <span className="text-primary font-bold">{specs.current}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SchematicTooltip;
