import { useElevatorStore } from '@/store/elevatorStore';
import { elevatorComponents } from '@/data/elevatorComponents';
import { X, Zap, Thermometer, Activity, BookOpen, AlertTriangle, Wrench, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface SchematicDetailPanelProps {
  componentId: string | null;
  onClose: () => void;
}

// Technical specs lookup by component id
const technicalSpecs: Record<string, { voltage?: string; current?: string; power?: string; resistance?: string; frequency?: string; extra?: Record<string, string> }> = {
  'motor': { voltage: '380V AC 3~', current: '8-25A', power: '5.5-15 kW', frequency: '0-50 Hz', extra: { 'Devir': '1450 rpm', 'Cos φ': '0.85', 'Verim': '%92', 'Izolasyon': 'F Sınıfı (155°C)' } },
  'vvvf-drive': { voltage: 'Giriş: 380V AC → DC Bus: 540V DC → Çıkış: 0-380V AC', current: '15-30A', power: '7.5-18.5 kW', frequency: '0-120 Hz (çıkış)', extra: { 'Kontrol': 'Vektör kontrol (FOC)', 'PWM': '4-16 kHz', 'Koruma': 'OC/OV/UV/OH/GF', 'Haberleşme': 'RS485 / CAN' } },
  'main-contactor': { voltage: '380V AC (Bobin: 24V DC)', current: '25-50A', extra: { 'Tip': 'LC1-D25 / 3RT20', 'Kategori': 'AC-3', 'Mekanik ömür': '10M operasyon', 'Elektrik ömür': '2M operasyon' } },
  'brake': { voltage: '205V DC (veya 110V DC)', current: '1.2-2.5A', extra: { 'Tip': 'Çift diskli elektromanyetik', 'Tork': '≥2x nominal tork', 'Hava aralığı': '0.3-0.5 mm', 'Tepki süresi': '<0.3s' } },
  'door-operator': { voltage: '24V DC / 110V AC', current: '2-5A', power: '120W', extra: { 'Hız': '0.3-0.5 m/s', 'Kuvvet': '≤150N (EN 81-20)', 'Tip': 'VVVF kontrollü DC motor', 'Enkoder': '1000 PPR' } },
  'door-lock': { voltage: 'Kontak: 110V AC / 24V DC', extra: { 'Kontak tipi': 'NC (Normally Closed)', 'Kavrama': '≥7mm (EN 81-20)', 'Elektriksel ömür': '1M operasyon', 'Mekanik güç': '≥1000N' } },
  'encoder': { voltage: '5V DC / 24V DC', current: '50-100mA', extra: { 'Çözünürlük': '1024-4096 PPR', 'Tip': 'İnkremental (A/B/Z)', 'Bağlantı': 'Diferansiyel RS422', 'Max devir': '6000 rpm' } },
  'control-board': { voltage: '24V DC', current: '0.5-2A', extra: { 'CPU': '32-bit ARM / FPGA', 'I/O': '32 DI + 16 DO + 8 AI', 'Haberleşme': 'CAN / RS485 / Ethernet', 'Hafıza': '1000 hata kaydı' } },
  'photocell': { voltage: '24V DC', current: '20-50mA', extra: { 'Tip': 'Kızılötesi / Işık perdesi', 'Algılama': '20mm obje', 'Tepki': '<10ms', 'Koruma': 'IP54' } },
  'floor-sensors': { voltage: '24V DC', current: '10-30mA', extra: { 'Tip': 'Manyetik / Optik', 'Konum hassasiyeti': '±2mm', 'Seviye bölgesi': '±75mm', 'Yavaşlama bölgesi': '2-3m' } },
  'rescue-device': { voltage: '24V DC (Akü: 12V x2)', current: '15-25A (boşalma)', extra: { 'Kapasite': '12Ah', 'Çalışma': 'Otomatik en yakın kata', 'Şarj': '2-4 saat', 'Hız': '0.3 m/s (kurtarma)' } },
  'main-switch': { voltage: '400V AC 3~', current: '25-63A', extra: { 'Tip': 'Yük ayırıcı', 'Kesme': '10kA', 'Konum': 'Pano girişi', 'Kilit': 'Asma kilit takılabilir' } },
  'speed-governor': { extra: { 'Trip hızı': '≤1.15 × nominal hız', 'Tip': 'Santrifüj (çift yönlü)', 'Bağlantı': 'Regülatör halatı → paraşüt', 'Test': 'Yıllık test zorunlu' } },
  'safety-gear': { extra: { 'Tip': 'Ani veya kademeli', 'Aktivasyon': 'Regülatör halatı ile', 'Fren kuvveti': '≥1.25 × (P+Q)', 'Reset': 'Manuel (yukarı hareketle)' } },
  'buffers': { extra: { 'Tip': 'Yaylı (≤1m/s) / Yağlı (>1m/s)', 'Strok': 'v²/16.2 (yağlı)', 'Konum': 'Kuyu dibi', 'Test': 'Tam yük test (yağlı)' } },
};

const SchematicDetailPanel = ({ componentId, onClose }: SchematicDetailPanelProps) => {
  const component = elevatorComponents.find(c => c.id === componentId);
  const specs = componentId ? technicalSpecs[componentId] : null;
  const { ioSignals } = useElevatorStore();

  if (!componentId || !component) return null;

  // Get live I/O values for this component
  const liveSignals = ioSignals.filter(s => s.componentId === componentId);

  return (
    <AnimatePresence>
      <motion.div
        key={componentId}
        initial={{ opacity: 0, x: 20, scale: 0.95 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        exit={{ opacity: 0, x: 20, scale: 0.95 }}
        transition={{ duration: 0.25 }}
        className="absolute top-2 right-2 w-80 max-h-[calc(100%-1rem)] overflow-y-auto bg-card border border-border rounded-lg shadow-xl z-50"
      >
        {/* Header */}
        <div className="sticky top-0 bg-card border-b border-border px-3 py-2 flex items-center justify-between z-10">
          <div className="flex items-center gap-2 min-w-0">
            <Zap className="w-4 h-4 text-primary flex-shrink-0" />
            <div className="min-w-0">
              <div className="text-xs font-mono font-bold text-foreground truncate">{component.name}</div>
              <div className="text-[10px] font-mono text-muted-foreground truncate">{component.nameEn}</div>
            </div>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-secondary rounded-md transition-colors flex-shrink-0">
            <X className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
        </div>

        <div className="p-3 space-y-3">
          {/* Description */}
          <div className="text-[11px] font-mono text-muted-foreground leading-relaxed">
            {component.description}
          </div>

          {/* Technical specs */}
          {specs && (
            <div className="space-y-1.5">
              <div className="text-[10px] font-mono font-bold text-primary flex items-center gap-1.5">
                <Activity className="w-3 h-3" /> TEKNİK ÖZELLİKLER
              </div>
              <div className="bg-muted/50 rounded-md p-2 space-y-1">
                {specs.voltage && (
                  <div className="flex justify-between text-[10px] font-mono">
                    <span className="text-muted-foreground">Gerilim</span>
                    <span className="text-foreground font-semibold">{specs.voltage}</span>
                  </div>
                )}
                {specs.current && (
                  <div className="flex justify-between text-[10px] font-mono">
                    <span className="text-muted-foreground">Akım</span>
                    <span className="text-foreground font-semibold">{specs.current}</span>
                  </div>
                )}
                {specs.power && (
                  <div className="flex justify-between text-[10px] font-mono">
                    <span className="text-muted-foreground">Güç</span>
                    <span className="text-foreground font-semibold">{specs.power}</span>
                  </div>
                )}
                {specs.resistance && (
                  <div className="flex justify-between text-[10px] font-mono">
                    <span className="text-muted-foreground">Direnç</span>
                    <span className="text-foreground font-semibold">{specs.resistance}</span>
                  </div>
                )}
                {specs.frequency && (
                  <div className="flex justify-between text-[10px] font-mono">
                    <span className="text-muted-foreground">Frekans</span>
                    <span className="text-foreground font-semibold">{specs.frequency}</span>
                  </div>
                )}
                {specs.extra && Object.entries(specs.extra).map(([key, val]) => (
                  <div key={key} className="flex justify-between text-[10px] font-mono">
                    <span className="text-muted-foreground">{key}</span>
                    <span className="text-foreground">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Live I/O signals */}
          {liveSignals.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[10px] font-mono font-bold text-accent flex items-center gap-1.5">
                <Zap className="w-3 h-3" /> CANLI I/O DEĞERLERİ
              </div>
              <div className="bg-muted/50 rounded-md p-2 space-y-1">
                {liveSignals.map(sig => (
                  <div key={sig.id} className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-muted-foreground truncate mr-2">{sig.name}</span>
                    <span className={`font-bold ${typeof sig.value === 'boolean' ? (sig.value ? 'text-green-500' : 'text-red-500') : 'text-foreground'}`}>
                      {typeof sig.value === 'boolean'
                        ? (sig.value ? '● ON' : '○ OFF')
                        : `${Number(sig.value).toFixed(1)} ${sig.unit || ''}`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Working principle */}
          <div className="space-y-1.5">
            <div className="text-[10px] font-mono font-bold text-foreground flex items-center gap-1.5">
              <BookOpen className="w-3 h-3" /> ÇALIŞMA PRENSİBİ
            </div>
            <div className="text-[10px] font-mono text-muted-foreground leading-relaxed bg-muted/50 rounded-md p-2">
              {component.expertExplanation}
            </div>
          </div>

          {/* Faults for this component */}
          {component.faults.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[10px] font-mono font-bold text-destructive flex items-center gap-1.5">
                <AlertTriangle className="w-3 h-3" /> OLASI ARIZALAR
              </div>
              <div className="space-y-1">
                {component.faults.map(f => (
                  <div key={f.id} className="bg-destructive/5 border border-destructive/20 rounded-md p-1.5">
                    <div className="text-[10px] font-mono font-bold text-destructive">{f.name}</div>
                    <div className="text-[9px] font-mono text-muted-foreground mt-0.5">
                      Belirtiler: {f.symptoms.join(', ')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Maintenance */}
          {component.maintenanceNotes.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[10px] font-mono font-bold text-muted-foreground flex items-center gap-1.5">
                <Wrench className="w-3 h-3" /> BAKIM NOTLARI
              </div>
              <ul className="text-[10px] font-mono text-muted-foreground space-y-0.5 pl-3">
                {component.maintenanceNotes.map((n, i) => (
                  <li key={i} className="flex items-start gap-1">
                    <ArrowRight className="w-2.5 h-2.5 mt-0.5 flex-shrink-0 text-primary" />
                    {n}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default SchematicDetailPanel;
