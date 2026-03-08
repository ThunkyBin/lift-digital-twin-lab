/**
 * Brand-Specific Parameter Screens
 * Otis, KONE, Schindler, ThyssenKrupp ve Röle kumanda parametre/servis ekranları
 */
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft, Activity, AlertTriangle, Settings, Wifi } from 'lucide-react';

// ═══════════════════════════════════════
// FAULT CODE DATABASES
// ═══════════════════════════════════════
interface FaultCode {
  code: string;
  name: string;
  severity: 'critical' | 'warning' | 'info';
  description: string;
  solution: string;
}

const otisFaults: FaultCode[] = [
  { code: 'GF01', name: 'Drive Fault', severity: 'critical', description: 'ReGen sürücü iletişim kaybı', solution: 'GECB-Drive CAN kablosunu kontrol et' },
  { code: 'GF02', name: 'Encoder Fault', severity: 'critical', description: 'ACA4 enkoder sinyal kaybı', solution: 'Enkoder kablosu ve bağlantısını kontrol et' },
  { code: 'GF03', name: 'Safety Chain Open', severity: 'critical', description: 'Emniyet zinciri açık', solution: 'Emniyet zinciri elemanlarını sırayla kontrol et' },
  { code: 'GF04', name: 'Door Zone Fault', severity: 'warning', description: 'Kapı bölgesi algılama hatası', solution: 'Door zone sensörünü kontrol et' },
  { code: 'GF05', name: 'Overspeed', severity: 'critical', description: 'Aşırı hız algılandı', solution: 'Governor ve hız parametrelerini kontrol et' },
  { code: 'GF06', name: 'Motor Overheat', severity: 'warning', description: 'Motor sıcaklığı yüksek', solution: 'Motor fanı ve termistörü kontrol et' },
  { code: 'GF07', name: 'DC Bus OV', severity: 'critical', description: 'DC bus aşırı gerilim', solution: 'Giriş gerilimini ve fren direncini kontrol et' },
  { code: 'GF08', name: 'CAN Error', severity: 'warning', description: 'CAN bus iletişim hatası', solution: 'CAN kablolama ve terminasyon dirençlerini kontrol et' },
  { code: 'GF09', name: 'UCM Fault', severity: 'critical', description: 'Kontrolsüz kabin hareketi', solution: 'Fren ve sürücü sistemini acil kontrol et' },
  { code: 'GF10', name: 'STO Active', severity: 'info', description: 'Safe Torque Off aktif', solution: 'Normal kapatma — STO resetle' },
  { code: 'GF11', name: 'Brake Fault', severity: 'critical', description: 'Fren kontağı tutarsız', solution: 'Fren mekanizmasını ve kontaktörünü kontrol et' },
  { code: 'GF12', name: 'eView Offline', severity: 'info', description: 'IoT bağlantısı yok', solution: 'Internet bağlantısını kontrol et' },
];

const koneFaults: FaultCode[] = [
  { code: 'LCE-001', name: 'Drive Communication', severity: 'critical', description: 'V3F sürücü ile iletişim kesildi', solution: 'CAN1 bus kablolarını kontrol et' },
  { code: 'LCE-002', name: 'Encoder Error', severity: 'critical', description: 'Motor enkoder sinyal kaybı', solution: 'EnDat enkoder kablosunu ve bağlantısını kontrol et' },
  { code: 'LCE-003', name: 'Safety CPU', severity: 'critical', description: 'Güvenlik CPU hatası', solution: 'Güvenlik modülünü resetle, gerekirse değiştir' },
  { code: 'LCE-004', name: 'Door Timeout', severity: 'warning', description: 'KDL-16 kapı zaman aşımı', solution: 'Kapı mekanizmasını ve sensörleri kontrol et' },
  { code: 'LCE-005', name: 'Overload', severity: 'warning', description: 'Aşırı yük algılandı', solution: 'Yük hücresini kontrol et' },
  { code: 'LCE-006', name: 'EcoDisc Temp', severity: 'warning', description: 'EcoDisc motor sıcaklığı yüksek', solution: 'Motor soğutma ve termistörü kontrol et' },
  { code: 'LCE-007', name: 'CAN2 Error', severity: 'warning', description: 'Yedek CAN bus hatası', solution: 'CAN2 kablolama kontrolü' },
  { code: 'LCE-008', name: 'Regen Fault', severity: 'critical', description: 'Regeneratif frenleme hatası', solution: 'DC bus ve fren direncini kontrol et' },
  { code: 'LCE-009', name: 'KONE API Offline', severity: 'info', description: 'Cloud bağlantısı yok', solution: 'Ethernet bağlantısını kontrol et' },
  { code: 'LCE-010', name: 'UCM Detected', severity: 'critical', description: 'Kontrolsüz hareket algılandı', solution: 'Fren sistemi acil kontrol' },
];

const schindlerFaults: FaultCode[] = [
  { code: 'QKS-E01', name: 'Drive Fault', severity: 'critical', description: 'QKS sürücü arızası', solution: 'QKS-Link iletişimini kontrol et' },
  { code: 'QKS-E02', name: 'Safety Relay', severity: 'critical', description: 'Güvenlik rölesi açık', solution: 'Emniyet zincirini kontrol et' },
  { code: 'QKS-E03', name: 'PG Fault', severity: 'critical', description: 'Pulse generator hatası', solution: 'Enkoder kablosu kontrolü' },
  { code: 'QKS-E04', name: 'Door Fault', severity: 'warning', description: 'Kapı açma/kapama arızası', solution: 'Kapı motoru ve kontakları kontrol et' },
  { code: 'QKS-E05', name: 'LON Error', severity: 'warning', description: 'LonWorks iletişim hatası', solution: 'LON bus bağlantılarını kontrol et' },
  { code: 'QKS-E06', name: 'Overspeed', severity: 'critical', description: 'Aşırı hız — regülatör', solution: 'Regülatörü ve hız ayarlarını kontrol et' },
  { code: 'QKS-E07', name: 'PORT Error', severity: 'info', description: 'PORT dispatch hatası', solution: 'PORT terminal panelini kontrol et' },
  { code: 'QKS-E08', name: 'Motor Phase', severity: 'critical', description: 'Motor fazı açık', solution: 'Motor kablolarını kontrol et' },
];

const tkFaults: FaultCode[] = [
  { code: 'MC-F01', name: 'CPIK Drive', severity: 'critical', description: 'CPIK sürücü iletişim hatası', solution: 'CPI-Bus kablolarını kontrol et' },
  { code: 'MC-F02', name: 'Encoder Loss', severity: 'critical', description: 'Enkoder sinyal kaybı', solution: 'Enkoder bağlantısını kontrol et' },
  { code: 'MC-F03', name: 'Safety CPU', severity: 'critical', description: 'Güvenlik CPU arızası', solution: 'Güvenlik kartını kontrol et' },
  { code: 'MC-F04', name: 'TAC Timeout', severity: 'warning', description: 'TAC-50 seyir kontrol zaman aşımı', solution: 'TAC-Link bağlantısını kontrol et' },
  { code: 'MC-F05', name: 'Brake Monitor', severity: 'critical', description: 'Fren izleme hatası', solution: 'Fren kontakları ve mekanizmasını kontrol et' },
  { code: 'MC-F06', name: 'Overtemp', severity: 'warning', description: 'Heatsink sıcaklığı yüksek', solution: 'Fan ve hava akışını kontrol et' },
  { code: 'MC-F07', name: 'MAX Offline', severity: 'info', description: 'MAX IoT bağlantısı yok', solution: 'Internet bağlantısını kontrol et' },
  { code: 'MC-F08', name: 'DC Bus UV', severity: 'critical', description: 'DC bus düşük gerilim', solution: 'Giriş beslemesini kontrol et' },
];

// ═══════════════════════════════════════
// MONITOR VALUES
// ═══════════════════════════════════════
interface MonitorChannel {
  id: string;
  name: string;
  unit: string;
  getValue: () => number;
  min: number;
  max: number;
  warning: number;
  critical: number;
  color: string;
}

const globalMonitorChannels: MonitorChannel[] = [
  { id: 'motor-current', name: 'Motor Akımı', unit: 'A', getValue: () => 4.5 + Math.sin(Date.now() / 700) * 2 + Math.random() * 0.5, min: 0, max: 40, warning: 25, critical: 35, color: '#4a9eff' },
  { id: 'dc-bus', name: 'DC Bus', unit: 'V', getValue: () => 565 + Math.sin(Date.now() / 2000) * 10 + Math.random() * 5, min: 0, max: 800, warning: 720, critical: 780, color: '#ffa94a' },
  { id: 'motor-speed', name: 'Motor Hızı', unit: 'rpm', getValue: () => 120 + Math.sin(Date.now() / 1500) * 80 + Math.random() * 5, min: 0, max: 300, warning: 250, critical: 280, color: '#4aff9e' },
  { id: 'torque', name: 'Tork', unit: '%', getValue: () => 45 + Math.sin(Date.now() / 900) * 25 + Math.random() * 3, min: 0, max: 150, warning: 110, critical: 140, color: '#ff6b9d' },
  { id: 'heatsink', name: 'Heatsink Sıcaklık', unit: '°C', getValue: () => 42 + Math.sin(Date.now() / 5000) * 8 + Math.random() * 2, min: 0, max: 100, warning: 75, critical: 90, color: '#ff4a4a' },
  { id: 'power', name: 'Anlık Güç', unit: 'kW', getValue: () => 3.2 + Math.sin(Date.now() / 1200) * 2 + Math.random() * 0.3, min: 0, max: 30, warning: 20, critical: 28, color: '#c084fc' },
];

// ═══════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════
type BrandId = 'otis-gecb' | 'kone-lcecpu' | 'schindler-miconic' | 'tk-mc2';

const brandMeta: Record<BrandId, { name: string; color: string; bgColor: string; faults: FaultCode[]; screenTitle: string }> = {
  'otis-gecb': { name: 'Otis GECB', color: '#0066cc', bgColor: '#001a33', faults: otisFaults, screenTitle: 'OTIS — GEN2 SERVICE TOOL' },
  'kone-lcecpu': { name: 'KONE LCE', color: '#0099ff', bgColor: '#001529', faults: koneFaults, screenTitle: 'KONE — LCE SERVICE TOOL' },
  'schindler-miconic': { name: 'Schindler Miconic', color: '#cc3300', bgColor: '#1a0500', faults: schindlerFaults, screenTitle: 'SCHINDLER — QKS DIAGNOSTICS' },
  'tk-mc2': { name: 'TK MC2', color: '#6633cc', bgColor: '#0d0033', faults: tkFaults, screenTitle: 'THYSSENKRUPP — MC2 SERVICE' },
};

type ScreenView = 'menu' | 'faults' | 'monitor' | 'params' | 'iot';

const BrandParameterScreen = ({ brandId }: { brandId: BrandId }) => {
  const meta = brandMeta[brandId];
  const [view, setView] = useState<ScreenView>('menu');
  const [faultFilter, setFaultFilter] = useState<'all' | 'critical' | 'warning' | 'info'>('all');
  const [monitorValues, setMonitorValues] = useState<Record<string, number>>({});
  const monitorRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (view === 'monitor') {
      monitorRef.current = setInterval(() => {
        const vals: Record<string, number> = {};
        globalMonitorChannels.forEach(ch => { vals[ch.id] = ch.getValue(); });
        setMonitorValues(vals);
      }, 200);
    }
    return () => { if (monitorRef.current) clearInterval(monitorRef.current); };
  }, [view]);

  const filteredFaults = meta.faults.filter(f => faultFilter === 'all' || f.severity === faultFilter);

  return (
    <div className="rounded-lg overflow-hidden border border-border" style={{ backgroundColor: meta.bgColor }}>
      {/* Header bar */}
      <div className="px-3 py-2 flex items-center justify-between" style={{ backgroundColor: meta.color + '30', borderBottom: `1px solid ${meta.color}40` }}>
        <div className="flex items-center gap-2">
          <Settings className="w-3.5 h-3.5" style={{ color: meta.color }} />
          <span className="text-[10px] font-mono font-bold" style={{ color: meta.color }}>{meta.screenTitle}</span>
        </div>
        {view !== 'menu' && (
          <button onClick={() => setView('menu')} className="text-[9px] font-mono px-2 py-0.5 rounded" style={{ color: meta.color, backgroundColor: meta.color + '15' }}>
            ← MENÜ
          </button>
        )}
      </div>

      <div className="p-2 min-h-[280px]">
        <AnimatePresence mode="wait">
          {view === 'menu' && (
            <motion.div key="menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-1.5">
              <div className="text-[9px] font-mono px-1 pb-1 border-b" style={{ color: meta.color + '80', borderColor: meta.color + '20' }}>▸ SERVİS MENÜSÜ</div>
              {[
                { id: 'faults' as ScreenView, icon: '⚠️', label: 'ARIZA GEÇMİŞİ', sub: `${meta.faults.length} kayıt` },
                { id: 'monitor' as ScreenView, icon: '📊', label: 'CANLI İZLEME', sub: 'Gerçek zamanlı' },
                { id: 'params' as ScreenView, icon: '⚙️', label: 'PARAMETRELER', sub: 'Sistem ayarları' },
                { id: 'iot' as ScreenView, icon: '🌐', label: 'IoT / UZAKTAN İZLEME', sub: 'Cloud bağlantı' },
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => setView(item.id)}
                  className="w-full text-left px-2 py-2 rounded text-[10px] font-mono flex items-center gap-2 transition-colors hover:brightness-110"
                  style={{ color: meta.color + 'cc', backgroundColor: meta.color + '08' }}
                >
                  <span>{item.icon}</span>
                  <span className="flex-1">{item.label}</span>
                  <span className="text-[8px]" style={{ color: meta.color + '60' }}>{item.sub}</span>
                  <ChevronRight className="w-3 h-3" style={{ color: meta.color + '40' }} />
                </button>
              ))}
            </motion.div>
          )}

          {view === 'faults' && (
            <motion.div key="faults" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="flex items-center gap-1 mb-2">
                {(['all', 'critical', 'warning', 'info'] as const).map(f => (
                  <button
                    key={f}
                    onClick={() => setFaultFilter(f)}
                    className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold transition-colors ${faultFilter === f ? 'text-white' : ''}`}
                    style={{
                      backgroundColor: faultFilter === f ? (f === 'critical' ? '#ef4444' : f === 'warning' ? '#eab308' : f === 'info' ? '#3b82f6' : meta.color) + '40' : 'transparent',
                      color: faultFilter === f ? '#fff' : meta.color + '60',
                    }}
                  >
                    {f === 'all' ? 'TÜMÜ' : f === 'critical' ? 'KRİTİK' : f === 'warning' ? 'UYARI' : 'BİLGİ'}
                  </button>
                ))}
              </div>
              <div className="space-y-1 max-h-[220px] overflow-y-auto pr-1">
                {filteredFaults.map(f => (
                  <div key={f.code} className="flex items-start gap-2 px-2 py-1.5 rounded text-[9px] font-mono" style={{ backgroundColor: meta.color + '08' }}>
                    <span className={`w-1.5 h-1.5 rounded-full mt-1 flex-shrink-0 ${f.severity === 'critical' ? 'bg-red-500' : f.severity === 'warning' ? 'bg-yellow-500' : 'bg-blue-400'}`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold" style={{ color: meta.color }}>{f.code}</span>
                        <span style={{ color: meta.color + 'aa' }}>{f.name}</span>
                      </div>
                      <div className="text-[8px] mt-0.5" style={{ color: meta.color + '70' }}>{f.description}</div>
                      <div className="text-[8px] mt-0.5" style={{ color: '#4aff9e80' }}>↳ {f.solution}</div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {view === 'monitor' && (
            <motion.div key="monitor" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="text-[9px] font-mono px-1 pb-1 mb-2 border-b flex items-center gap-2" style={{ color: meta.color + '80', borderColor: meta.color + '20' }}>
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                CANLI — 200ms güncelleme
              </div>
              <div className="space-y-2">
                {globalMonitorChannels.map(ch => {
                  const val = monitorValues[ch.id] || 0;
                  const pct = Math.min(100, (val / ch.max) * 100);
                  const isWarn = val >= ch.warning;
                  const isCrit = val >= ch.critical;
                  return (
                    <div key={ch.id} className="px-2 py-1.5 rounded" style={{ backgroundColor: meta.color + '08' }}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[9px] font-mono" style={{ color: meta.color + 'aa' }}>{ch.name}</span>
                        <span className={`text-[11px] font-mono font-bold ${isCrit ? 'text-red-400' : isWarn ? 'text-yellow-400' : ''}`} style={!isWarn && !isCrit ? { color: ch.color } : {}}>
                          {val.toFixed(1)} {ch.unit}
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full" style={{ backgroundColor: meta.color + '15' }}>
                        <div
                          className="h-full rounded-full transition-all duration-200"
                          style={{ width: `${pct}%`, backgroundColor: isCrit ? '#ef4444' : isWarn ? '#eab308' : ch.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {view === 'params' && (
            <motion.div key="params" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="text-[9px] font-mono px-1 pb-1 mb-2 border-b" style={{ color: meta.color + '80', borderColor: meta.color + '20' }}>▸ SİSTEM PARAMETRELERİ</div>
              <div className="space-y-1 max-h-[220px] overflow-y-auto">
                {[
                  { code: 'P001', name: 'Nominal Hız', value: '1.75', unit: 'm/s' },
                  { code: 'P002', name: 'İvmelenme', value: '0.8', unit: 'm/s²' },
                  { code: 'P003', name: 'Yavaşlama', value: '0.9', unit: 'm/s²' },
                  { code: 'P004', name: 'Jerk', value: '1.2', unit: 'm/s³' },
                  { code: 'P005', name: 'Revizyon Hızı', value: '0.3', unit: 'm/s' },
                  { code: 'P006', name: 'Seviyeleme Hızı', value: '0.05', unit: 'm/s' },
                  { code: 'P010', name: 'Motor Nominal Akım', value: '12.5', unit: 'A' },
                  { code: 'P011', name: 'Motor Nominal Devir', value: '1500', unit: 'rpm' },
                  { code: 'P012', name: 'Motor Kutup Sayısı', value: '8', unit: '' },
                  { code: 'P020', name: 'Enkoder PPR', value: '2048', unit: 'pulse' },
                  { code: 'P030', name: 'Fren Açma Gecikmesi', value: '150', unit: 'ms' },
                  { code: 'P031', name: 'Fren Kapama Gecikmesi', value: '80', unit: 'ms' },
                  { code: 'P040', name: 'Kapı Açma Süresi', value: '3.5', unit: 's' },
                  { code: 'P041', name: 'Kapı Bekleme Süresi', value: '5.0', unit: 's' },
                  { code: 'P050', name: 'Kat Sayısı', value: '10', unit: '' },
                  { code: 'P051', name: 'Kat Yüksekliği', value: '3000', unit: 'mm' },
                ].map(p => (
                  <div key={p.code} className="flex items-center gap-2 px-2 py-1 rounded text-[9px] font-mono" style={{ backgroundColor: meta.color + '06' }}>
                    <span className="w-10 flex-shrink-0 font-bold" style={{ color: meta.color }}>{p.code}</span>
                    <span className="flex-1" style={{ color: meta.color + 'aa' }}>{p.name}</span>
                    <span className="font-bold text-white/80">{p.value}</span>
                    <span className="w-8 text-right" style={{ color: meta.color + '50' }}>{p.unit}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {view === 'iot' && (
            <motion.div key="iot" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="text-[9px] font-mono px-1 pb-1 mb-3 border-b flex items-center gap-2" style={{ color: meta.color + '80', borderColor: meta.color + '20' }}>
                <Wifi className="w-3 h-3" />
                IoT / UZAKTAN İZLEME
              </div>
              <div className="space-y-2">
                {brandId === 'otis-gecb' && (
                  <>
                    <IoTCard title="OTIS ONE" status="online" desc="Predictive maintenance & real-time monitoring" color={meta.color} />
                    <IoTCard title="eView" status="online" desc="Remote elevator status & stuck passenger detection" color={meta.color} />
                    <IoTCard title="COMPASS" status="active" desc="Destination dispatch AI optimization" color={meta.color} />
                  </>
                )}
                {brandId === 'kone-lcecpu' && (
                  <>
                    <IoTCard title="KONE 24/7" status="online" desc="Connected Services — predictive maintenance" color={meta.color} />
                    <IoTCard title="KONE Flow" status="active" desc="AI-based people flow optimization" color={meta.color} />
                    <IoTCard title="KONE API" status="online" desc="Cloud integration & building management" color={meta.color} />
                  </>
                )}
                {brandId === 'schindler-miconic' && (
                  <>
                    <IoTCard title="SchindlerAhead" status="online" desc="Digital platform — IoT & analytics" color={meta.color} />
                    <IoTCard title="PORT" status="active" desc="AI traffic management & dispatching" color={meta.color} />
                    <IoTCard title="CleanMobility" status="info" desc="Carbon footprint & energy tracking" color={meta.color} />
                  </>
                )}
                {brandId === 'tk-mc2' && (
                  <>
                    <IoTCard title="MAX" status="online" desc="Predictive maintenance — AI powered" color={meta.color} />
                    <IoTCard title="MULTI" status="info" desc="Rope-less elevator technology (future)" color={meta.color} />
                    <IoTCard title="HoloLens AR" status="offline" desc="Augmented reality maintenance support" color={meta.color} />
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

const IoTCard = ({ title, status, desc, color }: { title: string; status: string; desc: string; color: string }) => (
  <div className="px-3 py-2 rounded" style={{ backgroundColor: color + '0a', border: `1px solid ${color}20` }}>
    <div className="flex items-center justify-between mb-0.5">
      <span className="text-[10px] font-mono font-bold" style={{ color }}>{title}</span>
      <span className={`px-1.5 py-0.5 rounded text-[7px] font-mono font-bold ${
        status === 'online' ? 'bg-green-500/20 text-green-400' : 
        status === 'active' ? 'bg-blue-500/20 text-blue-400' : 
        status === 'offline' ? 'bg-red-500/20 text-red-400' : 'bg-gray-500/20 text-gray-400'
      }`}>{status.toUpperCase()}</span>
    </div>
    <p className="text-[8px] font-mono" style={{ color: color + '70' }}>{desc}</p>
  </div>
);

// ═══════════════════════════════════════
// RELAY CONTROL SCREEN
// ═══════════════════════════════════════
const RelayControlScreen = () => {
  const [relayStates, setRelayStates] = useState<Record<string, boolean>>({
    KY: false, KA: false, KH: true, KF: true, KP: false, KKP: true, KSK: true, KD: false, KAR: false,
  });

  const relayInfo: Record<string, { name: string; desc: string }> = {
    KY: { name: 'Yukarı Rölesi', desc: 'Yukarı yön kontaktörünü çeker' },
    KA: { name: 'Aşağı Rölesi', desc: 'Aşağı yön kontaktörünü çeker' },
    KH: { name: 'Hareket Rölesi', desc: 'Ana kontaktörü çeker — çalışma izni' },
    KF: { name: 'Fren Rölesi', desc: 'Fren kontaktörünü çeker' },
    KP: { name: 'Park Rölesi', desc: 'Park katına seyir komutu' },
    KKP: { name: 'Kapı Kontrol', desc: 'Kapı açma/kapama kontrolü' },
    KSK: { name: 'Son Kat', desc: 'Son kat algılama rölesi' },
    KD: { name: 'Kapı Açık', desc: 'Kapı açık durum rölesi' },
    KAR: { name: 'Arıza Rölesi', desc: 'Genel arıza gösterge rölesi' },
  };

  return (
    <div className="rounded-lg overflow-hidden border border-border bg-[#1a1510]">
      <div className="px-3 py-2 flex items-center justify-between bg-[#2a1f10] border-b border-[#3a2f20]">
        <div className="flex items-center gap-2">
          <span className="text-[11px]">⚡</span>
          <span className="text-[10px] font-mono font-bold text-amber-500/90">RÖLE KUMANDA — KLASİK PANO</span>
        </div>
      </div>
      <div className="p-2">
        <div className="text-[8px] font-mono text-amber-600/60 mb-2 px-1">
          Elektromekanik mantık — PLC/kart yok — röle kontakları ile kumanda
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {Object.entries(relayStates).map(([id, state]) => {
            const info = relayInfo[id];
            return (
              <button
                key={id}
                onClick={() => setRelayStates(prev => ({ ...prev, [id]: !prev[id] }))}
                className="text-left p-2 rounded transition-all"
                style={{
                  backgroundColor: state ? '#2a3a1a' : '#1a1510',
                  border: `1px solid ${state ? '#4aff4a30' : '#3a2f2020'}`,
                }}
              >
                <div className="flex items-center gap-1.5 mb-0.5">
                  <div className={`w-2 h-2 rounded-full ${state ? 'bg-green-500 shadow-[0_0_4px_#22c55e]' : 'bg-gray-700'}`} />
                  <span className="text-[10px] font-mono font-bold" style={{ color: state ? '#4aff4a' : '#666' }}>{id}</span>
                </div>
                <div className="text-[8px] font-mono" style={{ color: state ? '#4aff4a80' : '#66666080' }}>{info?.name}</div>
              </button>
            );
          })}
        </div>
        <div className="mt-3 p-2 rounded bg-amber-900/10 border border-amber-900/20">
          <div className="text-[9px] font-mono text-amber-500/70 mb-1">📋 Röle Kumanda Mantığı</div>
          <div className="text-[8px] font-mono text-amber-500/50 space-y-0.5">
            <div>• KH çekili + KSK kapalı → Hareket izni</div>
            <div>• KY veya KA çekili → Yön seçimi</div>
            <div>• KF çekili → Fren açık (motor çalışır)</div>
            <div>• Emniyet zinciri açık → Tüm röleler düşer</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export { BrandParameterScreen, RelayControlScreen };
export type { BrandId };
