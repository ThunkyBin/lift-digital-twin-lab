import { create } from 'zustand';
import { elevatorComponents, safetyChainLinks, faultScenarios, type ElevatorComponent, type SafetyChainLink, type FaultScenario, type ComponentCategory } from '@/data/elevatorComponents';
import { soundEngine } from '@/lib/soundEngine';
import { type ElevatorTypeId } from '@/data/elevatorTypes';

export type ControllerBoardId = 'arl-200s' | 'arl-300' | 'arcode' | 'step-220' | 'dmg-frig' | 'generic-plc' | 'otis-gecb' | 'kone-lcecpu' | 'schindler-miconic' | 'tk-mc2' | 'relay-classic';

export interface ControllerBoardSpec {
  id: ControllerBoardId;
  name: string;
  brand: string;
  description: string;
  lcdLines: number;
  hasSevenSegment: boolean;
  leds: string[];
  topTerminals: string[];
  bottomTerminals: string[];
  flatCables: string[];
  potCount: number;
  sideRelays: string[];
  // Technical specs for detail panel
  techSpecs?: {
    firmware: string;
    digitalInputs: number;
    digitalOutputs: number;
    analogInputs: number;
    analogOutputs: number;
    maxFloors: number;
    communication: string[];
    memory: string;
    powerSupply: string;
    dimensions: string;
    certifications: string[];
    specialFeatures: string[];
  };
  // Drive specs (for integrated drive boards like ARCODE)
  driveSpecs?: {
    integratedDrive: boolean;
    motorControlMode: string[];
    encoderTypes: string[];
    maxFrequency: string;
    maxPower: string;
    inputVoltage: string;
    outputVoltage: string;
    switchingFrequency: string;
    brakeControl: string;
    communication: string[];
    safetyFeatures: string[];
    protections: string[];
  };
}

export const controllerBoards: ControllerBoardSpec[] = [
  {
    id: 'arl-200s', name: 'ARL-200S', brand: 'ARKEL',
    description: 'ARKEL ARL-200S — Klasik dişlili/dişlisiz kumanda kartı. 2 satır LCD, 7-segment gösterge.',
    lcdLines: 2, hasSevenSegment: true,
    leds: ['RU1', 'RU2', 'RH', 'RF', 'RP', 'RKL', 'RLIR'],
    topTerminals: ['10A', '120', '130', '140', '10B'],
    bottomTerminals: ['VAT', '818', '817', 'I42', 'DEP', 'YAN', 'S00', 'S01', '804'],
    flatCables: ['XK1', 'XK3'],
    potCount: 4, sideRelays: ['RSD', 'R12', 'R32', 'R31', '100'],
    techSpecs: {
      firmware: 'v2.85',
      digitalInputs: 24, digitalOutputs: 16, analogInputs: 2, analogOutputs: 2,
      maxFloors: 24,
      communication: ['ARKEL Flat Kablo', 'RS-485 (opsiyonel)'],
      memory: '256 KB Flash + 32 KB SRAM',
      powerSupply: '24V DC (kart üstü regülatör)',
      dimensions: '220 × 160 × 45 mm',
      certifications: ['CE', 'EN 81-20/50', 'EMC 2014/30/EU'],
      specialFeatures: ['2×16 LCD ekran', '7-segment kat göstergesi', '4 potansiyometre (hız/ivme ayarı)', 'KBK/XK genişletme desteği', 'Grup kumanda (max 4 asansör)', 'Hata geçmişi (son 50 kayıt)'],
    },
  },
  {
    id: 'arl-300', name: 'ARL-300', brand: 'ARKEL',
    description: 'ARKEL ARL-300 — Gelişmiş kumanda kartı. 4 satır LCD, CAN bus haberleşme, genişletilmiş I/O.',
    lcdLines: 4, hasSevenSegment: true,
    leds: ['RU1', 'RU2', 'RH', 'RF', 'RP', 'RKL', 'RLIR', 'CAN'],
    topTerminals: ['10A', '120', '130', '140', '150', '10B'],
    bottomTerminals: ['VAT', '818', '817', 'I42', 'DEP', 'YAN', 'S00', 'S01', '804', '805'],
    flatCables: ['XK1', 'XK2', 'XK3'],
    potCount: 6, sideRelays: ['RSD', 'R12', 'R32', 'R31', 'R41', '100'],
    techSpecs: {
      firmware: 'v4.12',
      digitalInputs: 32, digitalOutputs: 24, analogInputs: 4, analogOutputs: 4,
      maxFloors: 48,
      communication: ['CAN Bus 2.0B', 'RS-485 Modbus RTU', 'ARKEL Flat Kablo'],
      memory: '1 MB Flash + 128 KB SRAM',
      powerSupply: '24V DC (kart üstü regülatör)',
      dimensions: '240 × 180 × 50 mm',
      certifications: ['CE', 'EN 81-20/50', 'EN 81-70 (erişilebilirlik)', 'SIL 2', 'EMC 2014/30/EU'],
      specialFeatures: ['4×20 LCD ekran', '7-segment kat göstergesi', 'CAN bus grup kumanda (max 8 asansör)', '6 potansiyometre', 'KBK2/KBK3/XK1-XK3 genişletme', 'Hata geçmişi (son 200 kayıt)', 'USB port (log indirme)', 'Otomatik kurtarma (ARD entegre)'],
    },
  },
  {
    id: 'arcode', name: 'ARCODE', brand: 'ARKEL',
    description: 'ARKEL ARCODE — Yüksek performans VVVF sürücü entegreli kumanda kartı. Renkli TFT ekran, USB port.',
    lcdLines: 4, hasSevenSegment: true,
    leds: ['RU1', 'RU2', 'RH', 'RF', 'RP', 'RKL', 'STO1', 'STO2', 'CAN'],
    topTerminals: ['10A', '120', '130', '140', '150', '160', '10B'],
    bottomTerminals: ['VAT', '818', '817', 'I42', 'DEP', 'YAN', 'S00', 'S01', '804', '805', 'USB'],
    flatCables: ['XK1', 'XK2', 'XK3', 'XK4'],
    potCount: 2, sideRelays: ['RSD', 'R12', 'R32', 'R31', 'R41', 'R51', '100'],
    techSpecs: {
      firmware: 'v3.42',
      digitalInputs: 40, digitalOutputs: 28, analogInputs: 4, analogOutputs: 4,
      maxFloors: 64,
      communication: ['CAN Bus 2.0B', 'RS-485 Modbus RTU', 'USB 2.0 (parametre/log)', 'Ethernet (opsiyonel)', 'ARKEL Flat Kablo'],
      memory: '4 MB Flash + 512 KB SRAM + SD Kart Slotu',
      powerSupply: '3×380-480V AC (entegre SMPS)',
      dimensions: '300 × 220 × 85 mm',
      certifications: ['CE', 'EN 81-20/50', 'EN 81-70', 'SIL 3 / PLe (STO)', 'EMC C3 kategori'],
      specialFeatures: ['Entegre VVVF sürücü (22 kW\'a kadar)', 'Renkli TFT dokunmatik ekran', 'PMSM + Asenkron motor desteği', 'STO (Safe Torque Off) — SIL 3', 'S-curve hız profili', 'Otomatik motor tuning', 'Osiloskop fonksiyonu (dahili)', 'SD kart ile log kayıt', 'Grup kumanda (max 8 asansör)', 'Web tabanlı uzaktan izleme (opsiyonel)'],
    },
    driveSpecs: {
      integratedDrive: true,
      motorControlMode: ['V/f Kontrol', 'Sensörsüz Vektör (SVC)', 'Kapalı Çevrim Vektör (FOC)', 'PMSM Sensorless'],
      encoderTypes: ['Incremental (ABZ)', 'SinCos 1Vpp', 'Endat 2.1', 'SSI Absolute', 'Resolver'],
      maxFrequency: '320 Hz',
      maxPower: '22 kW (3×400V)',
      inputVoltage: '3×380-480V AC ±10%',
      outputVoltage: '3×0-480V AC (PWM)',
      switchingFrequency: '4-16 kHz (ayarlanabilir)',
      brakeControl: 'DC enjeksiyon frenleme + Harici fren direnci (dahili chopper)',
      communication: ['CAN Bus', 'RS-485 Modbus RTU', 'USB (parametre yükleme)', 'ARKEL Flat Kablo Protokolü'],
      safetyFeatures: ['STO (Safe Torque Off) — SIL 3 / PLe', 'Entegre EMC filtre (C3 kategori)', 'Aşırı gerilim koruması', 'Kısa devre koruması'],
      protections: [
        'Motor aşırı akım (OC) — anlık kesme',
        'Motor aşırı yük (OL) — I²t hesaplama',
        'DC bus aşırı gerilim (OV)',
        'DC bus düşük gerilim (UV)',
        'Isı koruma (OH) — heatsink NTC',
        'Toprak kaçağı (GF)',
        'Motor fazı açık (OPH)',
        'Encoder kaybı (ENC)',
        'STO aktif — güvenli duruş',
      ],
    },
  },
  {
    id: 'step-220', name: 'SM-220', brand: 'STEP',
    description: 'STEP SM-220 — Ekonomik kumanda kartı. Basit LCD, standart I/O.',
    lcdLines: 2, hasSevenSegment: true,
    leds: ['UP', 'DN', 'RUN', 'BRK', 'SFT', 'ERR'],
    topTerminals: ['L1', 'L2', 'N', '24V', '0V'],
    bottomTerminals: ['D01', 'D02', 'D03', 'D04', 'D05', 'D06', 'D07', 'D08'],
    flatCables: ['CN1', 'CN2'],
    potCount: 3, sideRelays: ['K1', 'K2', 'K3', '24V'],
    techSpecs: {
      firmware: 'v1.60',
      digitalInputs: 16, digitalOutputs: 12, analogInputs: 1, analogOutputs: 1,
      maxFloors: 16,
      communication: ['RS-485 (COP/LOP)', 'Paralel kablo'],
      memory: '128 KB Flash + 16 KB SRAM',
      powerSupply: '24V DC',
      dimensions: '180 × 140 × 40 mm',
      certifications: ['CE', 'EN 81-20/50'],
      specialFeatures: ['2×16 LCD ekran', '7-segment gösterge', 'Ekonomik fiyat', 'Basit kurulum', 'Hata geçmişi (son 20 kayıt)', 'Grup kumanda (max 2 asansör)'],
    },
  },
  {
    id: 'dmg-frig', name: 'DMG-200', brand: 'DMG',
    description: 'DMG DMG-200 — İtalyan yapımı kumanda kartı. Kompakt tasarım.',
    lcdLines: 2, hasSevenSegment: true,
    leds: ['U', 'D', 'R', 'B', 'S', 'F'],
    topTerminals: ['P1', 'P2', 'P3', 'N', '0V'],
    bottomTerminals: ['I1', 'I2', 'I3', 'I4', 'I5', 'O1', 'O2', 'O3'],
    flatCables: ['J1', 'J2'],
    potCount: 3, sideRelays: ['RL1', 'RL2', 'RL3', 'RL4'],
    techSpecs: {
      firmware: 'v5.08',
      digitalInputs: 20, digitalOutputs: 14, analogInputs: 2, analogOutputs: 1,
      maxFloors: 32,
      communication: ['CAN Bus', 'RS-232 (servis)', 'Paralel kablo'],
      memory: '512 KB Flash + 64 KB SRAM',
      powerSupply: '24V DC',
      dimensions: '200 × 150 × 42 mm',
      certifications: ['CE', 'EN 81-20/50', 'IMQ (İtalya)'],
      specialFeatures: ['2×20 LCD ekran', 'Kompakt İtalyan tasarımı', 'CAN bus iletişim', 'Otomatik öğrenme seferi', 'Hata geçmişi (son 100 kayıt)', 'Grup kumanda (max 4 asansör)'],
    },
  },
  {
    id: 'generic-plc', name: 'PLC (Genel)', brand: 'Mitsubishi/Omron',
    description: 'Genel PLC tabanlı kumanda — Mitsubishi FX5U veya Omron CP1L. Programlanabilir mantık.',
    lcdLines: 0, hasSevenSegment: false,
    leds: ['X0', 'X1', 'X2', 'X3', 'Y0', 'Y1', 'Y2', 'Y3'],
    topTerminals: ['L', 'N', '24V', '0V', 'COM'],
    bottomTerminals: ['X0', 'X1', 'X2', 'X3', 'X4', 'X5', 'X6', 'X7', 'Y0', 'Y1', 'Y2', 'Y3'],
    flatCables: [],
    potCount: 0, sideRelays: [],
    techSpecs: {
      firmware: 'Kullanıcı programı',
      digitalInputs: 32, digitalOutputs: 32, analogInputs: 4, analogOutputs: 2,
      maxFloors: 64,
      communication: ['Ethernet/IP', 'RS-485 Modbus', 'CC-Link (Mitsubishi)', 'DeviceNet'],
      memory: '128 K adım (program) + 32 K veri',
      powerSupply: '24V DC / 100-240V AC',
      dimensions: '190 × 90 × 87 mm (FX5U-64M)',
      certifications: ['CE', 'UL', 'cUL', 'EN 81-20/50 (uygulama bağımlı)'],
      specialFeatures: ['Tam programlanabilir (Ladder/FBD/ST)', 'Yüksek hızlı sayıcı (200 kHz)', 'Konum kontrol (servo)', 'HMI dokunmatik ekran (harici)', 'Ethernet web sunucu', 'Sınırsız özelleştirme', 'SD kart veri kaydı'],
    },
  },
  // ═══════════════════════════════════════
  // GLOBAL BRANDS
  // ═══════════════════════════════════════
  {
    id: 'otis-gecb', name: 'GECB', brand: 'Otis',
    description: 'Otis Gen2 — GECB (Gen2 Elevator Control Board). ReGen sürücü, ACA4 enkoder, COMPASS destination dispatch.',
    lcdLines: 0, hasSevenSegment: false,
    leds: ['PWR', 'RUN', 'FLT', 'COM', 'DRV', 'BRK', 'STO', 'NET'],
    topTerminals: ['L1', 'L2', 'L3', 'PE', '24V', '0V', 'CAN-H', 'CAN-L'],
    bottomTerminals: ['U', 'V', 'W', 'B+', 'B-', 'ENC-A', 'ENC-B', 'ENC-Z', 'TH1', 'TH2'],
    flatCables: ['LCBII', 'DCSS', 'HCBN'],
    potCount: 0, sideRelays: ['RSL', 'RBK', 'RST', 'RDR'],
    techSpecs: {
      firmware: 'GECB v8.5.2',
      digitalInputs: 64, digitalOutputs: 48, analogInputs: 8, analogOutputs: 4,
      maxFloors: 80,
      communication: ['CAN Bus 2.0B', 'RS-485 (REM/LCB-II)', 'Ethernet TCP/IP', 'Otis NET (Fiber Optik)', 'WiFi (eView opsiyonel)'],
      memory: '16 MB Flash + 4 MB SDRAM',
      powerSupply: '3×380-480V AC (SMPS)',
      dimensions: '420 × 320 × 120 mm',
      certifications: ['CE', 'EN 81-20/50', 'SIL 3', 'ASME A17.1', 'GB 7588 (Çin)', 'UL'],
      specialFeatures: ['ReGen regenerative drive (enerji geri kazanım)', 'ACA4 absolute encoder', 'COMPASS destination dispatch', 'eView remote monitoring (IoT)', 'OTIS ONE bağlantılı servis', 'Otomatik kurtarma (ARD Pro)', 'Çift CPU güvenlik mimarisi', 'S-curve jerk kontrol', 'Entegre osiloskop'],
    },
    driveSpecs: {
      integratedDrive: true,
      motorControlMode: ['FOC (Field Oriented Control)', 'DTC (Direct Torque Control)', 'PMSM Sensorless', 'V/f (legacy)'],
      encoderTypes: ['ACA4 Absolute (Otis)', 'SinCos 1Vpp', 'EnDat 2.2', 'Hiperface DSL'],
      maxFrequency: '400 Hz',
      maxPower: '55 kW (3×400V)',
      inputVoltage: '3×380-480V AC ±15%',
      outputVoltage: '3×0-480V AC (PWM)',
      switchingFrequency: '2-16 kHz',
      brakeControl: 'Regenerative + DC enjeksiyon + Fren direnci',
      communication: ['CAN Bus', 'Ethernet', 'Otis NET'],
      safetyFeatures: ['SIL 3 güvenlik CPU', 'STO (Safe Torque Off)', 'SS1 (Safe Stop 1)', 'SLS (Safely Limited Speed)', 'UCM (Unintended Car Movement)'],
      protections: ['Motor OC (anlık)', 'Motor OL (I²t)', 'DC Bus OV/UV', 'Heatsink OH', 'Ground Fault', 'Open Phase', 'Encoder Loss', 'Stall Detection'],
    },
  },
  {
    id: 'kone-lcecpu', name: 'LCECPU40', brand: 'KONE',
    description: 'KONE EcoSpace — LCECPU40 anakart. V3F sürücü, KDL-16 kapı kontrol, KONE Flow destination dispatch.',
    lcdLines: 0, hasSevenSegment: false,
    leds: ['POWER', 'RUN', 'ERROR', 'CAN1', 'CAN2', 'SAFE', 'IO', 'NET'],
    topTerminals: ['L1', 'L2', 'L3', 'PE', '24V', '0V', 'CAN1-H', 'CAN1-L', 'CAN2-H', 'CAN2-L'],
    bottomTerminals: ['U', 'V', 'W', 'ENC1', 'ENC2', 'ENC3', 'ENC4', 'BRK1', 'BRK2'],
    flatCables: ['LCEIO', 'LCEDCL', 'KDL-16'],
    potCount: 0, sideRelays: ['MCS', 'BCS', 'DCS'],
    techSpecs: {
      firmware: 'LCE v6.20.45',
      digitalInputs: 56, digitalOutputs: 40, analogInputs: 8, analogOutputs: 4,
      maxFloors: 64,
      communication: ['Dual CAN Bus', 'EtherCAT', 'KONE API (Cloud)', 'RS-485 Modbus', 'KNX (bina otomasyonu)'],
      memory: '32 MB Flash + 8 MB SDRAM',
      powerSupply: '3×380-480V AC',
      dimensions: '380 × 280 × 100 mm',
      certifications: ['CE', 'EN 81-20/50', 'SIL 3 / PLe', 'ISO 25745 (enerji)', 'A+ enerji sınıfı'],
      specialFeatures: ['V3F regenerative drive', 'EcoDisc PMSM motor entegrasyonu', 'KONE Flow (AI destination dispatch)', 'KONE 24/7 Connected Services (IoT)', 'KDL-16 VVVF door operator', 'Çift CAN bus (yedekli)', 'Otomatik kurtarma (UPS)', 'Machine-room-less optimizasyon', 'Carbon footprint tracking'],
    },
    driveSpecs: {
      integratedDrive: true,
      motorControlMode: ['FOC (PMSM)', 'DTC (Asenkron)', 'Sensorless Vector'],
      encoderTypes: ['EnDat 2.2 (KONE Spec)', 'SinCos', 'Absolute Multi-turn', 'Resolver'],
      maxFrequency: '350 Hz',
      maxPower: '45 kW',
      inputVoltage: '3×380-480V AC ±10%',
      outputVoltage: '3×0-480V AC',
      switchingFrequency: '4-12 kHz',
      brakeControl: 'Regenerative + Dinamik frenleme',
      communication: ['Dual CAN', 'EtherCAT', 'KONE API'],
      safetyFeatures: ['SIL 3 safety controller', 'STO', 'SS1', 'SLS', 'SBC (Safe Brake Control)', 'UCM protection'],
      protections: ['Over Current', 'Over Load', 'Over/Under Voltage', 'Over Temperature', 'Ground Fault', 'Phase Loss', 'Encoder Fault', 'Motor Stall'],
    },
  },
  {
    id: 'schindler-miconic', name: 'Miconic SX', brand: 'Schindler',
    description: 'Schindler 5500 — Miconic SX kumanda. QKS sürücü, PORT teknolojisi (AI tabanlı trafik yönetimi).',
    lcdLines: 0, hasSevenSegment: false,
    leds: ['MAIN', 'DRIVE', 'SAFETY', 'COM', 'FAULT', 'IO1', 'IO2'],
    topTerminals: ['R', 'S', 'T', 'PE', '24V', '0V', 'FB-H', 'FB-L'],
    bottomTerminals: ['U', 'V', 'W', 'PG-A', 'PG-B', 'PG-Z', 'BRK+', 'BRK-'],
    flatCables: ['QKS-Link', 'LOP-Bus', 'COP-Bus'],
    potCount: 0, sideRelays: ['K1', 'K2', 'K3', 'K4'],
    techSpecs: {
      firmware: 'Miconic SX v12.3',
      digitalInputs: 48, digitalOutputs: 36, analogInputs: 6, analogOutputs: 4,
      maxFloors: 72,
      communication: ['Fieldbus (QKS-Link)', 'LON (LonWorks)', 'Ethernet/IP', 'BACnet (bina otomasyon)', 'RS-485'],
      memory: '8 MB Flash + 2 MB SRAM',
      powerSupply: '3×380-415V AC',
      dimensions: '360 × 300 × 110 mm',
      certifications: ['CE', 'EN 81-20/50', 'SIL 3', 'ISO 22559', 'Minergie (enerji)'],
      specialFeatures: ['PORT teknolojisi (AI trafik yönetimi)', 'QKS Sürücü (regenerative)', 'SchindlerAhead IoT platform', 'Robotic elevator integration', 'Modular safety concept', 'Otomatik kurtarma', 'Integrated power analyzer', 'CleanMobility sustainability'],
    },
    driveSpecs: {
      integratedDrive: true,
      motorControlMode: ['FOC', 'V/f', 'PMSM Sensorless'],
      encoderTypes: ['SinCos 1Vpp', 'EnDat 2.1', 'Incremental (ABZ)', 'Resolver'],
      maxFrequency: '320 Hz',
      maxPower: '37 kW',
      inputVoltage: '3×380-415V AC ±10%',
      outputVoltage: '3×0-415V AC',
      switchingFrequency: '4-16 kHz',
      brakeControl: 'Regenerative + DC frenleme',
      communication: ['QKS-Link', 'LON', 'Ethernet'],
      safetyFeatures: ['SIL 3 (TÜV)', 'STO', 'SS1', 'SLS', 'SDI (Safe Direction)'],
      protections: ['OC', 'OL', 'OV/UV', 'OH', 'GF', 'PHL', 'ENC', 'Stall'],
    },
  },
  {
    id: 'tk-mc2', name: 'MC2', brand: 'ThyssenKrupp',
    description: 'TK Endura — MC2/MC3 kumanda kartı. CPIK sürücü, TAC-50 seyir kontrol, MULTI destekli.',
    lcdLines: 2, hasSevenSegment: true,
    leds: ['RDY', 'RUN', 'ERR', 'CAN', 'STO', 'BRK', 'NET'],
    topTerminals: ['L1', 'L2', 'L3', 'N', 'PE', '24V', '0V'],
    bottomTerminals: ['U', 'V', 'W', 'ENC-A', 'ENC-B', 'ENC-Z', 'BR1', 'BR2', 'CAN-H', 'CAN-L'],
    flatCables: ['TAC-Link', 'CPI-Bus'],
    potCount: 0, sideRelays: ['KM1', 'KM2', 'KBR', 'KSF'],
    techSpecs: {
      firmware: 'MC2 v7.4.1',
      digitalInputs: 40, digitalOutputs: 32, analogInputs: 6, analogOutputs: 4,
      maxFloors: 52,
      communication: ['CAN Bus 2.0B', 'Ethernet', 'RS-485 Modbus', 'BACnet'],
      memory: '4 MB Flash + 1 MB SRAM',
      powerSupply: '3×380-480V AC',
      dimensions: '340 × 260 × 95 mm',
      certifications: ['CE', 'EN 81-20/50', 'SIL 3', 'TÜV Rheinland', 'UL'],
      specialFeatures: ['CPIK regenerative sürücü', 'TAC-50 seyir kontrol', 'MAX IoT uzaktan izleme', 'MULTI (halatsız) desteği', 'Otomatik kurtarma', 'Enerji geri kazanım', '2×16 LCD servis ekranı', 'Modular I/O genişletme'],
    },
    driveSpecs: {
      integratedDrive: true,
      motorControlMode: ['FOC', 'DTC', 'Sensorless Vector', 'PMSM'],
      encoderTypes: ['EnDat 2.2', 'SinCos', 'Hiperface', 'Incremental'],
      maxFrequency: '300 Hz',
      maxPower: '30 kW',
      inputVoltage: '3×380-480V AC ±10%',
      outputVoltage: '3×0-480V AC',
      switchingFrequency: '4-12 kHz',
      brakeControl: 'Regenerative + DC enjeksiyon',
      communication: ['CAN Bus', 'Ethernet', 'RS-485'],
      safetyFeatures: ['SIL 3 (TÜV)', 'STO', 'SS1', 'SLS', 'SBC'],
      protections: ['OC', 'OL', 'OV/UV', 'OH', 'GF', 'PHL', 'ENC', 'Motor Stall'],
    },
  },
  // ═══════════════════════════════════════
  // RELAY (ESKİ TİP)
  // ═══════════════════════════════════════
  {
    id: 'relay-classic', name: 'Röle Kumanda', brand: 'Klasik',
    description: 'Eski tip röle tabanlı kumanda — PLC/kart yok, tamamen röle + kontaktör mantığı. 1980-2000 arası yaygın.',
    lcdLines: 0, hasSevenSegment: false,
    leds: [],
    topTerminals: ['L1', 'L2', 'L3', 'N', 'PE'],
    bottomTerminals: ['U', 'V', 'W', 'BR+', 'BR-'],
    flatCables: [],
    potCount: 0, sideRelays: ['KY', 'KA', 'KH', 'KF', 'KP', 'KKP', 'KSK', 'KD', 'KAR'],
    techSpecs: {
      firmware: 'Yok (Hardwired)',
      digitalInputs: 0, digitalOutputs: 0, analogInputs: 0, analogOutputs: 0,
      maxFloors: 10,
      communication: ['Yok — tüm mantık röle kontakları ile'],
      memory: 'Yok',
      powerSupply: '380V AC / 220V AC / 110V AC',
      dimensions: 'Pano boyutuna bağlı',
      certifications: ['Eski standartlar (TS EN 81-1)'],
      specialFeatures: ['Tamamen elektromekanik mantık', 'PLC/kart gerektirmez', 'Basit bakım (röle değişimi)', 'Yavaş hız kontrolü (2-speed motor)', 'Kat seçici (mekanik)', 'Zaman röleleri ile kapı kontrol', 'El ile kurtarma (manuel)', 'Yedek parça bulunabilirliği zor'],
    },
  },
];

export interface IOSignal {
  id: string;
  name: string;
  type: 'input' | 'output';
  category: 'digital' | 'analog';
  value: boolean | number;
  unit?: string;
  componentId?: string;
}

export interface MultimeterState {
  isActive: boolean;
  mode: 'ac-voltage' | 'dc-voltage' | 'resistance' | 'continuity';
  probeA: string | null; // terminal id
  probeB: string | null;
  reading: number | null;
  unit: string;
}

interface ElevatorState {
  // Elevator type
  elevatorType: ElevatorTypeId;
  controllerBoard: ControllerBoardId;

  // Selection
  selectedComponentId: string | null;
  hoveredComponentId: string | null;
  
  // Filters
  visibleCategories: ComponentCategory[];
  searchQuery: string;
  
  // View mode
  viewMode: 'physical' | 'schematic' | 'logical';
  
  // Safety chain
  safetyChain: SafetyChainLink[];
  
  // Active fault scenario
  activeFaultId: string | null;
  
  // Elevator state
  elevatorStatus: {
    floor: number;
    direction: 'up' | 'down' | 'idle';
    speed: number;
    doorState: 'open' | 'closed' | 'opening' | 'closing';
    safetyChainOk: boolean;
    errorCodes: string[];
  };
  
  // Info panel
  infoPanelOpen: boolean;

  // Inspection mode (car-top revision)
  inspectionMode: boolean;

  // Rated speed setting
  ratedSpeed: number;

  // Animation state
  animationState: {
    cabinY: number;
    targetFloor: number;
    doorOpenPercent: number; // 0=closed, 100=open
    sheaveRotation: number;
    brakeOpen: boolean;
    contactorPulled: boolean;
    isMoving: boolean;
  };

  // I/O Signals
  ioSignals: IOSignal[];

  // Multimeter
  multimeter: MultimeterState;
  
  // Actions
  selectComponent: (id: string | null) => void;
  hoverComponent: (id: string | null) => void;
  toggleCategory: (cat: ComponentCategory) => void;
  setSearchQuery: (q: string) => void;
  setViewMode: (mode: 'physical' | 'schematic' | 'logical') => void;
  activateFault: (id: string | null) => void;
  toggleSafetyChainLink: (linkId: string) => void;
  setInfoPanelOpen: (open: boolean) => void;
  getSelectedComponent: () => ElevatorComponent | undefined;
  getActiveFault: () => FaultScenario | undefined;
  getFilteredComponents: () => ElevatorComponent[];

  // Animation actions
  goToFloor: (floor: number) => void;
  toggleDoor: () => void;
  tickAnimation: () => void;

  // Inspection mode actions
  toggleInspectionMode: () => void;
  inspectionMove: (direction: 'up' | 'down') => void;
  inspectionStop: () => void;
  setDriveFreq: (freq: number) => void;
  setElevatorType: (type: ElevatorTypeId) => void;
  setControllerBoard: (board: ControllerBoardId) => void;
  setRatedSpeed: (speed: number) => void;

  // Multimeter actions
  toggleMultimeter: () => void;
  setMultimeterMode: (mode: MultimeterState['mode']) => void;
  setProbe: (probe: 'A' | 'B', terminalId: string | null) => void;
  measureReading: () => void;
}

const allCategories: ComponentCategory[] = ['mechanical', 'electrical', 'safety', 'door', 'drive', 'control', 'cabin', 'shaft'];

const defaultIOSignals: IOSignal[] = [
  // Digital Inputs
  { id: 'di-door-lock', name: 'Kapı Kilidi Kontağı', type: 'input', category: 'digital', value: true, componentId: 'door-lock' },
  { id: 'di-cabin-door', name: 'Kabin Kapı Kontağı', type: 'input', category: 'digital', value: true, componentId: 'landing-door' },
  { id: 'di-governor', name: 'Regülatör Kontağı', type: 'input', category: 'digital', value: true, componentId: 'speed-governor' },
  { id: 'di-safety-gear', name: 'Paraşüt Kontağı', type: 'input', category: 'digital', value: true, componentId: 'safety-gear' },
  { id: 'di-pit-stop', name: 'Kuyu Dibi Stop', type: 'input', category: 'digital', value: true, componentId: 'buffers' },
  { id: 'di-car-top-stop', name: 'Kabin Üstü Stop', type: 'input', category: 'digital', value: true, componentId: 'cabin' },
  { id: 'di-photocell', name: 'Fotosel', type: 'input', category: 'digital', value: false, componentId: 'photocell' },
  { id: 'di-floor-sensor', name: 'Kat Sensörü', type: 'input', category: 'digital', value: true, componentId: 'floor-sensors' },
  { id: 'di-up-limit', name: 'Üst Son Kat Kesici', type: 'input', category: 'digital', value: true },
  { id: 'di-down-limit', name: 'Alt Son Kat Kesici', type: 'input', category: 'digital', value: true },
  // Digital Outputs
  { id: 'do-main-contactor', name: 'Ana Kontaktör', type: 'output', category: 'digital', value: false, componentId: 'main-contactor' },
  { id: 'do-brake-contactor', name: 'Fren Kontaktörü', type: 'output', category: 'digital', value: false, componentId: 'brake-contactor' },
  { id: 'do-door-open', name: 'Kapı Aç Komutu', type: 'output', category: 'digital', value: false, componentId: 'door-operator' },
  { id: 'do-door-close', name: 'Kapı Kapa Komutu', type: 'output', category: 'digital', value: false, componentId: 'door-operator' },
  { id: 'do-up-direction', name: 'Yukarı Yön', type: 'output', category: 'digital', value: false },
  { id: 'do-down-direction', name: 'Aşağı Yön', type: 'output', category: 'digital', value: false },
  // Analog Inputs
  { id: 'ai-motor-current', name: 'Motor Akımı', type: 'input', category: 'analog', value: 0, unit: 'A', componentId: 'motor' },
  { id: 'ai-motor-temp', name: 'Motor Sıcaklığı', type: 'input', category: 'analog', value: 35, unit: '°C', componentId: 'motor' },
  { id: 'ai-speed', name: 'Hız', type: 'input', category: 'analog', value: 0, unit: 'm/s', componentId: 'encoder' },
  { id: 'ai-load', name: 'Yük', type: 'input', category: 'analog', value: 320, unit: 'kg' },
  // Analog Outputs
  { id: 'ao-drive-freq', name: 'Sürücü Frekansı', type: 'output', category: 'analog', value: 0, unit: 'Hz', componentId: 'vvvf-drive' },
  { id: 'ao-drive-voltage', name: 'Sürücü Gerilimi', type: 'output', category: 'analog', value: 0, unit: 'V', componentId: 'vvvf-drive' },
];

export const useElevatorStore = create<ElevatorState>((set, get) => ({
  elevatorType: 'mrl-gearless',
  controllerBoard: 'arl-200s' as ControllerBoardId,
  selectedComponentId: null,
  hoveredComponentId: null,
  visibleCategories: [...allCategories],
  searchQuery: '',
  viewMode: 'physical',
  safetyChain: [...safetyChainLinks],
  activeFaultId: null,
  elevatorStatus: {
    floor: 0,
    direction: 'idle',
    speed: 0,
    doorState: 'closed',
    safetyChainOk: true,
    errorCodes: [],
  },
  infoPanelOpen: false,
  inspectionMode: false,
  ratedSpeed: 1.6,

  animationState: {
    cabinY: 0,
    targetFloor: 0,
    doorOpenPercent: 0,
    sheaveRotation: 0,
    brakeOpen: false,
    contactorPulled: false,
    isMoving: false,
  },

  ioSignals: [...defaultIOSignals],

  multimeter: {
    isActive: false,
    mode: 'ac-voltage',
    probeA: null,
    probeB: null,
    reading: null,
    unit: 'V AC',
  },

  selectComponent: (id) => set({ selectedComponentId: id, infoPanelOpen: id !== null }),
  hoverComponent: (id) => set({ hoveredComponentId: id }),
  toggleCategory: (cat) => set((state) => ({
    visibleCategories: state.visibleCategories.includes(cat)
      ? state.visibleCategories.filter(c => c !== cat)
      : [...state.visibleCategories, cat],
  })),
  setSearchQuery: (q) => set({ searchQuery: q }),
  setViewMode: (mode) => set({ viewMode: mode }),
  activateFault: (id) => {
    if (id) {
      const fault = faultScenarios.find(f => f.id === id);
      if (fault) {
        soundEngine.alarm(2500);
        const newChain = safetyChainLinks.map(link => ({
          ...link,
          isActive: !fault.affectedComponents.includes(link.componentId),
        }));
        const newSignals = defaultIOSignals.map(sig => {
          if (sig.componentId && fault.affectedComponents.includes(sig.componentId)) {
            if (sig.category === 'digital') return { ...sig, value: !sig.value };
            return sig;
          }
          return { ...sig };
        });
        set({
          activeFaultId: id,
          safetyChain: newChain,
          ioSignals: newSignals,
          elevatorStatus: {
            ...get().elevatorStatus,
            safetyChainOk: newChain.every(l => l.isActive),
            errorCodes: [fault.name],
          },
        });
      }
    } else {
      set({
        activeFaultId: null,
        safetyChain: safetyChainLinks.map(l => ({ ...l, isActive: true })),
        ioSignals: [...defaultIOSignals],
        elevatorStatus: { ...get().elevatorStatus, safetyChainOk: true, errorCodes: [] },
      });
    }
  },
  toggleSafetyChainLink: (linkId) => set((state) => {
    const newChain = state.safetyChain.map(l =>
      l.id === linkId ? { ...l, isActive: !l.isActive } : l
    );
    return {
      safetyChain: newChain,
      elevatorStatus: {
        ...state.elevatorStatus,
        safetyChainOk: newChain.every(l => l.isActive),
      },
    };
  }),
  setInfoPanelOpen: (open) => set({ infoPanelOpen: open }),
  getSelectedComponent: () => elevatorComponents.find(c => c.id === get().selectedComponentId),
  getActiveFault: () => faultScenarios.find(f => f.id === get().activeFaultId),
  getFilteredComponents: () => {
    const { visibleCategories, searchQuery } = get();
    return elevatorComponents.filter(c => {
      if (!visibleCategories.includes(c.category)) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return c.name.toLowerCase().includes(q) || c.nameEn.toLowerCase().includes(q);
      }
      return true;
    });
  },

  // Inspection mode actions
  toggleInspectionMode: () => {
    const state = get();
    const newMode = !state.inspectionMode;
    if (newMode) {
      // Entering inspection: stop movement, open brake
      soundEngine.contactorRelease();
      set({
        inspectionMode: true,
        animationState: { ...state.animationState, isMoving: false, brakeOpen: false, contactorPulled: false },
        elevatorStatus: { ...state.elevatorStatus, direction: 'idle', speed: 0 },
      });
    } else {
      set({ inspectionMode: false });
    }
  },

  inspectionMove: (direction: 'up' | 'down') => {
    const state = get();
    if (!state.inspectionMode) return;
    if (state.animationState.isMoving) return;

    soundEngine.contactorPull();
    setTimeout(() => soundEngine.brakeRelease(), 100);

    const currentFloor = state.elevatorStatus.floor;
    const targetFloor = direction === 'up' ? Math.min(currentFloor + 1, 7) : Math.max(currentFloor - 1, 0);
    if (targetFloor === currentFloor) return;

    set({
      animationState: {
        ...state.animationState,
        targetFloor,
        brakeOpen: true,
        contactorPulled: true,
        isMoving: true,
      },
      elevatorStatus: {
        ...state.elevatorStatus,
        direction,
        doorState: 'closed',
      },
      ioSignals: state.ioSignals.map(sig => {
        if (sig.id === 'do-main-contactor') return { ...sig, value: true };
        if (sig.id === 'do-brake-contactor') return { ...sig, value: true };
        if (sig.id === 'do-up-direction') return { ...sig, value: direction === 'up' };
        if (sig.id === 'do-down-direction') return { ...sig, value: direction === 'down' };
        if (sig.id === 'ai-speed') return { ...sig, value: 0.3 }; // slow inspection speed
        if (sig.id === 'ai-motor-current') return { ...sig, value: 4.2 };
        if (sig.id === 'ao-drive-freq') return { ...sig, value: 10 };
        if (sig.id === 'ao-drive-voltage') return { ...sig, value: 80 };
        return sig;
      }),
    });
  },

  inspectionStop: () => {
    const state = get();
    if (!state.inspectionMode) return;
    soundEngine.stopMotor();
    soundEngine.brakeEngage();
    setTimeout(() => soundEngine.contactorRelease(), 100);

    set({
      animationState: {
        ...state.animationState,
        isMoving: false,
        brakeOpen: false,
        contactorPulled: false,
      },
      elevatorStatus: {
        ...state.elevatorStatus,
        direction: 'idle',
        speed: 0,
      },
      ioSignals: state.ioSignals.map(sig => {
        if (sig.id === 'do-main-contactor') return { ...sig, value: false };
        if (sig.id === 'do-brake-contactor') return { ...sig, value: false };
        if (sig.id === 'do-up-direction') return { ...sig, value: false };
        if (sig.id === 'do-down-direction') return { ...sig, value: false };
        if (sig.id === 'ai-speed') return { ...sig, value: 0 };
        if (sig.id === 'ai-motor-current') return { ...sig, value: 0 };
        if (sig.id === 'ao-drive-freq') return { ...sig, value: 0 };
        if (sig.id === 'ao-drive-voltage') return { ...sig, value: 0 };
        return sig;
      }),
    });
  },

  // Animation actions
  goToFloor: (floor: number) => {
    const state = get();
    if (!state.elevatorStatus.safetyChainOk) return;
    if (state.animationState.isMoving) return;
    
    const direction = floor > state.elevatorStatus.floor ? 'up' : floor < state.elevatorStatus.floor ? 'down' : 'idle';
    if (direction === 'idle') return;

    // Sound effects: contactor pull → brake release → motor start
    soundEngine.contactorPull();
    setTimeout(() => soundEngine.brakeRelease(), 150);
    setTimeout(() => soundEngine.startMotor(), 400);

    set({
      animationState: {
        ...state.animationState,
        targetFloor: floor,
        brakeOpen: true,
        contactorPulled: true,
        isMoving: true,
      },
      elevatorStatus: {
        ...state.elevatorStatus,
        direction,
        doorState: 'closed',
      },
      ioSignals: state.ioSignals.map(sig => {
        if (sig.id === 'do-main-contactor') return { ...sig, value: true };
        if (sig.id === 'do-brake-contactor') return { ...sig, value: true };
        if (sig.id === 'do-up-direction') return { ...sig, value: direction === 'up' };
        if (sig.id === 'do-down-direction') return { ...sig, value: direction === 'down' };
        if (sig.id === 'ai-speed') return { ...sig, value: state.ratedSpeed };
        if (sig.id === 'ai-motor-current') return { ...sig, value: 12.5 };
        if (sig.id === 'ao-drive-freq') return { ...sig, value: 50 };
        if (sig.id === 'ao-drive-voltage') return { ...sig, value: 380 };
        return sig;
      }),
    });
  },

  toggleDoor: () => {
    const state = get();
    if (state.animationState.isMoving) return;
    const currentDoor = state.elevatorStatus.doorState;
    if (currentDoor === 'open' || currentDoor === 'opening') {
      soundEngine.doorClose();
      set({
        elevatorStatus: { ...state.elevatorStatus, doorState: 'closing' },
        ioSignals: state.ioSignals.map(sig => {
          if (sig.id === 'do-door-close') return { ...sig, value: true };
          if (sig.id === 'do-door-open') return { ...sig, value: false };
          return sig;
        }),
      });
    } else {
      soundEngine.doorOpen();
      set({
        elevatorStatus: { ...state.elevatorStatus, doorState: 'opening' },
        ioSignals: state.ioSignals.map(sig => {
          if (sig.id === 'do-door-open') return { ...sig, value: true };
          if (sig.id === 'do-door-close') return { ...sig, value: false };
          return sig;
        }),
      });
    }
  },

  tickAnimation: () => {
    const state = get();
    const anim = state.animationState;
    const status = state.elevatorStatus;
    let newAnim = { ...anim };
    let newStatus = { ...status };
    let newSignals = [...state.ioSignals];

    // Cabin movement
    if (anim.isMoving) {
      const targetY = anim.targetFloor * 3; // 3 units per floor
      const diff = targetY - anim.cabinY;
      const step = 0.05;
      
      if (Math.abs(diff) < step) {
        // Arrival sounds: stop motor → brake engage → contactor release → chime → door open
        soundEngine.stopMotor();
        soundEngine.brakeEngage();
        setTimeout(() => soundEngine.contactorRelease(), 100);
        setTimeout(() => soundEngine.floorArrival(), 300);
        setTimeout(() => soundEngine.doorOpen(), 800);

        newAnim.cabinY = targetY;
        newAnim.isMoving = false;
        newAnim.brakeOpen = false;
        newAnim.contactorPulled = false;
        newStatus.floor = anim.targetFloor;
        newStatus.direction = 'idle';
        newStatus.speed = 0;
        newStatus.doorState = 'opening';
        newSignals = newSignals.map(sig => {
          if (sig.id === 'do-main-contactor') return { ...sig, value: false };
          if (sig.id === 'do-brake-contactor') return { ...sig, value: false };
          if (sig.id === 'do-up-direction') return { ...sig, value: false };
          if (sig.id === 'do-down-direction') return { ...sig, value: false };
          if (sig.id === 'ai-speed') return { ...sig, value: 0 };
          if (sig.id === 'ai-motor-current') return { ...sig, value: 0 };
          if (sig.id === 'ao-drive-freq') return { ...sig, value: 0 };
          if (sig.id === 'ao-drive-voltage') return { ...sig, value: 0 };
          if (sig.id === 'do-door-open') return { ...sig, value: true };
          return sig;
        });
      } else {
        newAnim.cabinY += diff > 0 ? step : -step;
        newAnim.sheaveRotation += diff > 0 ? 2 : -2;
        newStatus.speed = state.ratedSpeed;
      }
    }

    // Door animation
    if (status.doorState === 'opening') {
      newAnim.doorOpenPercent = Math.min(100, anim.doorOpenPercent + 2);
      if (newAnim.doorOpenPercent >= 100) {
        newStatus.doorState = 'open';
        newSignals = newSignals.map(sig => {
          if (sig.id === 'do-door-open') return { ...sig, value: false };
          if (sig.id === 'di-door-lock') return { ...sig, value: false };
          if (sig.id === 'di-cabin-door') return { ...sig, value: false };
          return sig;
        });
      }
    } else if (status.doorState === 'closing') {
      newAnim.doorOpenPercent = Math.max(0, anim.doorOpenPercent - 2);
      if (newAnim.doorOpenPercent <= 0) {
        newStatus.doorState = 'closed';
        newSignals = newSignals.map(sig => {
          if (sig.id === 'do-door-close') return { ...sig, value: false };
          if (sig.id === 'di-door-lock') return { ...sig, value: true };
          if (sig.id === 'di-cabin-door') return { ...sig, value: true };
          return sig;
        });
      }
    }

    set({ animationState: newAnim, elevatorStatus: newStatus, ioSignals: newSignals });
  },

  // Multimeter
  toggleMultimeter: () => set(s => ({
    multimeter: { ...s.multimeter, isActive: !s.multimeter.isActive, reading: null, probeA: null, probeB: null },
  })),
  setMultimeterMode: (mode) => {
    const units: Record<MultimeterState['mode'], string> = {
      'ac-voltage': 'V AC',
      'dc-voltage': 'V DC',
      'resistance': 'Ω',
      'continuity': '',
    };
    set(s => ({ multimeter: { ...s.multimeter, mode, unit: units[mode], reading: null } }));
  },
  setProbe: (probe, terminalId) => set(s => ({
    multimeter: { ...s.multimeter, [probe === 'A' ? 'probeA' : 'probeB']: terminalId },
  })),
  measureReading: () => {
    const { multimeter, elevatorStatus, activeFaultId } = get();
    if (!multimeter.probeA || !multimeter.probeB) {
      set(s => ({ multimeter: { ...s.multimeter, reading: null } }));
      return;
    }
    let reading = 0;
    const faultId = activeFaultId || '';
    const hasFault = activeFaultId !== null;

    // Fault-specific multimeter readings
    const faultReadings: Record<string, Record<string, Record<string, number>>> = {
      'fault-door-lock-open': {
        'ac-voltage': { 'L1-N': 230, 'L1-L2': 400, 'motor-U-V': 0 },
        'dc-voltage': { 'brake-coil': 0, 'control-24v': 24.1, 'battery': 24 },
        'resistance': { 'brake-coil': 45, 'motor-winding': 2.3, 'thermistor': 120 },
      },
      'fault-photocell-active': {
        'ac-voltage': { 'L1-N': 230, 'L1-L2': 400, 'motor-U-V': 0 },
        'dc-voltage': { 'brake-coil': 0, 'control-24v': 24.1, 'battery': 24 },
        'resistance': { 'brake-coil': 45, 'motor-winding': 2.3, 'thermistor': 120 },
      },
      'fault-contactor-not-pulling': {
        'ac-voltage': { 'L1-N': 230, 'L1-L2': 400, 'motor-U-V': 0 },
        'dc-voltage': { 'brake-coil': 0, 'control-24v': 24.1, 'battery': 24 },
        'resistance': { 'brake-coil': 45, 'motor-winding': 2.3, 'thermistor': 120 },
      },
      'fault-contactor-stuck': {
        'ac-voltage': { 'L1-N': 230, 'L1-L2': 400, 'motor-U-V': 385 },
        'dc-voltage': { 'brake-coil': 110, 'control-24v': 24.1, 'battery': 24 },
        'resistance': { 'brake-coil': 45, 'motor-winding': 2.3, 'thermistor': 120 },
      },
      'fault-fuse-blown': {
        'ac-voltage': { 'L1-N': 0, 'L1-L2': 230, 'motor-U-V': 0 },
        'dc-voltage': { 'brake-coil': 0, 'control-24v': 0, 'battery': 24 },
        'resistance': { 'brake-coil': 45, 'motor-winding': 2.3, 'thermistor': 120 },
      },
      'fault-phase-error': {
        'ac-voltage': { 'L1-N': 185, 'L1-L2': 320, 'motor-U-V': 0 },
        'dc-voltage': { 'brake-coil': 0, 'control-24v': 20.5, 'battery': 24 },
        'resistance': { 'brake-coil': 45, 'motor-winding': 2.3, 'thermistor': 120 },
      },
      'fault-leveling-error': {
        'ac-voltage': { 'L1-N': 230, 'L1-L2': 400, 'motor-U-V': 380 },
        'dc-voltage': { 'brake-coil': 110, 'control-24v': 24.1, 'battery': 24 },
        'resistance': { 'brake-coil': 45, 'motor-winding': 2.3, 'thermistor': 120 },
      },
      'fault-brake-not-opening': {
        'ac-voltage': { 'L1-N': 230, 'L1-L2': 400, 'motor-U-V': 380 },
        'dc-voltage': { 'brake-coil': 0, 'control-24v': 24.1, 'battery': 24 },
        'resistance': { 'brake-coil': 99999, 'motor-winding': 2.3, 'thermistor': 120 },
      },
      'fault-encoder-error': {
        'ac-voltage': { 'L1-N': 230, 'L1-L2': 400, 'motor-U-V': 0 },
        'dc-voltage': { 'brake-coil': 0, 'control-24v': 24.1, 'battery': 24 },
        'resistance': { 'brake-coil': 45, 'motor-winding': 2.3, 'thermistor': 120, 'encoder-signal': 99999 },
      },
      'fault-ard-not-working': {
        'ac-voltage': { 'L1-N': 230, 'L1-L2': 400, 'motor-U-V': 380 },
        'dc-voltage': { 'brake-coil': 110, 'control-24v': 24.1, 'battery': 18.2 },
        'resistance': { 'brake-coil': 45, 'motor-winding': 2.3, 'thermistor': 120 },
      },
    };

    // Normal readings
    const normalReadings: Record<string, Record<string, number>> = {
      'ac-voltage': { 'L1-N': 230, 'L1-L2': 400, 'motor-U-V': 380 },
      'dc-voltage': { 'brake-coil': 110, 'control-24v': 24.1, 'battery': 24 },
      'resistance': { 'brake-coil': 45, 'motor-winding': 2.3, 'thermistor': 120, 'encoder-signal': 0.5 },
    };

    const probeTerminal = multimeter.probeA || multimeter.probeB || '';

    if (multimeter.mode === 'continuity') {
      if (multimeter.probeA === multimeter.probeB) reading = 1;
      else if (
        (multimeter.probeA === 'safety-chain-start' && multimeter.probeB === 'safety-chain-end') ||
        (multimeter.probeA === 'safety-chain-end' && multimeter.probeB === 'safety-chain-start')
      ) {
        reading = hasFault ? 0 : 1;
      } else if (probeTerminal === 'door-lock-contact') {
        reading = (faultId === 'fault-door-lock-open') ? 0 : 1;
      } else {
        reading = Math.random() > 0.5 ? 1 : 0;
      }
    } else {
      // Look up fault-specific or normal readings
      const faultTable = hasFault ? faultReadings[faultId]?.[multimeter.mode] : null;
      const normalTable = normalReadings[multimeter.mode];
      
      // Try both probes as terminal keys
      const terminalA = multimeter.probeA || '';
      const terminalB = multimeter.probeB || '';
      
      if (faultTable) {
        reading = faultTable[terminalA] ?? faultTable[terminalB] ?? (Math.random() * 3);
      } else if (normalTable) {
        reading = normalTable[terminalA] ?? normalTable[terminalB] ?? (Math.random() * 3);
      } else {
        reading = Math.random() * 5;
      }

      // Add small realistic noise
      reading += (Math.random() - 0.5) * reading * 0.01;
    }
    
    set(s => ({ multimeter: { ...s.multimeter, reading } }));
  },
  setDriveFreq: (freq: number) => {
    const clamped = Math.max(0, Math.min(50, freq));
    set(s => ({
      ioSignals: s.ioSignals.map(sig => {
        if (sig.id === 'ao-drive-freq') return { ...sig, value: clamped };
        if (sig.id === 'ao-drive-voltage') return { ...sig, value: clamped * 7.6 }; // V/Hz ratio
        if (sig.id === 'ai-speed') return { ...sig, value: clamped * 0.032 }; // speed proportional
        return sig;
      }),
    }));
  },
  setElevatorType: (type: ElevatorTypeId) => set({ elevatorType: type }),
  setControllerBoard: (board: ControllerBoardId) => set({ controllerBoard: board }),
  setRatedSpeed: (speed: number) => set({ ratedSpeed: speed }),
}));
