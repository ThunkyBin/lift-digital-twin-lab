import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft, ChevronUp, ChevronDown, Settings, RotateCcw, Activity } from 'lucide-react';

// ═══════════════════════════════════════
// ARCODE TFT Parameter Menu Simulator
// ═══════════════════════════════════════

interface ParamValue {
  id: string;
  code: string;
  name: string;
  nameEn: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  description: string;
}

interface ParamGroup {
  id: string;
  code: string;
  name: string;
  nameEn: string;
  icon: string;
  params: ParamValue[];
}

const parameterGroups: ParamGroup[] = [
  {
    id: 'motor', code: 'P01', name: 'Motor Parametreleri', nameEn: 'Motor Parameters', icon: '⚡',
    params: [
      { id: 'p01-01', code: 'P01.01', name: 'Motor Tipi', nameEn: 'Motor Type', value: 1, min: 0, max: 3, step: 1, unit: '', description: '0=Asenkron, 1=PMSM, 2=IPM, 3=SynRM' },
      { id: 'p01-02', code: 'P01.02', name: 'Motor Gücü', nameEn: 'Motor Power', value: 7500, min: 100, max: 22000, step: 100, unit: 'W', description: 'Nominal motor gücü' },
      { id: 'p01-03', code: 'P01.03', name: 'Motor Gerilimi', nameEn: 'Motor Voltage', value: 380, min: 200, max: 480, step: 1, unit: 'V', description: 'Nominal motor gerilimi' },
      { id: 'p01-04', code: 'P01.04', name: 'Motor Akımı', nameEn: 'Motor Current', value: 15, min: 1, max: 50, step: 0.1, unit: 'A', description: 'Nominal motor akımı' },
      { id: 'p01-05', code: 'P01.05', name: 'Motor Frekansı', nameEn: 'Motor Frequency', value: 50, min: 25, max: 320, step: 1, unit: 'Hz', description: 'Nominal motor frekansı' },
      { id: 'p01-06', code: 'P01.06', name: 'Motor Devri', nameEn: 'Motor RPM', value: 1450, min: 100, max: 6000, step: 10, unit: 'rpm', description: 'Nominal motor devri' },
      { id: 'p01-07', code: 'P01.07', name: 'Kutup Sayısı', nameEn: 'Pole Pairs', value: 4, min: 1, max: 32, step: 1, unit: '', description: 'Motor kutup çifti sayısı' },
      { id: 'p01-08', code: 'P01.08', name: 'Stator Direnci', nameEn: 'Stator Resistance', value: 1.2, min: 0.01, max: 100, step: 0.01, unit: 'Ω', description: 'Stator sargı direnci (Rs)' },
      { id: 'p01-09', code: 'P01.09', name: 'Rotor Direnci', nameEn: 'Rotor Resistance', value: 0.9, min: 0.01, max: 100, step: 0.01, unit: 'Ω', description: 'Rotor sargı direnci (Rr)' },
      { id: 'p01-10', code: 'P01.10', name: 'Kaçak Endüktans', nameEn: 'Leakage Inductance', value: 12.5, min: 0.1, max: 500, step: 0.1, unit: 'mH', description: 'Toplam kaçak endüktans (Ls)' },
      { id: 'p01-11', code: 'P01.11', name: 'Auto-Tune', nameEn: 'Auto-Tune', value: 0, min: 0, max: 2, step: 1, unit: '', description: '0=Kapalı, 1=Durağan Tune, 2=Dönme Tune' },
    ],
  },
  {
    id: 'speed', code: 'P02', name: 'Hız Profili', nameEn: 'Speed Profile', icon: '📈',
    params: [
      { id: 'p02-01', code: 'P02.01', name: 'Nominal Hız', nameEn: 'Nominal Speed', value: 1.6, min: 0.1, max: 6.0, step: 0.01, unit: 'm/s', description: 'Asansör nominal hızı' },
      { id: 'p02-02', code: 'P02.02', name: 'Revizyon Hızı', nameEn: 'Inspection Speed', value: 0.3, min: 0.05, max: 0.63, step: 0.01, unit: 'm/s', description: 'Revizyon çalışma hızı (EN 81-20 max 0.63 m/s)' },
      { id: 'p02-03', code: 'P02.03', name: 'Seviye Hızı', nameEn: 'Leveling Speed', value: 0.05, min: 0.01, max: 0.15, step: 0.01, unit: 'm/s', description: 'Kat seviye hızı (son yaklaşma)' },
      { id: 'p02-04', code: 'P02.04', name: 'Hızlanma Jerk', nameEn: 'Accel Jerk', value: 1.5, min: 0.3, max: 5.0, step: 0.1, unit: 'm/s³', description: 'Hızlanma sarsıntısı (konfor ayarı)' },
      { id: 'p02-05', code: 'P02.05', name: 'Yavaşlama Jerk', nameEn: 'Decel Jerk', value: 1.2, min: 0.3, max: 5.0, step: 0.1, unit: 'm/s³', description: 'Yavaşlama sarsıntısı' },
      { id: 'p02-06', code: 'P02.06', name: 'Hızlanma Zamanı', nameEn: 'Accel Time', value: 3.0, min: 0.5, max: 15.0, step: 0.1, unit: 's', description: '0\'dan nominal hıza çıkma süresi' },
      { id: 'p02-07', code: 'P02.07', name: 'Yavaşlama Zamanı', nameEn: 'Decel Time', value: 3.5, min: 0.5, max: 15.0, step: 0.1, unit: 's', description: 'Nominal hızdan durma süresi' },
      { id: 'p02-08', code: 'P02.08', name: 'S-Curve Tipi', nameEn: 'S-Curve Type', value: 1, min: 0, max: 2, step: 1, unit: '', description: '0=Lineer, 1=S-Curve, 2=Sin²' },
      { id: 'p02-09', code: 'P02.09', name: 'Kısa Kat Hızı', nameEn: 'Short Floor Speed', value: 0.8, min: 0.2, max: 2.0, step: 0.05, unit: 'm/s', description: 'Bitişik kat seyir hızı' },
      { id: 'p02-10', code: 'P02.10', name: 'Ön Tork Süresi', nameEn: 'Pre-torque Time', value: 0.3, min: 0.0, max: 2.0, step: 0.05, unit: 's', description: 'Fren açılmadan önce tork uygulama süresi' },
    ],
  },
  {
    id: 'pid', code: 'P03', name: 'PID / Kontrol', nameEn: 'PID / Control', icon: '🎛️',
    params: [
      { id: 'p03-01', code: 'P03.01', name: 'Hız Kp (Oransal)', nameEn: 'Speed Kp', value: 30, min: 1, max: 200, step: 1, unit: '', description: 'Hız döngüsü oransal kazancı' },
      { id: 'p03-02', code: 'P03.02', name: 'Hız Ki (İntegral)', nameEn: 'Speed Ki', value: 15, min: 0, max: 100, step: 1, unit: '', description: 'Hız döngüsü integral kazancı' },
      { id: 'p03-03', code: 'P03.03', name: 'Hız Kd (Türev)', nameEn: 'Speed Kd', value: 0, min: 0, max: 50, step: 1, unit: '', description: 'Hız döngüsü türev kazancı (genelde 0)' },
      { id: 'p03-04', code: 'P03.04', name: 'Akım Kp', nameEn: 'Current Kp', value: 50, min: 1, max: 500, step: 1, unit: '', description: 'Akım döngüsü oransal kazancı' },
      { id: 'p03-05', code: 'P03.05', name: 'Akım Ki', nameEn: 'Current Ki', value: 25, min: 0, max: 200, step: 1, unit: '', description: 'Akım döngüsü integral kazancı' },
      { id: 'p03-06', code: 'P03.06', name: 'Konum Kazancı', nameEn: 'Position Gain', value: 80, min: 10, max: 500, step: 5, unit: '', description: 'Konum döngüsü kazancı (seviye ayarı)' },
      { id: 'p03-07', code: 'P03.07', name: 'Yük Kompanzasyonu', nameEn: 'Load Compensation', value: 70, min: 0, max: 100, step: 5, unit: '%', description: 'Yük ağırlığına göre tork kompanzasyonu' },
      { id: 'p03-08', code: 'P03.08', name: 'Anti-Rollback Tork', nameEn: 'Anti-Rollback Torque', value: 50, min: 0, max: 150, step: 5, unit: '%', description: 'Geri kayma önleme tork oranı' },
      { id: 'p03-09', code: 'P03.09', name: 'Filtre Zaman Sabiti', nameEn: 'Filter Time Const', value: 2.0, min: 0.1, max: 50, step: 0.1, unit: 'ms', description: 'Hız geri besleme filtre sabiti' },
      { id: 'p03-10', code: 'P03.10', name: 'Kararlılık Oranı', nameEn: 'Stability Factor', value: 100, min: 50, max: 200, step: 5, unit: '%', description: 'Genel sistem kararlılık çarpanı' },
    ],
  },
  {
    id: 'encoder', code: 'P04', name: 'Encoder Ayarları', nameEn: 'Encoder Settings', icon: '🔄',
    params: [
      { id: 'p04-01', code: 'P04.01', name: 'Encoder Tipi', nameEn: 'Encoder Type', value: 0, min: 0, max: 4, step: 1, unit: '', description: '0=ABZ, 1=SinCos, 2=EnDat, 3=SSI, 4=Resolver' },
      { id: 'p04-02', code: 'P04.02', name: 'Pulse/Devir', nameEn: 'PPR', value: 2048, min: 100, max: 65536, step: 1, unit: 'ppr', description: 'Encoder çözünürlüğü (pulse/devir)' },
      { id: 'p04-03', code: 'P04.03', name: 'Encoder Yönü', nameEn: 'Encoder Direction', value: 0, min: 0, max: 1, step: 1, unit: '', description: '0=Normal, 1=Ters' },
      { id: 'p04-04', code: 'P04.04', name: 'Z-Pulse Offset', nameEn: 'Z-Pulse Offset', value: 0, min: 0, max: 360, step: 1, unit: '°', description: 'Z pals açısal ofseti' },
      { id: 'p04-05', code: 'P04.05', name: 'Encoder Kaybı Dur', nameEn: 'Enc Loss Stop', value: 1, min: 0, max: 1, step: 1, unit: '', description: '0=Devam, 1=Acil Dur' },
    ],
  },
  {
    id: 'brake', code: 'P05', name: 'Fren Kontrolü', nameEn: 'Brake Control', icon: '🛑',
    params: [
      { id: 'p05-01', code: 'P05.01', name: 'Fren Açma Gecikmesi', nameEn: 'Brake Open Delay', value: 0.3, min: 0.0, max: 2.0, step: 0.05, unit: 's', description: 'Tork oluştuktan sonra fren açma gecikmesi' },
      { id: 'p05-02', code: 'P05.02', name: 'Fren Kapama Gecikmesi', nameEn: 'Brake Close Delay', value: 0.2, min: 0.0, max: 2.0, step: 0.05, unit: 's', description: 'Hız sıfırlandıktan sonra fren kapama gecikmesi' },
      { id: 'p05-03', code: 'P05.03', name: 'DC Enjeksiyon Akımı', nameEn: 'DC Inject Current', value: 30, min: 0, max: 100, step: 5, unit: '%', description: 'DC frenleme akım oranı' },
      { id: 'p05-04', code: 'P05.04', name: 'DC Enjeksiyon Süresi', nameEn: 'DC Inject Time', value: 0.5, min: 0.0, max: 5.0, step: 0.1, unit: 's', description: 'DC frenleme süresi' },
      { id: 'p05-05', code: 'P05.05', name: 'Fren Test Aralığı', nameEn: 'Brake Test Interval', value: 72, min: 0, max: 720, step: 1, unit: 'saat', description: 'Otomatik fren test aralığı (0=kapalı)' },
      { id: 'p05-06', code: 'P05.06', name: 'Çift Fren Modu', nameEn: 'Dual Brake Mode', value: 0, min: 0, max: 1, step: 1, unit: '', description: '0=Tek Fren, 1=Çift Fren (EN 81-20)' },
    ],
  },
  {
    id: 'protection', code: 'P06', name: 'Korumalar', nameEn: 'Protections', icon: '🛡️',
    params: [
      { id: 'p06-01', code: 'P06.01', name: 'Aşırı Akım Seviyesi', nameEn: 'OC Level', value: 180, min: 100, max: 300, step: 5, unit: '%', description: 'Anlık aşırı akım kesme seviyesi (nominal %)' },
      { id: 'p06-02', code: 'P06.02', name: 'Aşırı Yük Seviyesi', nameEn: 'OL Level', value: 120, min: 100, max: 200, step: 5, unit: '%', description: 'Aşırı yük I²t seviyesi (nominal %)' },
      { id: 'p06-03', code: 'P06.03', name: 'Aşırı Yük Süresi', nameEn: 'OL Time', value: 60, min: 10, max: 300, step: 5, unit: 's', description: 'Aşırı yükte izin verilen süre' },
      { id: 'p06-04', code: 'P06.04', name: 'DC Bus Üst Limit', nameEn: 'DC Bus OV', value: 780, min: 600, max: 900, step: 10, unit: 'V', description: 'DC bus aşırı gerilim limiti' },
      { id: 'p06-05', code: 'P06.05', name: 'DC Bus Alt Limit', nameEn: 'DC Bus UV', value: 380, min: 200, max: 500, step: 10, unit: 'V', description: 'DC bus düşük gerilim limiti' },
      { id: 'p06-06', code: 'P06.06', name: 'Isı Koruma (°C)', nameEn: 'Temp Protection', value: 85, min: 50, max: 120, step: 5, unit: '°C', description: 'Heatsink sıcaklık koruma eşiği' },
      { id: 'p06-07', code: 'P06.07', name: 'STO Aktif', nameEn: 'STO Enable', value: 1, min: 0, max: 1, step: 1, unit: '', description: '0=Kapalı, 1=Aktif (SIL 3)' },
    ],
  },
];

interface FaultLogEntry {
  code: string;
  name: string;
  nameEn: string;
  severity: 'critical' | 'warning' | 'info';
  description: string;
  timestamp: string;
  count: number;
}

const faultLog: FaultLogEntry[] = [
  { code: 'E001', name: 'Aşırı Akım (OC)', nameEn: 'Over Current', severity: 'critical', description: 'Motor fazında anlık aşırı akım tespit edildi. IGBT koruma devreye girdi.', timestamp: '2025-03-08 14:23:05', count: 3 },
  { code: 'E002', name: 'DC Bus Aşırı Gerilim', nameEn: 'DC Bus OV', severity: 'critical', description: 'DC bus gerilimi 780V limitini aştı. Rejeneratif enerji boşaltılamıyor.', timestamp: '2025-03-08 14:22:48', count: 1 },
  { code: 'E003', name: 'DC Bus Düşük Gerilim', nameEn: 'DC Bus UV', severity: 'warning', description: 'DC bus gerilimi 380V altına düştü. Şebeke dalgalanması olabilir.', timestamp: '2025-03-07 09:15:33', count: 2 },
  { code: 'E004', name: 'Motor Faz Kaybı', nameEn: 'Motor Phase Loss', severity: 'critical', description: 'Motor çıkış fazlarından biri algılanamıyor. Kablo veya motor bağlantı kontrolü yapın.', timestamp: '2025-03-07 08:44:12', count: 1 },
  { code: 'E005', name: 'Encoder Hatası', nameEn: 'Encoder Error', severity: 'critical', description: 'Encoder sinyali kayboldu veya tutarsız. Encoder bağlantısı ve kabloyu kontrol edin.', timestamp: '2025-03-06 16:30:00', count: 5 },
  { code: 'E006', name: 'Heatsink Aşırı Sıcaklık', nameEn: 'Heatsink OT', severity: 'warning', description: 'Soğutucu sıcaklığı 85°C eşiğini aştı. Fan çalışmasını kontrol edin.', timestamp: '2025-03-06 15:12:45', count: 2 },
  { code: 'E007', name: 'STO Aktif', nameEn: 'STO Active', severity: 'info', description: 'Safe Torque Off giriş sinyali algılandı. Emniyet zinciri kontrol edin.', timestamp: '2025-03-06 14:55:20', count: 8 },
  { code: 'E008', name: 'Fren Hatası', nameEn: 'Brake Fault', severity: 'critical', description: 'Fren açma/kapama süresi beklenen değerin dışında. Fren mekanik kontrolü yapın.', timestamp: '2025-03-05 11:08:33', count: 1 },
  { code: 'E009', name: 'İç Haberleşme Hatası', nameEn: 'Internal Comm Error', severity: 'warning', description: 'CPU-DSP arası SPI haberleşme zaman aşımı. Firmware güncellemesi gerekebilir.', timestamp: '2025-03-05 10:55:00', count: 3 },
  { code: 'E010', name: 'Aşırı Yük', nameEn: 'Overload', severity: 'warning', description: 'Motor akımı nominal değerin %120 üzerinde uzun süre kaldı (I²t koruma).', timestamp: '2025-03-04 17:22:11', count: 4 },
  { code: 'E011', name: 'CAN Bus Timeout', nameEn: 'CAN Bus Timeout', severity: 'warning', description: 'CAN haberleşme 500ms içinde yanıt alınamadı. Kablo ve terminal direncini kontrol edin.', timestamp: '2025-03-04 16:00:00', count: 6 },
  { code: 'E012', name: 'IGBT Kısa Devre', nameEn: 'IGBT Short Circuit', severity: 'critical', description: 'IGBT modül desatürasyon koruması devreye girdi. Modül hasarlı olabilir.', timestamp: '2025-03-03 09:30:15', count: 1 },
];

type MenuState = 'groups' | 'params' | 'edit' | 'faultLog' | 'monitor';

interface MonitorValue {
  id: string;
  name: string;
  unit: string;
  getValue: () => number;
  min: number;
  max: number;
  warning?: number;
  critical?: number;
  color: string;
}

const monitorChannels: MonitorValue[] = [
  { id: 'motor-current', name: 'Motor Akımı', unit: 'A', getValue: () => 3.2 + Math.sin(Date.now() / 800) * 1.5 + Math.random() * 0.3, min: 0, max: 30, warning: 18, critical: 25, color: '#4a9eff' },
  { id: 'dc-bus', name: 'DC Bus Gerilimi', unit: 'V', getValue: () => 540 + Math.sin(Date.now() / 2000) * 8 + Math.random() * 3, min: 0, max: 800, warning: 700, critical: 780, color: '#ffa94a' },
  { id: 'motor-speed', name: 'Motor Hızı', unit: 'rpm', getValue: () => Math.abs(Math.sin(Date.now() / 3000)) * 1450 * (Math.sin(Date.now() / 5000) > 0 ? 1 : 0.6), min: 0, max: 2000, color: '#4aff9e' },
  { id: 'encoder-speed', name: 'Encoder Hızı', unit: 'm/s', getValue: () => Math.abs(Math.sin(Date.now() / 3000)) * 1.6 * (Math.sin(Date.now() / 5000) > 0 ? 1 : 0.5), min: 0, max: 3, color: '#ff6bcb' },
  { id: 'motor-torque', name: 'Motor Torku', unit: '%', getValue: () => 25 + Math.sin(Date.now() / 1200) * 15 + Math.random() * 5, min: -100, max: 100, color: '#c49eff' },
  { id: 'heatsink-temp', name: 'Heatsink Sıcaklık', unit: '°C', getValue: () => 42 + Math.sin(Date.now() / 10000) * 8 + Math.random() * 0.5, min: 0, max: 120, warning: 75, critical: 85, color: '#ff4444' },
  { id: 'output-freq', name: 'Çıkış Frekansı', unit: 'Hz', getValue: () => Math.abs(Math.sin(Date.now() / 3000)) * 50, min: 0, max: 80, color: '#44ddff' },
  { id: 'output-voltage', name: 'Çıkış Gerilimi', unit: 'V', getValue: () => Math.abs(Math.sin(Date.now() / 3000)) * 380, min: 0, max: 480, color: '#ffdd44' },
];

const ArcodeParameterScreen = () => {
  const [menuState, setMenuState] = useState<MenuState>('groups');
  const [selectedGroupIdx, setSelectedGroupIdx] = useState(0);
  const [selectedParamIdx, setSelectedParamIdx] = useState(0);
  const [editValue, setEditValue] = useState(0);
  const [paramValues, setParamValues] = useState<Record<string, number>>({});
  const [blinkCursor, setBlinkCursor] = useState(true);

  // Blink effect
  useState(() => {
    const interval = setInterval(() => setBlinkCursor(b => !b), 500);
    return () => clearInterval(interval);
  });

  const [faultFilter, setFaultFilter] = useState<'all' | 'critical' | 'warning' | 'info'>('all');
  const [monitorValues, setMonitorValues] = useState<Record<string, number>>({});
  const monitorRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Monitor live update
  useEffect(() => {
    if (menuState === 'monitor') {
      monitorRef.current = setInterval(() => {
        const vals: Record<string, number> = {};
        monitorChannels.forEach(ch => { vals[ch.id] = ch.getValue(); });
        setMonitorValues(vals);
      }, 200);
    }
    return () => { if (monitorRef.current) clearInterval(monitorRef.current); };
  }, [menuState]);

  const currentGroup = parameterGroups[selectedGroupIdx];
  const currentParam = currentGroup?.params[selectedParamIdx];

  const filteredFaults = faultLog.filter(f => faultFilter === 'all' || f.severity === faultFilter);

  const getParamValue = useCallback((param: ParamValue) => {
    return paramValues[param.id] ?? param.value;
  }, [paramValues]);

  const formatValue = (val: number, param: ParamValue) => {
    if (param.step < 1) return val.toFixed(param.step < 0.1 ? 2 : 1);
    return val.toString();
  };

  const handleGroupSelect = (idx: number) => {
    setSelectedGroupIdx(idx);
    setSelectedParamIdx(0);
    setMenuState('params');
  };

  const handleParamSelect = (idx: number) => {
    setSelectedParamIdx(idx);
    const param = parameterGroups[selectedGroupIdx].params[idx];
    setEditValue(getParamValue(param));
    setMenuState('edit');
  };

  const handleValueChange = (delta: number) => {
    if (!currentParam) return;
    const newVal = Math.round((editValue + delta * currentParam.step) * 1000) / 1000;
    setEditValue(Math.max(currentParam.min, Math.min(currentParam.max, newVal)));
  };

  const handleSave = () => {
    if (!currentParam) return;
    setParamValues(prev => ({ ...prev, [currentParam.id]: editValue }));
    setMenuState('params');
  };

  const handleBack = () => {
    if (menuState === 'edit') setMenuState('params');
    else if (menuState === 'params') setMenuState('groups');
    else if (menuState === 'faultLog') setMenuState('groups');
    else if (menuState === 'monitor') setMenuState('groups');
  };

  const handleReset = () => {
    setParamValues({});
    setMenuState('groups');
    setSelectedGroupIdx(0);
    setSelectedParamIdx(0);
  };

  return (
    <div className="rounded-lg overflow-hidden border border-border bg-card">
      {/* TFT Header bar */}
      <div className="bg-[hsl(var(--primary))] px-3 py-1.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Settings className="w-3.5 h-3.5 text-primary-foreground" />
          <span className="text-[11px] font-mono font-bold text-primary-foreground">ARCODE PARAMETRE</span>
        </div>
        <span className="text-[9px] font-mono text-primary-foreground/70">v3.42</span>
      </div>

      {/* TFT Screen */}
      <div className="bg-[#0a1628] p-0.5">
        <div className="bg-[#0d1f3c] rounded-sm border border-[#1a3a6a]/50 min-h-[240px]">
          <AnimatePresence mode="wait">
            {menuState === 'groups' && (
              <motion.div
                key="groups"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.15 }}
                className="p-2"
              >
                <div className="text-[10px] font-mono text-[#4a9eff] mb-2 border-b border-[#1a3a6a]/50 pb-1">
                  ▸ ANA MENÜ
                </div>
                <div className="space-y-0.5">
                  {parameterGroups.map((group, idx) => (
                    <button
                      key={group.id}
                      onClick={() => handleGroupSelect(idx)}
                      className={`w-full text-left px-2 py-1.5 rounded text-[10px] font-mono flex items-center gap-2 transition-colors ${
                        selectedGroupIdx === idx
                          ? 'bg-[#1a3a6a] text-[#4a9eff]'
                          : 'text-[#7ab8ff]/70 hover:bg-[#1a3a6a]/50 hover:text-[#7ab8ff]'
                      }`}
                    >
                      <span className="text-xs">{group.icon}</span>
                      <span className="text-[#4a9eff]/60 w-8">{group.code}</span>
                      <span className="flex-1">{group.name}</span>
                      <ChevronRight className="w-3 h-3 text-[#4a9eff]/40" />
                    </button>
                  ))}
                  {/* Fault Log entry */}
                  <button
                    onClick={() => setMenuState('faultLog')}
                    className="w-full text-left px-2 py-1.5 rounded text-[10px] font-mono flex items-center gap-2 transition-colors text-[#ff6b6b]/70 hover:bg-[#3a1a1a]/50 hover:text-[#ff6b6b]"
                  >
                    <span className="text-xs">⚠️</span>
                    <span className="text-[#ff6b6b]/60 w-8">LOG</span>
                    <span className="flex-1">Arıza Geçmişi</span>
                    <span className="px-1.5 py-0.5 rounded bg-[#ff6b6b]/20 text-[#ff6b6b] text-[8px] font-bold">{faultLog.length}</span>
                    <ChevronRight className="w-3 h-3 text-[#ff6b6b]/40" />
                  </button>
                  {/* Monitor entry */}
                  <button
                    onClick={() => setMenuState('monitor')}
                    className="w-full text-left px-2 py-1.5 rounded text-[10px] font-mono flex items-center gap-2 transition-colors text-[#4aff9e]/70 hover:bg-[#1a3a2a]/50 hover:text-[#4aff9e]"
                  >
                    <span className="text-xs">📊</span>
                    <span className="text-[#4aff9e]/60 w-8">MON</span>
                    <span className="flex-1">Gerçek Zamanlı İzleme</span>
                    <span className="w-2 h-2 rounded-full bg-[#4aff9e] animate-pulse" />
                    <ChevronRight className="w-3 h-3 text-[#4aff9e]/40" />
                  </button>
                </div>
              </motion.div>
            )}

            {menuState === 'params' && currentGroup && (
              <motion.div
                key="params"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.15 }}
                className="p-2"
              >
                <div className="text-[10px] font-mono text-[#4a9eff] mb-2 border-b border-[#1a3a6a]/50 pb-1 flex items-center gap-2">
                  <span className="text-xs">{currentGroup.icon}</span>
                  {currentGroup.code} — {currentGroup.name}
                </div>
                <div className="space-y-0.5 max-h-[200px] overflow-y-auto scrollbar-thin">
                  {currentGroup.params.map((param, idx) => {
                    const val = getParamValue(param);
                    const isModified = paramValues[param.id] !== undefined;
                    return (
                      <button
                        key={param.id}
                        onClick={() => handleParamSelect(idx)}
                        className="w-full text-left px-2 py-1 rounded text-[9px] font-mono flex items-center gap-1 transition-colors text-[#7ab8ff]/70 hover:bg-[#1a3a6a]/50 hover:text-[#7ab8ff]"
                      >
                        <span className="text-[#4a9eff]/50 w-12 flex-shrink-0">{param.code}</span>
                        <span className="flex-1 truncate">{param.name}</span>
                        <span className={`w-16 text-right flex-shrink-0 ${isModified ? 'text-[#ffa94a]' : 'text-[#4a9eff]'}`}>
                          {formatValue(val, param)}{param.unit && <span className="text-[8px] ml-0.5 opacity-60">{param.unit}</span>}
                        </span>
                        {isModified && <span className="text-[7px] text-[#ffa94a]">●</span>}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {menuState === 'edit' && currentParam && (
              <motion.div
                key="edit"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="p-3"
              >
                <div className="text-[9px] font-mono text-[#4a9eff]/60 mb-1">{currentParam.code}</div>
                <div className="text-[11px] font-mono text-[#7ab8ff] font-bold mb-1">{currentParam.name}</div>
                <div className="text-[8px] font-mono text-[#4a9eff]/40 mb-3">{currentParam.description}</div>

                {/* Value display */}
                <div className="bg-[#0a1628] rounded border border-[#1a3a6a] p-3 mb-3 text-center">
                  <div className="text-[24px] font-mono font-bold text-[#4a9eff] tracking-wider">
                    {blinkCursor ? formatValue(editValue, currentParam) : <span className="opacity-80">{formatValue(editValue, currentParam)}</span>}
                    {currentParam.unit && <span className="text-[12px] ml-1 text-[#4a9eff]/50">{currentParam.unit}</span>}
                  </div>
                  <div className="flex justify-between mt-1.5 text-[7px] font-mono text-[#4a9eff]/30">
                    <span>MIN: {formatValue(currentParam.min, currentParam)}</span>
                    <span>MAX: {formatValue(currentParam.max, currentParam)}</span>
                  </div>
                  {/* Bar indicator */}
                  <div className="mt-2 h-1.5 bg-[#1a3a6a]/30 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#4a9eff] rounded-full transition-all duration-150"
                      style={{
                        width: `${((editValue - currentParam.min) / (currentParam.max - currentParam.min)) * 100}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Up/Down buttons */}
                <div className="flex items-center justify-center gap-3 mb-2">
                  <button
                    onClick={() => handleValueChange(-10)}
                    className="w-8 h-8 rounded bg-[#1a3a6a]/50 text-[#4a9eff]/60 hover:bg-[#1a3a6a] hover:text-[#4a9eff] flex items-center justify-center transition-colors text-[9px] font-mono"
                  >
                    ▼▼
                  </button>
                  <button
                    onClick={() => handleValueChange(-1)}
                    className="w-10 h-10 rounded bg-[#1a3a6a]/50 text-[#4a9eff] hover:bg-[#1a3a6a] flex items-center justify-center transition-colors"
                  >
                    <ChevronDown className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleValueChange(1)}
                    className="w-10 h-10 rounded bg-[#1a3a6a]/50 text-[#4a9eff] hover:bg-[#1a3a6a] flex items-center justify-center transition-colors"
                  >
                    <ChevronUp className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleValueChange(10)}
                    className="w-8 h-8 rounded bg-[#1a3a6a]/50 text-[#4a9eff]/60 hover:bg-[#1a3a6a] hover:text-[#4a9eff] flex items-center justify-center transition-colors text-[9px] font-mono"
                  >
                    ▲▲
                  </button>
                </div>

                {/* Save / Cancel */}
                <div className="flex gap-2">
                  <button
                    onClick={handleBack}
                    className="flex-1 py-1.5 rounded bg-[#1a3a6a]/30 text-[9px] font-mono text-[#7ab8ff]/60 hover:bg-[#1a3a6a]/50 transition-colors"
                  >
                    İPTAL
                  </button>
                  <button
                    onClick={handleSave}
                    className="flex-1 py-1.5 rounded bg-[#1a3a6a] text-[9px] font-mono text-[#4a9eff] font-bold hover:bg-[#1a4a8a] transition-colors"
                  >
                    ✓ KAYDET
                  </button>
                </div>
              </motion.div>
            )}
            {menuState === 'monitor' && (
              <motion.div
                key="monitor"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.15 }}
                className="p-2"
              >
                <div className="text-[10px] font-mono text-[#4aff9e] mb-2 border-b border-[#1a3a2a]/50 pb-1 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#4aff9e] animate-pulse" />
                  GERÇEK ZAMANLI İZLEME
                </div>
                <div className="space-y-1 max-h-[220px] overflow-y-auto scrollbar-thin">
                  {monitorChannels.map(ch => {
                    const val = monitorValues[ch.id] ?? 0;
                    const pct = Math.min(100, Math.max(0, ((val - ch.min) / (ch.max - ch.min)) * 100));
                    const isWarning = ch.warning && val >= ch.warning;
                    const isCritical = ch.critical && val >= ch.critical;
                    return (
                      <div key={ch.id} className="px-1.5 py-1 rounded bg-[#0a1628]/80">
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="text-[8px] font-mono" style={{ color: ch.color + 'aa' }}>{ch.name}</span>
                          <span className={`text-[11px] font-mono font-bold tabular-nums ${
                            isCritical ? 'text-[#ff4444]' : isWarning ? 'text-[#ffa94a]' : ''
                          }`} style={!isCritical && !isWarning ? { color: ch.color } : {}}>
                            {val.toFixed(ch.unit === 'rpm' || ch.unit === 'V' ? 0 : 1)}
                            <span className="text-[7px] ml-0.5 opacity-50">{ch.unit}</span>
                          </span>
                        </div>
                        <div className="h-1 bg-[#1a3a6a]/30 rounded-full overflow-hidden">
                          <motion.div
                            className="h-full rounded-full"
                            style={{ backgroundColor: isCritical ? '#ff4444' : isWarning ? '#ffa94a' : ch.color, width: `${pct}%` }}
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 0.15 }}
                          />
                        </div>
                        {(ch.warning || ch.critical) && (
                          <div className="flex justify-end gap-2 mt-0.5">
                            {ch.warning && <span className="text-[6px] font-mono text-[#ffa94a]/40">⚠ {ch.warning}{ch.unit}</span>}
                            {ch.critical && <span className="text-[6px] font-mono text-[#ff4444]/40">✕ {ch.critical}{ch.unit}</span>}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
            {menuState === 'faultLog' && (
              <motion.div
                key="faultLog"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.15 }}
                className="p-2"
              >
                <div className="text-[10px] font-mono text-[#ff6b6b] mb-2 border-b border-[#3a1a1a]/50 pb-1 flex items-center gap-2">
                  <span className="text-xs">⚠️</span>
                  ARIZA GEÇMİŞİ — {filteredFaults.length} kayıt
                </div>
                {/* Severity filter */}
                <div className="flex gap-1 mb-2">
                  {(['all', 'critical', 'warning', 'info'] as const).map(f => (
                    <button
                      key={f}
                      onClick={() => setFaultFilter(f)}
                      className={`px-1.5 py-0.5 rounded text-[8px] font-mono transition-colors ${
                        faultFilter === f
                          ? f === 'critical' ? 'bg-[#ff4444]/20 text-[#ff4444]'
                            : f === 'warning' ? 'bg-[#ffa94a]/20 text-[#ffa94a]'
                            : f === 'info' ? 'bg-[#4a9eff]/20 text-[#4a9eff]'
                            : 'bg-[#1a3a6a] text-[#7ab8ff]'
                          : 'text-[#7ab8ff]/40 hover:text-[#7ab8ff]/70'
                      }`}
                    >
                      {f === 'all' ? 'TÜMÜ' : f === 'critical' ? 'KRİTİK' : f === 'warning' ? 'UYARI' : 'BİLGİ'}
                    </button>
                  ))}
                </div>
                <div className="space-y-0.5 max-h-[200px] overflow-y-auto scrollbar-thin">
                  {filteredFaults.map((fault) => (
                    <div
                      key={fault.code}
                      className={`px-2 py-1.5 rounded text-[9px] font-mono border-l-2 ${
                        fault.severity === 'critical' ? 'border-l-[#ff4444] bg-[#ff4444]/5' :
                        fault.severity === 'warning' ? 'border-l-[#ffa94a] bg-[#ffa94a]/5' :
                        'border-l-[#4a9eff] bg-[#4a9eff]/5'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`font-bold ${
                          fault.severity === 'critical' ? 'text-[#ff4444]' :
                          fault.severity === 'warning' ? 'text-[#ffa94a]' : 'text-[#4a9eff]'
                        }`}>{fault.code}</span>
                        <span className="text-[#7ab8ff] flex-1 truncate">{fault.name}</span>
                        <span className="text-[#7ab8ff]/30">×{fault.count}</span>
                      </div>
                      <div className="text-[8px] text-[#4a9eff]/40 mt-0.5">{fault.timestamp}</div>
                      <div className="text-[8px] text-[#7ab8ff]/50 mt-0.5 leading-tight">{fault.description}</div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom navigation bar */}
      <div className="bg-secondary/50 px-2 py-1.5 flex items-center justify-between border-t border-border">
        <button
          onClick={handleBack}
          disabled={menuState === 'groups' || menuState === 'faultLog'}
          className="flex items-center gap-1 px-2 py-1 rounded text-[9px] font-mono text-muted-foreground hover:text-foreground hover:bg-secondary disabled:opacity-30 disabled:pointer-events-none transition-colors"
        >
          <ChevronLeft className="w-3 h-3" />
          GERİ
        </button>
        <div className="text-[8px] font-mono text-muted-foreground/50">
          {menuState === 'groups' ? `${parameterGroups.length} grup` : menuState === 'params' ? `${currentGroup?.params.length} parametre` : menuState === 'faultLog' ? `${filteredFaults.length} hata kaydı` : 'düzenleme'}
        </div>
        <button
          onClick={handleReset}
          className="flex items-center gap-1 px-2 py-1 rounded text-[9px] font-mono text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
        >
          <RotateCcw className="w-3 h-3" />
          SIFIRLA
        </button>
      </div>
    </div>
  );
};

export default ArcodeParameterScreen;
