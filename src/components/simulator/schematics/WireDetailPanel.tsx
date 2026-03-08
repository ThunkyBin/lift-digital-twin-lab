import { useState } from 'react';
import { X } from 'lucide-react';

export interface WireInfo {
  id: string;
  from: string;
  to: string;
  label: string;
  section: string;       // mm²
  colorCode: string;     // e.g. "Kahverengi / Siyah / Gri"
  colorHex: string[];    // visual color swatches
  insulation: string;    // e.g. "XLPE"
  voltage: string;       // e.g. "400V"
  standard: string;      // e.g. "EN 81-20"
  description: string;
}

// Predefined wire database
export const wireDatabase: WireInfo[] = [
  {
    id: 'w-power-main', from: '3~ Şebeke', to: 'Ana Şalter Q1', label: 'Ana Besleme Kablosu',
    section: '6 mm²', colorCode: 'Kahverengi / Siyah / Gri + Mavi (N) + Sarı-Yeşil (PE)',
    colorHex: ['#8B4513', '#222', '#888', '#2563eb', '#84cc16'],
    insulation: 'XLPE (Çapraz Bağlı Polietilen)', voltage: '0.6/1 kV', standard: 'TS HD 603 / EN 81-20',
    description: 'Bina ana dağıtım panosundan asansör panosuna gelen 3 fazlı besleme kablosu. Yangın dayanımlı tip önerilir.',
  },
  {
    id: 'w-drive-input', from: 'Ana Şalter Q1', to: 'VVVF Sürücü', label: 'Sürücü Giriş Kablosu',
    section: '4 mm²', colorCode: 'Kahverengi / Siyah / Gri',
    colorHex: ['#8B4513', '#222', '#888'],
    insulation: 'PVC/XLPE Ekranlı', voltage: '0.6/1 kV', standard: 'EN 81-20 / EMC uyumlu',
    description: 'Ana şalterden VVVF sürücü girişine bağlanan kablo. EMC ekranlama zorunludur.',
  },
  {
    id: 'w-motor', from: 'VVVF Sürücü (U/V/W)', to: 'PMSM Motor', label: 'Motor Çıkış Kablosu',
    section: '2.5 mm²', colorCode: 'Siyah / Siyah / Siyah (U/V/W numaralı)',
    colorHex: ['#222', '#222', '#222'],
    insulation: 'PVC Ekranlı (SY Tipi)', voltage: '0.6/1 kV', standard: 'EN 81-20 / EMC ekranlı',
    description: 'Sürücü çıkışından motora giden 3 fazlı ekranlı güç kablosu. Ekran her iki uçtan topraklanmalı.',
  },
  {
    id: 'w-encoder', from: 'Enkoder', to: 'VVVF Sürücü', label: 'Enkoder Kablosu',
    section: '0.5 mm² (çift bükümlü)', colorCode: 'Beyaz-Yeşil / Beyaz-Turuncu çiftler',
    colorHex: ['#f0f0f0', '#22c55e', '#f97316'],
    insulation: 'PVC Ekranlı (Folyo + Örgü)', voltage: '30V', standard: 'EN 81-20 / EMC Cat5e',
    description: 'Enkoder geri besleme sinyali için ekranlı veri kablosu. Güç kablolarından ayrı kanal gerektirir.',
  },
  {
    id: 'w-brake', from: 'Fren Kontaktörü', to: 'Çift Diskli Fren', label: 'Fren Bobini Kablosu',
    section: '1.5 mm²', colorCode: 'Kırmızı / Siyah',
    colorHex: ['#dc2626', '#222'],
    insulation: 'PVC (H07V-K)', voltage: '110V DC', standard: 'EN 81-20',
    description: 'Fren bobini besleme kablosu. 110V DC gerilim taşır — dikkat etiketi zorunludur.',
  },
  {
    id: 'w-safety-chain', from: 'Emniyet Zinciri Başı', to: 'Emniyet Zinciri Sonu', label: 'Emniyet Zinciri Kablosu',
    section: '1 mm²', colorCode: 'Turuncu / Turuncu-Beyaz',
    colorHex: ['#f97316', '#fdba74'],
    insulation: 'PVC (H05V-K)', voltage: '24-48V DC', standard: 'EN 81-20 / EN 81-50',
    description: 'Tüm emniyet kontaklarını seri bağlayan zincir kablosu. Kopma durumunda asansör durur.',
  },
  {
    id: 'w-door-lock', from: 'Kat Kapısı Kilidi', to: 'Emniyet Zinciri', label: 'Kapı Kilidi Kablosu',
    section: '1 mm²', colorCode: 'Sarı / Sarı-Beyaz',
    colorHex: ['#eab308', '#fef08a'],
    insulation: 'PVC Esnek (H05V-K)', voltage: '24V DC', standard: 'EN 81-20',
    description: 'Kat kapısı kilit kontağından emniyet zincirine bağlanan kablo. Her katta ayrı hat.',
  },
  {
    id: 'w-control-bus', from: 'Kontrol Kartı', to: 'I/O Modülleri', label: 'Kumanda Bus Kablosu',
    section: '0.75 mm² (çok damarlı)', colorCode: 'Gri gövde — renkli damarlar',
    colorHex: ['#888', '#dc2626', '#2563eb', '#22c55e', '#eab308'],
    insulation: 'PVC Ekranlı (LIYCY)', voltage: '24V DC', standard: 'EN 81-20',
    description: 'Kumanda sistemi haberleşme ve sinyal kablosu. Dijital I/O sinyalleri taşır.',
  },
];

interface WireDetailPanelProps {
  wireId: string | null;
  onClose: () => void;
}

const WireDetailPanel = ({ wireId, onClose }: WireDetailPanelProps) => {
  if (!wireId) return null;
  const wire = wireDatabase.find(w => w.id === wireId);
  if (!wire) return null;

  return (
    <div className="absolute top-14 left-3 z-30 w-72 bg-card/95 backdrop-blur-sm border border-border rounded-lg shadow-xl overflow-hidden animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-border bg-primary/5">
        <div className="flex items-center gap-2">
          <div className="w-5 h-0.5 bg-primary rounded" />
          <span className="text-[11px] font-mono font-bold text-foreground">{wire.label}</span>
        </div>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Route */}
      <div className="px-3 py-2 border-b border-border">
        <div className="flex items-center gap-2 text-[9px] font-mono">
          <span className="px-1.5 py-0.5 rounded bg-secondary text-foreground">{wire.from}</span>
          <span className="text-muted-foreground">→</span>
          <span className="px-1.5 py-0.5 rounded bg-secondary text-foreground">{wire.to}</span>
        </div>
      </div>

      {/* Specs */}
      <div className="px-3 py-2 space-y-2">
        <Row label="Kesit" value={wire.section} />
        <Row label="Gerilim" value={wire.voltage} />
        <Row label="İzolasyon" value={wire.insulation} />
        <Row label="Standart" value={wire.standard} />

        {/* Color code with swatches */}
        <div>
          <div className="text-[8px] font-mono text-muted-foreground mb-1">Renk Kodu</div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {wire.colorHex.map((c, i) => (
              <div key={i} className="w-4 h-4 rounded-sm border border-border" style={{ backgroundColor: c }} />
            ))}
          </div>
          <div className="text-[8px] font-mono text-muted-foreground mt-0.5">{wire.colorCode}</div>
        </div>
      </div>

      {/* Description */}
      <div className="px-3 py-2 border-t border-border">
        <div className="text-[8px] font-mono text-muted-foreground leading-relaxed">{wire.description}</div>
      </div>
    </div>
  );
};

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between items-start gap-2">
    <span className="text-[8px] font-mono text-muted-foreground shrink-0">{label}</span>
    <span className="text-[9px] font-mono font-bold text-foreground text-right">{value}</span>
  </div>
);

export default WireDetailPanel;
