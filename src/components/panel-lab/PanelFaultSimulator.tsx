import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X, Zap, RotateCcw } from 'lucide-react';
import { soundEngine } from '@/lib/soundEngine';

export interface PanelFault {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  affectedItemIds: string[];  // panel item IDs (q1, km1, f1, vfd, etc.)
  faultType: 'stuck-on' | 'stuck-off' | 'blown' | 'overload' | 'short-circuit' | 'comm-loss' | 'overheat';
  severity: 'warning' | 'critical';
  symptoms: string[];
  solution: string;
}

export const panelFaults: PanelFault[] = [
  {
    id: 'pf-contactor-stuck',
    name: 'Kontaktör Yapışması (KM1)',
    nameEn: 'Main Contactor Stuck',
    description: 'Ana kontaktör KM1 mekanik olarak yapışmış, bırakma komutu verildiğinde açılmıyor. Kontaklar ergimiş veya yay zayıflamış olabilir.',
    affectedItemIds: ['km1'],
    faultType: 'stuck-on',
    severity: 'critical',
    symptoms: ['Motor durma komutu sonrası çalışmaya devam ediyor', 'Fren devreye giriyor ama motor dönüyor', 'Aşırı akım alarmı'],
    solution: 'Kontaktörü değiştir. Kontakları kontrol et, ergimiş kontaklar varsa LC1-D25 ile yenile. Yayları kontrol et.',
  },
  {
    id: 'pf-contactor-km2-stuck',
    name: 'Yukarı Kontaktör Yapışması (KM2)',
    nameEn: 'Up Contactor Stuck',
    description: 'Yukarı yön kontaktörü KM2 yapışmış. Asansör yön değiştiremiyor.',
    affectedItemIds: ['km2'],
    faultType: 'stuck-on',
    severity: 'critical',
    symptoms: ['Asansör sadece yukarı gidiyor', 'Aşağı komutu çalışmıyor', 'Yön hatası kodu'],
    solution: 'KM2 kontaktörünü değiştir. Kontakların eriyip yapışıp yapışmadığını kontrol et.',
  },
  {
    id: 'pf-fuse-blown-l1',
    name: 'Ana Sigorta Atmış (F1 - L1)',
    nameEn: 'Main Fuse Blown (F1)',
    description: 'L1 fazı ana sigortası F1 atmış. Tek faz beslemesi kesik.',
    affectedItemIds: ['f1'],
    faultType: 'blown',
    severity: 'critical',
    symptoms: ['Motor tek fazda çalışmaya çalışıyor', 'Termik röle atıyor', 'Gürültülü çalışma', 'Faz koruma rölesi devrede'],
    solution: 'Sigortanın neden attığını araştır (kısa devre, aşırı akım). Sigorta değerini kontrol et (25A gG). Yeni sigorta tak.',
  },
  {
    id: 'pf-fuse-control',
    name: 'Kumanda Sigortası Atmış (F4)',
    nameEn: 'Control Fuse Blown (F4)',
    description: 'Kumanda devresi sigortası F4 atmış. Kumanda kartına enerji gitmiyor.',
    affectedItemIds: ['f4', 'plc1'],
    faultType: 'blown',
    severity: 'critical',
    symptoms: ['Kumanda kartı tamamen karanlık', 'LCD ekran kapalı', 'Hiçbir buton çalışmıyor', 'Asansör tamamen durmuş'],
    solution: 'F4 sigortasını kontrol et (6A gG). Kısa devre kaynağını araştır. Kumanda kartı beslemesini ölç.',
  },
  {
    id: 'pf-vfd-overheat',
    name: 'VVVF Sürücü Aşırı Isınma',
    nameEn: 'VFD Overheat',
    description: 'VVVF sürücü heatsink sıcaklığı aşırı yüksek. Sürücü koruma moduna geçti.',
    affectedItemIds: ['vfd'],
    faultType: 'overheat',
    severity: 'warning',
    symptoms: ['OH (Overheat) hata kodu', 'Sürücü fan yüksek devirde', 'Sürücü kendini kapatıyor', 'Aralıklı çalışma'],
    solution: 'Sürücü fanını kontrol et, temizle. Pano havalandırmasını kontrol et. Ortam sıcaklığını düşür. Fan arızalıysa değiştir.',
  },
  {
    id: 'pf-vfd-short',
    name: 'Sürücü Kısa Devre Arızası',
    nameEn: 'VFD Short Circuit',
    description: 'VVVF sürücü çıkışında kısa devre algılandı. Motor kabloları veya motor sargısı arızalı olabilir.',
    affectedItemIds: ['vfd', 'ol1'],
    faultType: 'short-circuit',
    severity: 'critical',
    symptoms: ['SC (Short Circuit) hata kodu', 'Sürücü anında kapanıyor', 'Sigorta atabilir', 'Motor kablolarında hasar'],
    solution: 'Motor kablolarını kontrol et. Motor sargı izolasyonunu ölç (megger). Motor veya kabloyu değiştir.',
  },
  {
    id: 'pf-thermal-trip',
    name: 'Termik Röle Atmış (OL1)',
    nameEn: 'Thermal Overload Trip',
    description: 'Motor aşırı akım çektiği için termik röle OL1 atmış.',
    affectedItemIds: ['ol1'],
    faultType: 'overload',
    severity: 'warning',
    symptoms: ['Motor durmuş', 'Termik röle trip LED\'i yanıyor', 'Manuel reset gerekiyor', 'Motor aşırı ısınmış'],
    solution: 'Termik röleyi reset et. Motor akımını ölç. Mekanik yükü kontrol et (fren sürükleme, karşı ağırlık). Termik ayarını kontrol et.',
  },
  {
    id: 'pf-brake-contactor',
    name: 'Fren Kontaktörü Arızası (KM4)',
    nameEn: 'Brake Contactor Fault',
    description: 'Fren kontaktörü KM4 çekmiyor. Fren sürekli kapalı, motor yüklenme yapıyor.',
    affectedItemIds: ['km4'],
    faultType: 'stuck-off',
    severity: 'critical',
    symptoms: ['Asansör hareket etmiyor', 'Motor akımı çok yüksek', 'Fren sürükleme sesi', 'Motor aşırı ısınma'],
    solution: 'KM4 kontaktör bobinini ölç. Fren besleme sigortasını kontrol et (F6). Kontaktör bobini yanmışsa değiştir.',
  },
  {
    id: 'pf-safety-relay',
    name: 'Emniyet Rölesi Açık (K1)',
    nameEn: 'Safety Relay Open',
    description: 'Emniyet rölesi K1 emniyet zinciri kopukluğu nedeniyle açık.',
    affectedItemIds: ['k1'],
    faultType: 'stuck-off',
    severity: 'critical',
    symptoms: ['Emniyet zinciri açık hatası', 'Asansör hareket etmiyor', 'Kontaktörler çekmiyor'],
    solution: 'Emniyet zincirini adım adım kontrol et. Kapı kilitleri, regülatör, paraşüt, kuyu dibi ve kabin üstü stop butonlarını kontrol et.',
  },
  {
    id: 'pf-breaker-trip',
    name: 'Ana Şalter Atmış (Q1)',
    nameEn: 'Main Breaker Trip',
    description: 'Ana şalter Q1 aşırı akım veya kısa devre nedeniyle atmış. Tüm sistem enerjisiz.',
    affectedItemIds: ['q1', 'f1', 'f2', 'f3', 'km1', 'km2', 'km3', 'km4', 'vfd', 'plc1'],
    faultType: 'blown',
    severity: 'critical',
    symptoms: ['Panoda hiç enerji yok', 'Tüm LED\'ler sönük', 'Asansör tamamen durmuş'],
    solution: 'Kısa devre kaynağını bul. Motor kablolarını, kontaktörleri ve sigortaları kontrol et. Şalteri tekrar kapat.',
  },
  {
    id: 'pf-transformer',
    name: 'Trafo Arızası (TR1)',
    nameEn: 'Transformer Fault',
    description: 'Kumanda trafosu TR1 arızalı. 24V kumanda gerilimi üretilemiyor.',
    affectedItemIds: ['tr1', 'k1', 'plc1'],
    faultType: 'blown',
    severity: 'critical',
    symptoms: ['24V kumanda gerilimi yok', 'Emniyet zinciri çalışmıyor', 'Kumanda kartı karanlık'],
    solution: 'Trafo primer ve sekonder gerilimlerini ölç. Trafo arızalıysa aynı değerde (400/24V 100VA) ile değiştir.',
  },
  {
    id: 'pf-comm-loss',
    name: 'Haberleşme Kaybı (CAN Bus)',
    nameEn: 'Communication Loss',
    description: 'Kumanda kartı ile genişletme kartları arasında CAN bus haberleşmesi kesildi.',
    affectedItemIds: ['plc1', 'kbk2', 'kbk3'],
    faultType: 'comm-loss',
    severity: 'warning',
    symptoms: ['CAN hatası kodu', 'Kat çağrıları çalışmıyor', 'Bazı I/O\'lar yanıt vermiyor'],
    solution: 'Flat kablo bağlantılarını kontrol et. CAN bus terminasyonunu kontrol et. Genişletme kartı besleme gerilimini ölç.',
  },
];

interface Props {
  activeFaultId: string | null;
  onActivate: (id: string | null) => void;
}

const PanelFaultSimulator = ({ activeFaultId, onActivate }: Props) => {
  const [isOpen, setIsOpen] = useState(false);
  const activeFault = panelFaults.find(f => f.id === activeFaultId);

  return (
    <div className="relative">
      {/* Toggle button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono transition-colors ${
          activeFaultId
            ? 'bg-destructive text-destructive-foreground animate-pulse'
            : isOpen
            ? 'bg-accent text-accent-foreground'
            : 'bg-secondary text-muted-foreground hover:text-foreground'
        }`}
      >
        <AlertTriangle className="w-3.5 h-3.5" />
        {activeFaultId ? 'ARIZA AKTİF' : 'ARIZA SİM'}
      </button>

      {/* Dropdown panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -5, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -5, scale: 0.95 }}
            className="absolute right-0 top-full mt-2 z-50 w-[380px] max-h-[70vh] overflow-y-auto rounded-lg border border-border bg-card shadow-xl"
          >
            {/* Header */}
            <div className="sticky top-0 bg-card border-b border-border px-3 py-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-destructive" />
                <span className="text-xs font-mono font-bold text-foreground">PANO ARIZA SİMÜLATÖRÜ</span>
              </div>
              <div className="flex items-center gap-1">
                {activeFaultId && (
                  <button
                    onClick={() => onActivate(null)}
                    className="flex items-center gap-1 px-2 py-1 rounded text-[9px] font-mono bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" />
                    SIFIRLA
                  </button>
                )}
                <button onClick={() => setIsOpen(false)} className="w-6 h-6 rounded flex items-center justify-center hover:bg-secondary">
                  <X className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
              </div>
            </div>

            {/* Active fault detail */}
            {activeFault && (
              <div className="px-3 py-2 bg-destructive/5 border-b border-destructive/20">
                <div className="flex items-center gap-2 mb-1">
                  <motion.div
                    className="w-2 h-2 rounded-full bg-destructive"
                    animate={{ scale: [1, 1.3, 1], opacity: [1, 0.6, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  />
                  <span className="text-[10px] font-mono font-bold text-destructive">{activeFault.name}</span>
                </div>
                <p className="text-[9px] text-muted-foreground mb-1.5">{activeFault.description}</p>
                <div className="text-[9px] text-muted-foreground">
                  <span className="font-bold text-foreground">Belirtiler: </span>
                  {activeFault.symptoms.join(' • ')}
                </div>
                <div className="text-[9px] text-muted-foreground mt-1">
                  <span className="font-bold text-primary">Çözüm: </span>
                  {activeFault.solution}
                </div>
              </div>
            )}

            {/* Fault list */}
            <div className="p-2 space-y-1">
              {panelFaults.map(fault => {
                const isActive = activeFaultId === fault.id;
                return (
                  <button
                    key={fault.id}
                    onClick={() => {
                      const newId = isActive ? null : fault.id;
                      onActivate(newId);
                      if (newId) {
                        if (fault.faultType === 'blown') soundEngine.fuseBlown();
                        else if (fault.faultType === 'overload') soundEngine.thermalTrip();
                        else if (fault.faultType === 'short-circuit') soundEngine.arcFlash();
                        else if (fault.faultType === 'overheat') soundEngine.vfdFanBurst();
                        else if (fault.faultType === 'stuck-on' || fault.faultType === 'stuck-off') soundEngine.contactorPull();
                        else soundEngine.breakerToggle();
                        setTimeout(() => soundEngine.panelFaultAlarm(2000), 300);
                      }
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded transition-colors ${
                      isActive
                        ? 'bg-destructive/10 border border-destructive/30'
                        : 'hover:bg-secondary/50 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                        isActive ? 'bg-destructive animate-pulse' :
                        fault.severity === 'critical' ? 'bg-destructive/50' : 'bg-amber-500/50'
                      }`} />
                      <span className={`text-[10px] font-mono font-bold flex-1 ${isActive ? 'text-destructive' : 'text-foreground'}`}>
                        {fault.name}
                      </span>
                      <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded ${
                        fault.severity === 'critical' ? 'bg-destructive/10 text-destructive' : 'bg-amber-500/10 text-amber-600'
                      }`}>
                        {fault.severity === 'critical' ? 'KRİTİK' : 'UYARI'}
                      </span>
                    </div>
                    <div className="text-[8px] text-muted-foreground mt-0.5 ml-3.5">
                      Etkilenen: {fault.affectedItemIds.map(id => id.toUpperCase()).join(', ')}
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PanelFaultSimulator;
