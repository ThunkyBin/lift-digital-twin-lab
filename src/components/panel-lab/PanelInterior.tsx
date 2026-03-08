import { motion } from 'framer-motion';
import { useElevatorStore } from '@/store/elevatorStore';
import { faultScenarios } from '@/data/elevatorComponents';
import { soundEngine } from '@/lib/soundEngine';
import { useRef, useCallback, useState } from 'react';

export interface WireRoute {
  id: string;
  from: string;
  to: string;
  signal: string;
  signalEn: string;
  description: string;
  color: string;
  type: 'power' | 'control' | 'signal' | 'safety';
  voltage?: string;
  points: [number, number][];
}

export const wireRoutes: WireRoute[] = [
  { id: 'w-q1-f1', from: 'q1', to: 'f1', signal: 'L1 Faz Hattı', signalEn: 'L1 Phase', description: '3 fazlı beslemenin L1 hattı. Ana şalterden (Q1) ana sigorta F1\'e güç taşır. 400V AC.', color: 'hsl(var(--safety-red))', type: 'power', voltage: '400V AC', points: [[110, 220], [110, 238], [175, 238], [175, 220]] },
  { id: 'w-q1-f2', from: 'q1', to: 'f2', signal: 'L2 Faz Hattı', signalEn: 'L2 Phase', description: '3 fazlı beslemenin L2 hattı.', color: 'hsl(var(--safety-yellow))', type: 'power', voltage: '400V AC', points: [[118, 220], [118, 244], [215, 244], [215, 220]] },
  { id: 'w-q1-f3', from: 'q1', to: 'f3', signal: 'L3 Faz Hattı', signalEn: 'L3 Phase', description: '3 fazlı beslemenin L3 hattı.', color: 'hsl(var(--safety-blue))', type: 'power', voltage: '400V AC', points: [[126, 220], [126, 250], [255, 250], [255, 220]] },
  { id: 'w-f123-km1', from: 'f1', to: 'km1', signal: 'Güç Besleme', signalEn: 'Power Feed', description: 'Sigortalardan (F1-F3) ana kontaktöre (KM1) 3 fazlı güç hattı.', color: 'hsl(var(--safety-red))', type: 'power', voltage: '400V AC', points: [[175, 220], [175, 260], [105, 260], [105, 310]] },
  { id: 'w-km1-km2', from: 'km1', to: 'km2', signal: 'Yukarı Güç', signalEn: 'Up Power', description: 'Ana kontaktörden (KM1) yukarı kontaktörüne (KM2).', color: 'hsl(var(--safety-red))', type: 'power', voltage: '400V AC', points: [[145, 380], [160, 380], [175, 380]] },
  { id: 'w-km1-km3', from: 'km1', to: 'km3', signal: 'Aşağı Güç', signalEn: 'Down Power', description: 'Ana kontaktörden (KM1) aşağı kontaktörüne (KM3).', color: 'hsl(var(--safety-red))', type: 'power', voltage: '400V AC', points: [[145, 390], [200, 390], [250, 390]] },
  { id: 'w-km23-ol1', from: 'km2', to: 'ol1', signal: 'Motor Besleme', signalEn: 'Motor Feed', description: 'Yön kontaktörlerinden termik röleye (OL1).', color: 'hsl(var(--safety-red))', type: 'power', voltage: '400V AC', points: [[320, 380], [380, 380], [420, 380]] },
  { id: 'w-ol1-vfd', from: 'ol1', to: 'vfd', signal: 'Sürücü Besleme', signalEn: 'Drive Feed', description: 'Termik röleden VVVF sürücüye motor güç hattı.', color: 'hsl(var(--safety-red))', type: 'power', voltage: '400V AC', points: [[480, 380], [510, 380], [530, 380]] },
  { id: 'w-f4-plc', from: 'f4', to: 'plc1', signal: 'Kumanda Beslemesi', signalEn: 'Control Power', description: 'Kumanda sigortasından PLC\'ye 230V AC besleme.', color: 'hsl(var(--copper))', type: 'control', voltage: '230V AC', points: [[400, 220], [400, 260], [50, 260], [50, 530], [80, 530]] },
  { id: 'w-tr1-k1', from: 'tr1', to: 'k1', signal: '24V Kumanda', signalEn: '24V Control', description: 'Trafodan emniyet rölelerine 24V DC kumanda gerilimi.', color: 'hsl(var(--safety-green))', type: 'control', voltage: '24V DC', points: [[520, 220], [520, 260], [40, 260], [40, 560], [220, 560]] },
  { id: 'w-k1-plc', from: 'k1', to: 'plc1', signal: 'Emniyet Zinciri', signalEn: 'Safety Chain', description: 'Emniyet rölesinden PLC\'ye güvenlik zinciri durumu sinyali.', color: 'hsl(var(--safety-green))', type: 'safety', voltage: '24V DC', points: [[240, 600], [200, 600], [190, 590]] },
  { id: 'w-plc-vfd', from: 'plc1', to: 'vfd', signal: 'Hız Referansı', signalEn: 'Speed Reference', description: 'PLC\'den VVVF sürücüye analog hız referans sinyali.', color: 'hsl(var(--accent))', type: 'signal', voltage: '0-10V Analog', points: [[190, 530], [680, 530], [680, 400], [650, 400]] },
  { id: 'w-plc-tb1', from: 'plc1', to: 'tb1', signal: 'Saha Sinyalleri', signalEn: 'Field I/O', description: 'PLC\'den klemens barasına saha giriş/çıkış sinyalleri.', color: 'hsl(var(--accent))', type: 'signal', voltage: '24V DC', points: [[190, 560], [550, 560]] },
  { id: 'w-f6-km4', from: 'f6', to: 'km4', signal: 'Fren Besleme', signalEn: 'Brake Power', description: 'Fren sigortasından fren kontaktörüne besleme.', color: 'hsl(var(--copper))', type: 'control', voltage: '230V AC', points: [[590, 220], [590, 260], [690, 260], [690, 430], [690, 380], [400, 380]] },
  { id: 'w-k2-plc', from: 'k2', to: 'plc1', signal: 'Yangın Sinyali', signalEn: 'Fire Signal', description: 'Yangın rölesinden PLC\'ye alarm sinyali.', color: 'hsl(var(--safety-red))', type: 'safety', voltage: '24V DC', points: [[310, 600], [240, 600], [190, 590]] },
  { id: 'w-k3-plc', from: 'k3', to: 'plc1', signal: 'Deprem Sinyali', signalEn: 'Seismic Signal', description: 'Deprem rölesinden PLC\'ye alarm sinyali.', color: 'hsl(var(--safety-yellow))', type: 'safety', voltage: '24V DC', points: [[380, 600], [260, 600], [190, 585]] },
  { id: 'w-ard-km4', from: 'ard', to: 'km4', signal: 'Kurtarma Sinyali', signalEn: 'Rescue Signal', description: 'Kurtarıcıdan fren kontaktörüne kurtarma sinyali.', color: 'hsl(var(--safety-yellow))', type: 'safety', voltage: '24V DC', points: [[470, 520], [470, 480], [370, 480], [370, 440]] },
  // === Encoder → VFD (motor feedback) ===
  { id: 'w-enc-vfd-a', from: 'encoder', to: 'vfd', signal: 'Encoder A', signalEn: 'Encoder Ch.A', description: 'Encoder A fazı. Motor dönüş hızı ve yönü geri beslemesi. VFD kapalı çevrim hız kontrolü için kritik.', color: 'hsl(160 70% 45%)', type: 'signal', voltage: '5V TTL', points: [[670, 340], [660, 340], [660, 345]] },
  { id: 'w-enc-vfd-b', from: 'encoder', to: 'vfd', signal: 'Encoder B', signalEn: 'Encoder Ch.B', description: 'Encoder B fazı. A fazına göre 90° faz farkı ile yön algılama sağlar.', color: 'hsl(180 70% 45%)', type: 'signal', voltage: '5V TTL', points: [[670, 350], [660, 350], [660, 355]] },
  { id: 'w-enc-vfd-z', from: 'encoder', to: 'vfd', signal: 'Encoder Z', signalEn: 'Encoder Ch.Z (Index)', description: 'Encoder Z (index) pals sinyali. Her devir bir kez üretilir, pozisyon referansı için kullanılır.', color: 'hsl(200 70% 50%)', type: 'signal', voltage: '5V TTL', points: [[670, 360], [660, 360], [660, 365]] },
  { id: 'w-enc-5v', from: 'vfd', to: 'encoder', signal: 'Encoder +5V', signalEn: 'Encoder Supply', description: 'VFD\'den encoder\'a 5V DC besleme. Encoder bu gerilimle çalışır.', color: 'hsl(0 70% 50%)', type: 'power', voltage: '5V DC', points: [[660, 330], [670, 330]] },
  { id: 'w-enc-gnd', from: 'vfd', to: 'encoder', signal: 'Encoder GND', signalEn: 'Encoder Ground', description: 'Encoder sinyal referans (toprak) hattı. Ekranlı kablo kullanılmalıdır.', color: 'hsl(0 0% 35%)', type: 'signal', voltage: '0V', points: [[660, 370], [670, 370]] },
  // === Denser power wiring (parallel conductors L1/L2/L3) ===
  { id: 'w-q1-f2-par', from: 'q1', to: 'f2', signal: 'L2 Paralel', signalEn: 'L2 Parallel', description: 'L2 faz hattı ikinci iletken — yüksek akım için çift kablo kullanılır.', color: 'hsl(var(--safety-yellow))', type: 'power', voltage: '400V AC', points: [[120, 222], [120, 242], [217, 242], [217, 222]] },
  { id: 'w-q1-f3-par', from: 'q1', to: 'f3', signal: 'L3 Paralel', signalEn: 'L3 Parallel', description: 'L3 faz hattı ikinci iletken.', color: 'hsl(var(--safety-blue))', type: 'power', voltage: '400V AC', points: [[128, 222], [128, 248], [257, 248], [257, 222]] },
  // === Nötr ve PE hatları ===
  { id: 'w-n-bar', from: 'q1', to: 'tb1', signal: 'Nötr Hattı (N)', signalEn: 'Neutral Line', description: 'Nötr iletken. Tüm tek fazlı devreler için ortak geri dönüş yolu. Mavi kablo.', color: 'hsl(210 80% 55%)', type: 'power', voltage: '0V', points: [[100, 220], [100, 256], [695, 256], [695, 560], [655, 560]] },
  { id: 'w-pe-bar', from: 'q1', to: 'tb1', signal: 'Koruma Toprak (PE)', signalEn: 'Protective Earth', description: 'Topraklama iletken. Yeşil-sarı. Tüm metal aksam ve pano gövdesi bu hatta bağlıdır.', color: 'hsl(80 70% 45%)', type: 'safety', voltage: 'PE', points: [[95, 220], [95, 253], [700, 253], [700, 570], [655, 570]] },
  // === VFD → Motor güç kablosu (U V W) ===
  { id: 'w-vfd-motor-u', from: 'vfd', to: 'tb1', signal: 'Motor U', signalEn: 'Motor Phase U', description: 'VFD çıkışı U fazı → Motor U1 klemensine. Frekans ve gerilim VFD tarafından kontrol edilir.', color: 'hsl(0 70% 50%)', type: 'power', voltage: 'VAR', points: [[660, 380], [690, 380], [690, 540], [655, 540]] },
  { id: 'w-vfd-motor-v', from: 'vfd', to: 'tb1', signal: 'Motor V', signalEn: 'Motor Phase V', description: 'VFD çıkışı V fazı → Motor V1 klemensine.', color: 'hsl(var(--safety-yellow))', type: 'power', voltage: 'VAR', points: [[660, 388], [685, 388], [685, 545], [655, 545]] },
  { id: 'w-vfd-motor-w', from: 'vfd', to: 'tb1', signal: 'Motor W', signalEn: 'Motor Phase W', description: 'VFD çıkışı W fazı → Motor W1 klemensine.', color: 'hsl(var(--safety-blue))', type: 'power', voltage: 'VAR', points: [[660, 396], [680, 396], [680, 550], [655, 550]] },
  // === Kontrol devresi ek hatları ===
  { id: 'w-plc-km1', from: 'plc1', to: 'km1', signal: 'KM1 Sürme', signalEn: 'KM1 Drive', description: 'PLC dijital çıkışı → Ana kontaktör bobini. KM1 çekildiğinde motor devresi enerji alır.', color: 'hsl(var(--copper))', type: 'control', voltage: '24V DC', points: [[130, 530], [130, 490], [33, 490], [33, 370], [70, 370]] },
  { id: 'w-plc-km2', from: 'plc1', to: 'km2', signal: 'KM2 Sürme (Yukarı)', signalEn: 'KM2 Drive (Up)', description: 'PLC → Yukarı kontaktör bobini. Faz sırasını değiştirmeden motor çalıştırır.', color: 'hsl(var(--copper))', type: 'control', voltage: '24V DC', points: [[140, 530], [140, 485], [37, 485], [37, 380], [160, 380]] },
  { id: 'w-plc-km3', from: 'plc1', to: 'km3', signal: 'KM3 Sürme (Aşağı)', signalEn: 'KM3 Drive (Down)', description: 'PLC → Aşağı kontaktör bobini. Faz sırasını ters çevirerek motorun ters dönmesini sağlar.', color: 'hsl(var(--copper))', type: 'control', voltage: '24V DC', points: [[150, 530], [150, 480], [41, 480], [41, 390], [250, 390]] },
  { id: 'w-plc-km4', from: 'plc1', to: 'km4', signal: 'KM4 Sürme (Fren)', signalEn: 'KM4 Drive (Brake)', description: 'PLC → Fren kontaktör bobini. KM4 çekildiğinde fren açılır, motor dönebilir.', color: 'hsl(var(--copper))', type: 'control', voltage: '24V DC', points: [[160, 530], [160, 475], [45, 475], [45, 400], [340, 400]] },
  // === VFD kontrol sinyalleri ===
  { id: 'w-vfd-run', from: 'plc1', to: 'vfd', signal: 'VFD RUN Komutu', signalEn: 'VFD Run Command', description: 'PLC\'den VFD\'ye çalıştır/durdur dijital sinyali.', color: 'hsl(var(--accent))', type: 'signal', voltage: '24V DC', points: [[190, 540], [530, 540], [530, 410], [540, 410]] },
  { id: 'w-vfd-fault', from: 'vfd', to: 'plc1', signal: 'VFD Arıza', signalEn: 'VFD Fault Output', description: 'VFD arıza çıkışı → PLC girişi. Aşırı akım, aşırı gerilim, aşırı sıcaklık gibi hatalarda aktif olur.', color: 'hsl(var(--safety-red))', type: 'signal', voltage: '24V DC', points: [[540, 420], [530, 420], [530, 550], [190, 550]] },
  // === Kapı kartı bağlantıları ===
  { id: 'w-plc-door', from: 'plc1', to: 'door-card', signal: 'Kapı Aç/Kapa', signalEn: 'Door Open/Close', description: 'PLC → Kapı kartı. Kapı açma ve kapama komutları.', color: 'hsl(var(--accent))', type: 'signal', voltage: '24V DC', points: [[170, 560], [170, 680], [400, 680], [400, 720]] },
  { id: 'w-door-fb', from: 'door-card', to: 'plc1', signal: 'Kapı Geri Besleme', signalEn: 'Door Feedback', description: 'Kapı kartı → PLC. Kapı tam açık/tam kapalı durum sinyalleri.', color: 'hsl(var(--accent))', type: 'signal', voltage: '24V DC', points: [[410, 720], [410, 685], [180, 685], [180, 565]] },
  // === Revizyon kutusu bağlantısı ===
  { id: 'w-plc-cartop', from: 'plc1', to: 'car-top', signal: 'Revizyon Sinyali', signalEn: 'Revision Signal', description: 'PLC → Revizyon kutusu. Normal/revizyon mod sinyali ve yukarı/aşağı komutları.', color: 'hsl(var(--safety-yellow))', type: 'control', voltage: '24V DC', points: [[100, 560], [100, 690], [230, 690], [230, 720]] },
];


export interface PanelItem {
  id: string;
  label: string;
  labelEn: string;
  type: 'contactor' | 'fuse' | 'breaker' | 'terminal' | 'relay' | 'plc' | 'drive' | 'transformer' | 'surge' | 'din-rail' | 'cable-channel' | 'speed-ctrl' | 'car-top' | 'door-card' | 'arkel-board' | 'kbk-card' | 'timer-relay' | 'diode-block' | 'pe-bar' | 'encoder-card' | 'ups' | 'thermistor-relay';
  x: number;
  y: number;
  w: number;
  h: number;
  componentId?: string;
  status?: 'on' | 'off' | 'fault';
  rating?: string;
  terminalNumbers?: string[];
  terminalColors?: string[];
  boardModel?: string;
}

// Larger, more spaced layout for realism
export const panelItems: PanelItem[] = [
  // === TOP ROW - Main power (DIN Rail 1) ===
  { id: 'q1', label: 'Ana Şalter', labelEn: 'Q1 - Main Switch', type: 'breaker', x: 70, y: 90, w: 70, h: 120, componentId: 'main-switch', status: 'on', rating: '3×63A' },
  { id: 'f1', label: 'Ana Sigorta L1', labelEn: 'F1', type: 'fuse', x: 160, y: 100, w: 30, h: 110, rating: '25A gG' },
  { id: 'f2', label: 'Ana Sigorta L2', labelEn: 'F2', type: 'fuse', x: 198, y: 100, w: 30, h: 110, rating: '25A gG' },
  { id: 'f3', label: 'Ana Sigorta L3', labelEn: 'F3', type: 'fuse', x: 236, y: 100, w: 30, h: 110, rating: '25A gG' },
  { id: 'spd1', label: 'Parafudr', labelEn: 'SPD1 - Surge Protector', type: 'surge', x: 290, y: 95, w: 60, h: 115, rating: 'Type 2' },
  { id: 'f4', label: 'Kumanda Sigortası', labelEn: 'F4 - Control Fuse', type: 'fuse', x: 375, y: 100, w: 30, h: 110, rating: '6A gG' },
  { id: 'f5', label: 'Aydınlatma Sigortası', labelEn: 'F5 - Lighting Fuse', type: 'fuse', x: 413, y: 100, w: 30, h: 110, rating: '10A gG' },
  { id: 'tr1', label: 'Trafo', labelEn: 'TR1 - Transformer', type: 'transformer', x: 470, y: 90, w: 80, h: 120, rating: '400/24V 100VA' },
  { id: 'f6', label: 'Fren Sigortası', labelEn: 'F6 - Brake Fuse', type: 'fuse', x: 575, y: 100, w: 30, h: 110, rating: '10A gG' },
  // === MIDDLE ROW - Motor control (DIN Rail 2) ===
  { id: 'km1', label: 'Ana Kontaktör', labelEn: 'KM1 - Main Contactor', type: 'contactor', x: 70, y: 310, w: 75, h: 120, componentId: 'main-contactor', status: 'off', rating: 'LC1-D25' },
  { id: 'km2', label: 'Yukarı Kontaktör', labelEn: 'KM2 - Up Contactor', type: 'contactor', x: 160, y: 310, w: 75, h: 120, componentId: 'main-contactor', status: 'off', rating: 'LC1-D18' },
  { id: 'km3', label: 'Aşağı Kontaktör', labelEn: 'KM3 - Down Contactor', type: 'contactor', x: 250, y: 310, w: 75, h: 120, componentId: 'main-contactor', status: 'off', rating: 'LC1-D18' },
  { id: 'km4', label: 'Fren Kontaktörü', labelEn: 'KM4 - Brake Contactor', type: 'contactor', x: 340, y: 310, w: 75, h: 120, componentId: 'brake', status: 'off', rating: 'LC1-D09' },
  { id: 'ol1', label: 'Termik Röle', labelEn: 'OL1 - Thermal Overload', type: 'relay', x: 430, y: 310, w: 65, h: 120, rating: '12-18A' },
  { id: 'vfd', label: 'VVVF Sürücü', labelEn: 'VFD - Variable Freq Drive', type: 'drive', x: 520, y: 285, w: 140, h: 175, componentId: 'vvvf-drive', status: 'on', rating: '7.5kW' },
  // === BOTTOM ROW - Control & I/O (DIN Rail 3) ===
  { id: 'plc1', label: 'Kumanda Kartı', labelEn: 'PLC - Main Controller', type: 'plc', x: 70, y: 520, w: 130, h: 110, componentId: 'control-board', status: 'on' },
  { id: 'k1', label: 'Emniyet Rölesi', labelEn: 'K1 - Safety Relay', type: 'relay', x: 220, y: 525, w: 55, h: 95, rating: 'PNOZ X3' },
  { id: 'k2', label: 'Yangın Rölesi', labelEn: 'K2 - Fire Relay', type: 'relay', x: 290, y: 525, w: 55, h: 95, rating: '24VDC' },
  { id: 'k3', label: 'Deprem Rölesi', labelEn: 'K3 - Seismic Relay', type: 'relay', x: 360, y: 525, w: 55, h: 95, rating: '24VDC' },
  { id: 'ard', label: 'Kurtarıcı (ARD)', labelEn: 'ARD - Rescue Device', type: 'plc', x: 435, y: 520, w: 90, h: 110, componentId: 'rescue-device', status: 'on', rating: '24V/7Ah' },
  { id: 'tb1', label: 'Klemens Barası', labelEn: 'TB1 - Terminal Block', type: 'terminal', x: 545, y: 530, w: 110, h: 80 },
  // === 4th ROW - Field devices (DIN Rail 4) ===
  { id: 'speed-ctrl', label: 'Hız Kontrol Paneli', labelEn: 'Speed Controller', type: 'speed-ctrl', x: 70, y: 720, w: 140, h: 110, componentId: 'vvvf-drive', status: 'on', rating: '0-50Hz / 0-1.6m/s' },
  { id: 'car-top', label: 'Revizyon Kutusu', labelEn: 'Revision Box (Car Top)', type: 'car-top', x: 230, y: 720, w: 150, h: 110, componentId: 'cabin', status: 'on', rating: 'EN 81-20' },
  { id: 'door-card', label: 'İç Kapı Kartı', labelEn: 'Door Controller Card', type: 'door-card', x: 400, y: 720, w: 140, h: 110, componentId: 'door-operator', status: 'on', rating: 'VVVF Door' },
  { id: 'io-exp', label: 'I/O Genişletme', labelEn: 'I/O Expansion', type: 'plc', x: 560, y: 720, w: 100, h: 110, componentId: 'control-board', status: 'on', rating: '16DI/8DO' },
  // === Encoder (mounted near motor/VFD) ===
  { id: 'encoder', label: 'Encoder', labelEn: 'Encoder (Motor Feedback)', type: 'encoder-card', x: 670, y: 310, w: 50, h: 80, componentId: 'encoder', status: 'on', rating: '1024 PPR' },
  // === Cable channels ===
  { id: 'cc-top', label: 'Kablo Kanalı (Üst)', labelEn: 'Cable Channel Top', type: 'cable-channel', x: 45, y: 225, w: 630, h: 28 },
  { id: 'cc-mid', label: 'Kablo Kanalı (Orta)', labelEn: 'Cable Channel Mid', type: 'cable-channel', x: 45, y: 460, w: 630, h: 28 },
  { id: 'cc-bot', label: 'Kablo Kanalı (Alt)', labelEn: 'Cable Channel Bottom', type: 'cable-channel', x: 45, y: 650, w: 630, h: 28 },
  { id: 'cc-bot2', label: 'Kablo Kanalı (Alt 2)', labelEn: 'Cable Channel Bottom 2', type: 'cable-channel', x: 45, y: 850, w: 630, h: 28 },
  { id: 'cc-left', label: 'Kablo Kanalı (Sol)', labelEn: 'Cable Channel Left', type: 'cable-channel', x: 22, y: 70, w: 22, h: 815 },
  { id: 'cc-right', label: 'Kablo Kanalı (Sağ)', labelEn: 'Cable Channel Right', type: 'cable-channel', x: 676, y: 70, w: 22, h: 815 },
  // === DIN Rails ===
  { id: 'din1', label: 'DIN Ray 1', labelEn: 'DIN Rail 1', type: 'din-rail', x: 50, y: 84, w: 620, h: 8 },
  { id: 'din2', label: 'DIN Ray 2', labelEn: 'DIN Rail 2', type: 'din-rail', x: 50, y: 302, w: 620, h: 8 },
  { id: 'din3', label: 'DIN Ray 3', labelEn: 'DIN Rail 3', type: 'din-rail', x: 50, y: 514, w: 620, h: 8 },
  { id: 'din4', label: 'DIN Ray 4', labelEn: 'DIN Rail 4', type: 'din-rail', x: 50, y: 712, w: 620, h: 8 },
];

interface Props {
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  showWires?: boolean;
  selectedWireId?: string | null;
  onWireSelect?: (id: string | null) => void;
  onContactorClick?: (id: string) => void;
  customItems?: PanelItem[];
  customWires?: WireRoute[];
  panelFaultIds?: string[];       // panel item IDs that are faulted
  panelFaultType?: string;        // type of current fault
}

interface LiveState {
  contactorPulled: boolean;
  isMoving: boolean;
  brakeOpen: boolean;
  direction: 'up' | 'down' | 'idle';
  driveFreq: number;
  driveVoltage: number;
  motorCurrent: number;
  safetyChainOk: boolean;
  hasFault: boolean;
  affectedComponents: string[];
  faultName: string;
  // Panel-specific fault overlay
  panelFaultIds: string[];
  panelFaultType: string;
}

// === Realistic Screw SVG ===
const Screw = ({ cx, cy, r = 3 }: { cx: number; cy: number; r?: number }) => (
  <g>
    <circle cx={cx} cy={cy} r={r} fill="url(#screw-grad)" stroke="hsl(200 5% 40%)" strokeWidth={0.4} />
    <line x1={cx - r * 0.6} y1={cy} x2={cx + r * 0.6} y2={cy} stroke="hsl(200 5% 30%)" strokeWidth={0.6} />
  </g>
);

// === CONTACTOR — Schneider TeSys LC1-D style ===
const ContactorSVG = ({ item, live }: { item: PanelItem; live: LiveState }) => {
  const isPanelFaulted = live.panelFaultIds.includes(item.id);
  const isStuckOn = isPanelFaulted && live.panelFaultType === 'stuck-on';
  const isStuckOff = isPanelFaulted && live.panelFaultType === 'stuck-off';
  const isPulled = isStuckOn ? true : isStuckOff ? false :
    item.id === 'km1' ? live.contactorPulled
    : item.id === 'km2' ? (live.isMoving && live.direction === 'up')
    : item.id === 'km3' ? (live.isMoving && live.direction === 'down')
    : item.id === 'km4' ? live.brakeOpen : false;
  const isFaulted = isPanelFaulted || live.affectedComponents.includes(item.componentId || '');
  const x = item.x, y = item.y, w = item.w, h = item.h;

  return (
    <g>
      {/* Body - dark plastic with 3D effect */}
      <rect x={x} y={y} width={w} height={h} rx={3} fill="url(#contactor-body)" stroke={isFaulted ? 'hsl(var(--safety-red))' : 'hsl(200 5% 28%)'} strokeWidth={isFaulted ? 2 : 1} />
      {/* Top highlight edge */}
      <rect x={x + 1} y={y + 1} width={w - 2} height={2} rx={1} fill="hsl(200 5% 35%)" opacity={0.5} />
      {/* Schneider green band at top */}
      <rect x={x + 3} y={y + 6} width={w - 6} height={14} rx={2} fill={isPulled ? 'hsl(142 65% 38%)' : 'hsl(142 50% 28%)'} />
      <text x={x + w / 2} y={y + 16} textAnchor="middle" fill="hsl(0 0% 95%)" fontSize="5.5" fontFamily="Arial, sans-serif" fontWeight="bold">Schneider</text>
      
      {/* Terminal screws top - L1 L2 L3 */}
      {[0, 1, 2].map(i => (
        <g key={`top-${i}`}>
          <rect x={x + 8 + i * 20} y={y + 24} width={14} height={10} rx={1} fill="url(#terminal-metal)" stroke="hsl(200 5% 35%)" strokeWidth={0.5} />
          <Screw cx={x + 15 + i * 20} cy={y + 29} r={3.5} />
          <text x={x + 15 + i * 20} y={y + 42} textAnchor="middle" fill="hsl(var(--safety-red))" fontSize="5" fontFamily="JetBrains Mono" fontWeight="600">{i + 1}</text>
        </g>
      ))}

      {/* Contact bridge - animated */}
      <rect x={x + 6} y={y + 46} width={w - 12} height={2} rx={0.5} fill="hsl(200 5% 22%)" />
      {[0, 1, 2].map(i => (
        <g key={`contact-${i}`}>
          <circle cx={x + 15 + i * 20} cy={y + 50} r={2.5} fill="none" stroke={isPulled ? 'hsl(var(--safety-green))' : 'hsl(200 5% 40%)'} strokeWidth={0.6} />
          <motion.line
            x1={x + 15 + i * 20} y1={y + 55}
            x2={x + 15 + i * 20}
            animate={{ y2: isPulled ? y + 65 : y + 61, x2: isPulled ? x + 15 + i * 20 : x + 18 + i * 20 }}
            transition={{ type: 'spring', stiffness: 600, damping: 20 }}
            stroke={isPulled ? 'hsl(var(--safety-green))' : 'hsl(var(--copper))'} strokeWidth={1.8}
          />
        </g>
      ))}

      {/* Coil section */}
      <rect x={x + 6} y={y + h - 38} width={w - 12} height={18} rx={2} fill={isPulled ? 'hsl(var(--safety-blue) / 0.12)' : 'hsl(220 15% 10%)'} stroke={isPulled ? 'hsl(var(--safety-green))' : 'hsl(200 5% 30%)'} strokeWidth={0.6} />
      <text x={x + w / 2} y={y + h - 26} textAnchor="middle" fill={isPulled ? 'hsl(var(--safety-green))' : 'hsl(200 5% 50%)'} fontSize="6" fontFamily="JetBrains Mono">A1─A2</text>

      {/* Terminal screws bottom - T1 T2 T3 */}
      {[0, 1, 2].map(i => (
        <g key={`bot-${i}`}>
          <rect x={x + 8 + i * 20} y={y + h - 16} width={14} height={10} rx={1} fill="url(#terminal-metal)" stroke="hsl(200 5% 35%)" strokeWidth={0.5} />
          <Screw cx={x + 15 + i * 20} cy={y + h - 11} r={3.5} />
        </g>
      ))}

      {/* Status LED */}
      <motion.circle cx={x + w - 10} cy={y + 13} r={3.5}
        fill={isFaulted ? 'hsl(var(--safety-red))' : isPulled ? 'hsl(var(--safety-green))' : 'hsl(200 5% 15%)'}
        stroke={isFaulted ? 'hsl(var(--safety-red))' : isPulled ? 'hsl(var(--safety-green))' : 'hsl(200 5% 30%)'} strokeWidth={0.5}
      />
      {isPulled && <motion.circle cx={x + w - 10} cy={y + 13} r={6} fill="none" stroke="hsl(var(--safety-green))" strokeWidth={0.5}
        animate={{ r: [6, 10, 6], opacity: [0.5, 0, 0.5] }} transition={{ duration: 1.5, repeat: Infinity }} />}
      {isFaulted && <motion.rect x={x} y={y} width={w} height={h} rx={3} fill="hsl(var(--safety-red))"
        animate={{ opacity: [0.03, 0.15, 0.03] }} transition={{ duration: 0.8, repeat: Infinity }} />}

      {/* Panel fault label */}
      {isPanelFaulted && (
        <g>
          <rect x={x + 2} y={y + h / 2 - 8} width={w - 4} height={16} rx={2} fill="hsl(var(--safety-red))" opacity={0.9} />
          <motion.text x={x + w / 2} y={y + h / 2 + 3} textAnchor="middle" fill="white" fontSize="6" fontFamily="JetBrains Mono" fontWeight="bold"
            animate={{ opacity: [1, 0.5, 1] }} transition={{ duration: 0.6, repeat: Infinity }}>
            {isStuckOn ? '⚠ YAPIŞIK' : isStuckOff ? '⚠ ÇEKMİYOR' : '⚠ ARIZA'}
          </motion.text>
        </g>
      )}

      {/* Model label */}
      <text x={x + w / 2} y={y + h - 42} textAnchor="middle" fill="hsl(0 0% 70%)" fontSize="6.5" fontFamily="JetBrains Mono" fontWeight="600">
        {item.labelEn.split(' - ')[0]}
      </text>
      <text x={x + w / 2} y={y + 72} textAnchor="middle" fill="hsl(0 0% 45%)" fontSize="5" fontFamily="JetBrains Mono">{item.rating}</text>
    </g>
  );
};

// === FUSE — Siemens 3NA / cylindrical type ===
const FuseSVG = ({ item, live }: { item: PanelItem; live: LiveState }) => {
  const isPanelBlown = live.panelFaultIds.includes(item.id) && (live.panelFaultType === 'blown' || live.panelFaultType === 'short-circuit');
  const isBlown = isPanelBlown || (live.hasFault && live.faultName.toLowerCase().includes('sigorta'));
  const x = item.x, y = item.y, w = item.w, h = item.h;

  return (
    <g>
      {/* Fuse holder body */}
      <rect x={x} y={y} width={w} height={h} rx={2} fill="url(#fuse-holder)" stroke={isBlown ? 'hsl(var(--safety-red))' : 'hsl(200 5% 30%)'} strokeWidth={isBlown ? 1.5 : 0.8} />
      {/* Top contact plate */}
      <rect x={x + 4} y={y + 5} width={w - 8} height={8} rx={1} fill="url(#terminal-metal)" stroke="hsl(200 5% 40%)" strokeWidth={0.4} />
      <Screw cx={x + w / 2} cy={y + 9} r={2.5} />
      {/* Fuse cartridge body */}
      <rect x={x + 5} y={y + 20} width={w - 10} height={h - 42} rx={4}
        fill={isBlown ? 'hsl(0 30% 18%)' : 'hsl(45 20% 85%)'} stroke={isBlown ? 'hsl(var(--safety-red))' : 'hsl(40 15% 65%)'} strokeWidth={0.8} />
      {/* Ceramic texture lines */}
      {!isBlown && [0, 1, 2, 3].map(i => (
        <line key={i} x1={x + 7} y1={y + 28 + i * 14} x2={x + w - 7} y2={y + 28 + i * 14} stroke="hsl(40 10% 70%)" strokeWidth={0.3} />
      ))}
      {/* Fuse wire / blown indicator */}
      {isBlown ? (
        <>
          <line x1={x + w / 2} y1={y + 24} x2={x + w / 2} y2={y + h / 2 - 6} stroke="hsl(var(--safety-red))" strokeWidth={0.8} />
          <line x1={x + w / 2} y1={y + h / 2 + 6} x2={x + w / 2} y2={y + h - 24} stroke="hsl(var(--safety-red))" strokeWidth={0.8} />
          <motion.text x={x + w / 2} y={y + h / 2 + 3} textAnchor="middle" fill="hsl(var(--safety-red))" fontSize="10" fontFamily="JetBrains Mono"
            animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 0.8, repeat: Infinity }}>✕</motion.text>
        </>
      ) : (
        <line x1={x + w / 2} y1={y + 24} x2={x + w / 2} y2={y + h - 24} stroke="hsl(var(--copper))" strokeWidth={0.6} strokeDasharray="3,2" />
      )}
      {/* Bottom contact plate */}
      <rect x={x + 4} y={y + h - 13} width={w - 8} height={8} rx={1} fill="url(#terminal-metal)" stroke="hsl(200 5% 40%)" strokeWidth={0.4} />
      <Screw cx={x + w / 2} cy={y + h - 9} r={2.5} />
      {/* Labels */}
      <text x={x + w / 2} y={y - 5} textAnchor="middle" fill={isBlown ? 'hsl(var(--safety-red))' : 'hsl(var(--foreground))'} fontSize="7" fontFamily="JetBrains Mono" fontWeight="600">{item.id.toUpperCase()}</text>
      <text x={x + w / 2} y={y + h + 11} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="5.5" fontFamily="JetBrains Mono">{item.rating}</text>
      {/* Siemens label on cartridge */}
      <text x={x + w / 2} y={y + h / 2 + (isBlown ? 16 : 2)} textAnchor="middle" fill={isBlown ? 'hsl(var(--safety-red))' : 'hsl(40 10% 40%)'} fontSize="4" fontFamily="Arial, sans-serif" fontWeight="bold" transform={`rotate(-90, ${x + w / 2}, ${y + h / 2})`}>
        {isBlown ? '' : 'SIEMENS'}
      </text>
    </g>
  );
};

// === BREAKER — ABB Tmax style ===
const BreakerSVG = ({ item, live }: { item: PanelItem; live: LiveState }) => {
  const isPanelFaulted = live.panelFaultIds.includes(item.id);
  const isTripped = isPanelFaulted && live.panelFaultType === 'blown';
  const isOn = isTripped ? false : live.safetyChainOk;
  const isFaulted = isPanelFaulted || live.affectedComponents.includes(item.componentId || '');
  const x = item.x, y = item.y, w = item.w, h = item.h;

  return (
    <g>
      {/* Main body - textured dark plastic */}
      <rect x={x} y={y} width={w} height={h} rx={3} fill="url(#breaker-body)" stroke={isFaulted ? 'hsl(var(--safety-red))' : 'hsl(200 5% 25%)'} strokeWidth={isFaulted ? 2 : 1.2} />
      <rect x={x + 1} y={y + 1} width={w - 2} height={2} rx={1} fill="hsl(200 5% 30%)" opacity={0.4} />
      {/* ABB red stripe */}
      <rect x={x + 4} y={y + 6} width={w - 8} height={10} rx={2} fill="hsl(0 70% 42%)" />
      <text x={x + w / 2} y={y + 14} textAnchor="middle" fill="hsl(0 0% 95%)" fontSize="5.5" fontFamily="Arial, sans-serif" fontWeight="bold">ABB</text>
      {/* Terminal contacts top */}
      {['L1', 'L2', 'L3'].map((p, i) => (
        <g key={p}>
          <rect x={x + 6 + i * 19} y={y + 20} width={15} height={8} rx={1} fill="url(#terminal-metal)" stroke="hsl(200 5% 40%)" strokeWidth={0.4} />
          <Screw cx={x + 13.5 + i * 19} cy={y + 24} r={2.5} />
          <text x={x + 13.5 + i * 19} y={y + 38} textAnchor="middle" fill="hsl(var(--safety-red))" fontSize="5" fontFamily="JetBrains Mono" fontWeight="600">{p}</text>
        </g>
      ))}
      {/* Handle - animated toggle */}
      <rect x={x + 12} y={y + 42} width={w - 24} height={40} rx={3} fill="hsl(200 5% 16%)" stroke="hsl(200 5% 28%)" strokeWidth={0.5} />
      <motion.rect x={x + 14} width={w - 28} height={28} rx={4}
        animate={{
          y: isOn ? y + 44 : y + 54,
          fill: isFaulted ? 'hsl(0 65% 45%)' : isOn ? 'hsl(142 55% 38%)' : 'hsl(200 5% 35%)',
        }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        stroke="hsl(0 0% 40%)" strokeWidth={0.5}
      />
      <motion.text x={x + w / 2} textAnchor="middle" fill="hsl(0 0% 95%)" fontSize="8" fontFamily="JetBrains Mono" fontWeight="bold"
        animate={{ y: isOn ? y + 63 : y + 73 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      >
        {isFaulted ? 'TRIP' : isOn ? 'ON' : 'OFF'}
      </motion.text>
      {/* Terminal contacts bottom */}
      {[0, 1, 2].map(i => (
        <g key={`b-${i}`}>
          <rect x={x + 6 + i * 19} y={y + h - 28} width={15} height={8} rx={1} fill="url(#terminal-metal)" stroke="hsl(200 5% 40%)" strokeWidth={0.4} />
          <Screw cx={x + 13.5 + i * 19} cy={y + h - 24} r={2.5} />
        </g>
      ))}
      {/* Rating & label */}
      <text x={x + w / 2} y={y + h - 10} textAnchor="middle" fill="hsl(0 0% 50%)" fontSize="5" fontFamily="JetBrains Mono">{item.rating}</text>
      <text x={x + w / 2} y={y - 6} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono" fontWeight="bold">Q1</text>
    </g>
  );
};

// === VFD — Yaskawa/Danfoss style ===
const DriveSVG = ({ item, live }: { item: PanelItem; live: LiveState }) => {
  const isPanelFaulted = live.panelFaultIds.includes(item.id);
  const isOverheat = isPanelFaulted && live.panelFaultType === 'overheat';
  const isShort = isPanelFaulted && live.panelFaultType === 'short-circuit';
  const freq = (isOverheat || isShort) ? 0 : live.driveFreq;
  const isRunning = (isOverheat || isShort) ? false : live.isMoving;
  const isFaulted = isPanelFaulted || live.affectedComponents.includes(item.componentId || '');
  const x = item.x, y = item.y, w = item.w, h = item.h;

  return (
    <g>
      {/* Main body - tall dark enclosure */}
      <rect x={x} y={y} width={w} height={h} rx={4} fill="url(#drive-body)" stroke={isFaulted ? 'hsl(var(--safety-red))' : isRunning ? 'hsl(142 60% 35%)' : 'hsl(200 5% 25%)'} strokeWidth={isFaulted ? 2 : 1.5} />
      {/* Top vent grille */}
      {Array.from({ length: 6 }).map((_, i) => (
        <rect key={i} x={x + 10 + i * 20} y={y + 6} width={14} height={3} rx={1} fill="hsl(200 5% 10%)" />
      ))}
      {/* Brand strip */}
      <rect x={x + 8} y={y + 16} width={w - 16} height={14} rx={2} fill="hsl(210 80% 30%)" />
      <text x={x + w / 2} y={y + 26} textAnchor="middle" fill="hsl(0 0% 95%)" fontSize="7" fontFamily="Arial, sans-serif" fontWeight="bold">YASKAWA</text>

      {/* LCD Display panel */}
      <rect x={x + 10} y={y + 38} width={w - 20} height={50} rx={3}
        fill={isFaulted ? 'hsl(0 40% 6%)' : 'hsl(220 30% 4%)'} stroke={isFaulted ? 'hsl(var(--safety-red))' : isRunning ? 'hsl(142 50% 30%)' : 'hsl(200 8% 30%)'} strokeWidth={0.8} />
      {/* Frequency display */}
      <motion.text x={x + w / 2} y={y + 58} textAnchor="middle"
        fill={isFaulted ? 'hsl(var(--safety-red))' : isRunning ? 'hsl(142 80% 55%)' : 'hsl(200 60% 55%)'}
        fontSize="14" fontFamily="JetBrains Mono" fontWeight="bold"
        animate={isRunning ? { opacity: [1, 0.7, 1] } : { opacity: 1 }}
        transition={isRunning ? { duration: 0.5, repeat: Infinity } : {}}
      >
        {isFaulted ? 'Er-05' : `${freq.toFixed(1)}`}
      </motion.text>
      <text x={x + w / 2} y={y + 68} textAnchor="middle" fill="hsl(200 30% 40%)" fontSize="6" fontFamily="JetBrains Mono">
        {isFaulted ? 'OVERCURRENT' : 'Hz'}
      </text>
      {/* V / A readings */}
      <text x={x + w / 2 - 20} y={y + 82} textAnchor="middle" fill="hsl(200 30% 40%)" fontSize="5.5" fontFamily="JetBrains Mono">
        {`${live.driveVoltage.toFixed(0)}V`}
      </text>
      <text x={x + w / 2 + 20} y={y + 82} textAnchor="middle" fill="hsl(200 30% 40%)" fontSize="5.5" fontFamily="JetBrains Mono">
        {`${live.motorCurrent.toFixed(1)}A`}
      </text>

      {/* Keypad buttons */}
      {['RUN', 'STOP', 'PRG'].map((label, i) => (
        <g key={label}>
          <rect x={x + 12 + i * 40} y={y + 96} width={32} height={12} rx={2}
            fill={label === 'RUN' && isRunning ? 'hsl(142 50% 25%)' : label === 'STOP' ? 'hsl(0 50% 25%)' : 'hsl(200 5% 18%)'}
            stroke="hsl(200 5% 35%)" strokeWidth={0.4} />
          <text x={x + 28 + i * 40} y={y + 105} textAnchor="middle" fill="hsl(0 0% 70%)" fontSize="5" fontFamily="JetBrains Mono">{label}</text>
        </g>
      ))}

      {/* Status LEDs */}
      {['RUN', 'FLT', 'PWR'].map((l, i) => {
        const ledColor = l === 'RUN' && isRunning ? 'hsl(142 80% 50%)'
          : l === 'FLT' && isFaulted ? 'hsl(0 80% 55%)'
          : l === 'PWR' && !isFaulted ? 'hsl(142 70% 45%)'
          : 'hsl(200 5% 15%)';
        const shouldPulse = (l === 'RUN' && isRunning) || (l === 'FLT' && isFaulted);
        return (
          <g key={l}>
            <motion.circle cx={x + 20 + i * 40} cy={y + h - 55} r={4}
              fill={ledColor}
              animate={shouldPulse ? { opacity: [1, 0.2, 1] } : { opacity: 1 }}
              transition={shouldPulse ? { duration: l === 'FLT' ? 0.4 : 0.8, repeat: Infinity } : {}}
            />
            {shouldPulse && <motion.circle cx={x + 20 + i * 40} cy={y + h - 55} r={7} fill="none" stroke={ledColor} strokeWidth={0.5}
              animate={{ r: [7, 12], opacity: [0.5, 0] }} transition={{ duration: 1, repeat: Infinity }} />}
            <text x={x + 20 + i * 40} y={y + h - 44} textAnchor="middle" fill="hsl(0 0% 50%)" fontSize="5" fontFamily="JetBrains Mono">{l}</text>
          </g>
        );
      })}

      {/* Power terminals bottom */}
      {['R', 'S', 'T', 'U', 'V', 'W'].map((t, i) => (
        <g key={t}>
          <rect x={x + 8 + i * 20} y={y + h - 28} width={14} height={10} rx={1} fill="url(#terminal-metal)" stroke="hsl(200 5% 38%)" strokeWidth={0.4} />
          <Screw cx={x + 15 + i * 20} cy={y + h - 23} r={2.5} />
          <text x={x + 15 + i * 20} y={y + h - 12} textAnchor="middle" fill={i < 3 ? 'hsl(var(--safety-red))' : 'hsl(var(--safety-blue))'} fontSize="5" fontFamily="JetBrains Mono" fontWeight="600">{t}</text>
        </g>
      ))}
      {/* Model label */}
      <text x={x + w / 2} y={y + h - 4} textAnchor="middle" fill="hsl(0 0% 40%)" fontSize="5" fontFamily="JetBrains Mono">GA500 {item.rating}</text>
      <text x={x + w / 2} y={y - 6} textAnchor="middle" fill={isRunning ? 'hsl(142 70% 50%)' : 'hsl(var(--foreground))'} fontSize="8" fontFamily="JetBrains Mono" fontWeight="bold">VFD</text>

      {/* Panel fault overlay */}
      {isPanelFaulted && (
        <g>
          <motion.rect x={x} y={y} width={w} height={h} rx={4} fill="hsl(var(--safety-red))"
            animate={{ opacity: [0.03, 0.12, 0.03] }} transition={{ duration: 0.6, repeat: Infinity }} />
          <rect x={x + 4} y={y + h / 2 - 10} width={w - 8} height={20} rx={3} fill="hsl(var(--safety-red))" opacity={0.9} />
          <motion.text x={x + w / 2} y={y + h / 2 + 4} textAnchor="middle" fill="white" fontSize="7" fontFamily="JetBrains Mono" fontWeight="bold"
            animate={{ opacity: [1, 0.5, 1] }} transition={{ duration: 0.5, repeat: Infinity }}>
            {isOverheat ? '⚠ OH FAULT' : isShort ? '⚠ SC FAULT' : '⚠ FAULT'}
          </motion.text>
        </g>
      )}
    </g>
  );
};

// === PLC — Mitsubishi / Omron style ===
const PLCSvg = ({ item, live }: { item: PanelItem; live: LiveState }) => {
  const isFaulted = live.affectedComponents.includes(item.componentId || '');
  const isActive = !isFaulted;
  const x = item.x, y = item.y, w = item.w, h = item.h;
  const isPLC = item.id === 'plc1';

  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={3} fill="url(#plc-body)"
        stroke={isFaulted ? 'hsl(var(--safety-red))' : 'hsl(var(--accent) / 0.4)'} strokeWidth={isFaulted ? 2 : 1} />
      <rect x={x + 1} y={y + 1} width={w - 2} height={2} rx={1} fill="hsl(200 5% 30%)" opacity={0.3} />
      
      {/* Brand label */}
      <rect x={x + 4} y={y + 6} width={w - 8} height={12} rx={2} fill={isPLC ? 'hsl(210 70% 28%)' : 'hsl(35 80% 40%)'} />
      <text x={x + w / 2} y={y + 15} textAnchor="middle" fill="hsl(0 0% 95%)" fontSize="5.5" fontFamily="Arial, sans-serif" fontWeight="bold">
        {isPLC ? 'MITSUBISHI' : 'ARD UNIT'}
      </text>

      {/* LED indicator row */}
      {Array.from({ length: Math.min(isPLC ? 10 : 6, Math.floor((w - 12) / 10)) }).map((_, i) => {
        const ledOn = isActive && (live.isMoving ? true : i % 3 === 0);
        return (
          <motion.rect key={i} x={x + 6 + i * 10} y={y + 24} width={6} height={3} rx={0.5}
            fill={isFaulted ? 'hsl(var(--safety-red))' : ledOn ? 'hsl(var(--safety-green))' : 'hsl(200 5% 12%)'}
            animate={live.isMoving && ledOn ? { opacity: [1, 0.15, 1] } : { opacity: 1 }}
            transition={live.isMoving && ledOn ? { duration: 0.2 + i * 0.08, repeat: Infinity } : {}}
          />
        );
      })}
      {/* I/O labels */}
      <text x={x + 6} y={y + 38} fill="hsl(0 0% 50%)" fontSize="4" fontFamily="JetBrains Mono">
        {isPLC ? 'X0 X1 X2 X3 X4' : 'IN1 IN2'}
      </text>

      {/* Main label */}
      <text x={x + w / 2} y={y + h / 2 + 8} textAnchor="middle"
        fill={isFaulted ? 'hsl(var(--safety-red))' : 'hsl(var(--foreground))'}
        fontSize="8" fontFamily="JetBrains Mono" fontWeight="600">
        {isPLC ? (isFaulted ? '⚠ FAULT' : 'MAIN CPU') : 'ARD'}
      </text>
      {isPLC && <text x={x + w / 2} y={y + h / 2 + 20} textAnchor="middle" fill="hsl(0 0% 40%)" fontSize="5" fontFamily="JetBrains Mono">FX5U-32M</text>}
      {item.rating && <text x={x + w / 2} y={y + h / 2 + 30} textAnchor="middle" fill="hsl(0 0% 35%)" fontSize="5" fontFamily="JetBrains Mono">{item.rating}</text>}

      {/* Bottom terminal connectors */}
      {Array.from({ length: Math.floor((w - 10) / 12) }).map((_, i) => (
        <g key={i}>
          <rect x={x + 6 + i * 12} y={y + h - 14} width={8} height={8} rx={1} fill="url(#terminal-metal)" stroke="hsl(200 5% 35%)" strokeWidth={0.3} />
          <Screw cx={x + 10 + i * 12} cy={y + h - 10} r={2} />
        </g>
      ))}

      {/* RUN/ERR LED */}
      <motion.circle cx={x + w - 12} cy={y + 12} r={3.5}
        fill={isFaulted ? 'hsl(var(--safety-red))' : 'hsl(var(--safety-green))'}
        animate={isFaulted ? { opacity: [1, 0.2, 1] } : {}}
        transition={isFaulted ? { duration: 0.4, repeat: Infinity } : {}}
      />
      <text x={x + w - 12} y={y + 22} textAnchor="middle" fill="hsl(0 0% 40%)" fontSize="3.5" fontFamily="JetBrains Mono">{isFaulted ? 'ERR' : 'RUN'}</text>
    </g>
  );
};

// === RELAY — Pilz / Schneider style ===
const RelaySVG = ({ item, live }: { item: PanelItem; live: LiveState }) => {
  const isPanelFaulted = live.panelFaultIds.includes(item.id);
  const isActive = isPanelFaulted ? (live.panelFaultType === 'stuck-on') : (item.id === 'k1' ? live.safetyChainOk : true);
  const isOL = item.id === 'ol1';
  const isOverloaded = isPanelFaulted && live.panelFaultType === 'overload';
  const x = item.x, y = item.y, w = item.w, h = item.h;

  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={2} fill="url(#relay-body)" stroke={!isActive ? 'hsl(var(--safety-red))' : 'hsl(200 5% 30%)'} strokeWidth={!isActive ? 1.5 : 0.8} />
      {/* Brand bar */}
      <rect x={x + 3} y={y + 4} width={w - 6} height={10} rx={1.5}
        fill={item.id === 'k1' ? 'hsl(50 80% 40%)' : isOL ? 'hsl(0 60% 35%)' : 'hsl(200 40% 30%)'} />
      <text x={x + w / 2} y={y + 12} textAnchor="middle" fill="hsl(0 0% 95%)" fontSize="4.5" fontFamily="Arial, sans-serif" fontWeight="bold">
        {item.id === 'k1' ? 'PILZ' : isOL ? 'Schneider' : 'FINDER'}
      </text>
      {/* Status indicator */}
      <motion.circle cx={x + w / 2} cy={y + 28} r={7} fill="none"
        stroke={isActive ? 'hsl(var(--safety-green))' : 'hsl(var(--safety-red))'}
        strokeWidth={1}
        animate={!isActive ? { opacity: [1, 0.3, 1] } : {}}
        transition={!isActive ? { duration: 0.7, repeat: Infinity } : {}}
      />
      <motion.circle cx={x + w / 2} cy={y + 28} r={4}
        fill={isActive ? 'hsl(142 60% 40%)' : 'hsl(0 60% 40%)'}
        animate={!isActive ? { opacity: [1, 0.4, 1] } : {}}
        transition={!isActive ? { duration: 0.7, repeat: Infinity } : {}}
      />
      {/* Label */}
      <text x={x + w / 2} y={y + h / 2 + 10} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="7" fontFamily="JetBrains Mono" fontWeight="600">
        {item.id.toUpperCase()}
      </text>
      <text x={x + w / 2} y={y + h / 2 + 22} textAnchor="middle" fill="hsl(0 0% 45%)" fontSize="5" fontFamily="JetBrains Mono">{item.rating}</text>
      {/* Bottom terminals */}
      {Array.from({ length: Math.max(2, Math.floor((w - 6) / 14)) }).map((_, i) => (
        <g key={i}>
          <rect x={x + 4 + i * 14} y={y + h - 12} width={10} height={7} rx={1} fill="url(#terminal-metal)" stroke="hsl(200 5% 35%)" strokeWidth={0.3} />
          <Screw cx={x + 9 + i * 14} cy={y + h - 8.5} r={2} />
        </g>
      ))}

      {/* Panel fault overlay */}
      {isPanelFaulted && (
        <g>
          <motion.rect x={x} y={y} width={w} height={h} rx={2} fill="hsl(var(--safety-red))"
            animate={{ opacity: [0.05, 0.18, 0.05] }} transition={{ duration: 0.7, repeat: Infinity }} />
          <rect x={x + 1} y={y + h / 2 - 7} width={w - 2} height={14} rx={2} fill="hsl(var(--safety-red))" opacity={0.9} />
          <motion.text x={x + w / 2} y={y + h / 2 + 2} textAnchor="middle" fill="white" fontSize="5" fontFamily="JetBrains Mono" fontWeight="bold"
            animate={{ opacity: [1, 0.4, 1] }} transition={{ duration: 0.5, repeat: Infinity }}>
            {isOverloaded ? 'TRIP' : '⚠'}
          </motion.text>
        </g>
      )}
    </g>
  );
};

// === TRANSFORMER — Block / Legrand style ===
const TransformerSVG = ({ item }: { item: PanelItem }) => {
  const x = item.x, y = item.y, w = item.w, h = item.h;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={3} fill="url(#transformer-body)" stroke="hsl(200 5% 30%)" strokeWidth={1} />
      <rect x={x + 1} y={y + 1} width={w - 2} height={2} rx={1} fill="hsl(200 5% 32%)" opacity={0.4} />
      {/* Winding symbols */}
      <circle cx={x + w / 2 - 12} cy={y + 50} r={14} fill="none" stroke="hsl(var(--copper))" strokeWidth={1.5} />
      <circle cx={x + w / 2 + 12} cy={y + 50} r={14} fill="none" stroke="hsl(var(--copper))" strokeWidth={1.5} />
      {/* Core lines */}
      <line x1={x + w / 2 - 1} y1={y + 34} x2={x + w / 2 - 1} y2={y + 66} stroke="hsl(200 5% 40%)" strokeWidth={1.5} />
      <line x1={x + w / 2 + 1} y1={y + 34} x2={x + w / 2 + 1} y2={y + 66} stroke="hsl(200 5% 40%)" strokeWidth={1.5} />
      {/* Terminal blocks */}
      {[0, 1].map(i => (
        <g key={i}>
          <rect x={x + 8 + i * (w - 32)} y={y + 8} width={16} height={8} rx={1} fill="url(#terminal-metal)" stroke="hsl(200 5% 38%)" strokeWidth={0.4} />
          <Screw cx={x + 16 + i * (w - 32)} cy={y + 12} r={2.5} />
          <rect x={x + 8 + i * (w - 32)} y={y + h - 16} width={16} height={8} rx={1} fill="url(#terminal-metal)" stroke="hsl(200 5% 38%)" strokeWidth={0.4} />
          <Screw cx={x + 16 + i * (w - 32)} cy={y + h - 12} r={2.5} />
        </g>
      ))}
      {/* Voltage labels */}
      <text x={x + 14} y={y + 28} textAnchor="middle" fill="hsl(var(--safety-red))" fontSize="5" fontFamily="JetBrains Mono">400V</text>
      <text x={x + w - 14} y={y + 28} textAnchor="middle" fill="hsl(var(--safety-blue))" fontSize="5" fontFamily="JetBrains Mono">24V</text>
      <text x={x + w / 2} y={y + h - 4} textAnchor="middle" fill="hsl(0 0% 40%)" fontSize="4.5" fontFamily="JetBrains Mono">{item.rating}</text>
      <text x={x + w / 2} y={y - 5} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="7" fontFamily="JetBrains Mono" fontWeight="600">TR1</text>
      {/* Brand */}
      <text x={x + w / 2} y={y + 80} textAnchor="middle" fill="hsl(0 0% 35%)" fontSize="4.5" fontFamily="Arial, sans-serif" fontWeight="bold">BLOCK</text>
    </g>
  );
};

// === SURGE PROTECTOR ===
const SurgeSVG = ({ item }: { item: PanelItem }) => {
  const x = item.x, y = item.y, w = item.w, h = item.h;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={2} fill="url(#surge-body)" stroke="hsl(142 40% 30%)" strokeWidth={0.8} />
      {/* Green modules */}
      {[0, 1].map(i => (
        <rect key={i} x={x + 5 + i * (w / 2 - 3)} y={y + 14} width={w / 2 - 8} height={h - 36} rx={2}
          fill="hsl(142 50% 30%)" stroke="hsl(142 40% 40%)" strokeWidth={0.5} />
      ))}
      <text x={x + w / 2} y={y + h / 2 + 2} textAnchor="middle" fill="hsl(0 0% 90%)" fontSize="12">⚡</text>
      <text x={x + w / 2} y={y + h - 10} textAnchor="middle" fill="hsl(0 0% 60%)" fontSize="6" fontFamily="JetBrains Mono">SPD</text>
      {/* Status window */}
      <rect x={x + w / 2 - 4} y={y + 8} width={8} height={5} rx={1} fill="hsl(142 60% 45%)" />
      <text x={x + w / 2} y={y - 5} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="6" fontFamily="JetBrains Mono" fontWeight="600">SPD1</text>
      <text x={x + w / 2} y={y + h + 10} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="5" fontFamily="JetBrains Mono">{item.rating}</text>
      <text x={x + w / 2} y={y + h / 2 + 18} textAnchor="middle" fill="hsl(0 0% 35%)" fontSize="4" fontFamily="Arial, sans-serif" fontWeight="bold">DEHN</text>
    </g>
  );
};

// === TERMINAL BLOCK — Detailed numbered klemens (WAGO/Phoenix style) ===
const TerminalSVG = ({ item }: { item: PanelItem }) => {
  const x = item.x, y = item.y, w = item.w, h = item.h;
  // Real ARKEL terminal numbering from photos
  const numbers = item.terminalNumbers || ['100', '1000', '110', '111', '112', '113', '115', '118', '119', '120', '130', '135', '140', 'MP', '1F', '2', '1', 'T2', 'T1', '2001', '2000', '810', '840'];
  const defaultColors = ['#cc3333', '#cc3333', '#cc3333', '#eab308', '#eab308', '#eab308', '#eab308', '#eab308', '#888', '#888', '#888', '#888', '#6ba5d4', '#6ba5d4', '#c4956a', '#c4956a', '#888', '#888', '#888', '#6ba5d4', '#888', '#888', '#22aa44'];
  const colors = item.terminalColors || defaultColors;
  const count = numbers.length;
  const tw = Math.max(8, (w - 4) / count);
  const actualW = tw * count + 4;

  return (
    <g>
      {/* DIN rail mount base */}
      <rect x={x} y={y} width={actualW} height={h} rx={1} fill="hsl(200 5% 14%)" stroke="hsl(200 5% 25%)" strokeWidth={0.6} />
      {/* Individual terminal blocks with numbers */}
      {numbers.map((num, i) => {
        const tx = x + 2 + i * tw;
        const color = colors[i % colors.length];
        return (
          <g key={`${num}-${i}`}>
            {/* Terminal body */}
            <rect x={tx} y={y + 2} width={tw - 1} height={h - 4} rx={0.5}
              fill={color} opacity={0.35} stroke={color} strokeWidth={0.6} />
            {/* Top screw hole */}
            <rect x={tx + 1} y={y + 4} width={tw - 3} height={6} rx={0.5} fill="hsl(200 5% 8%)" />
            <Screw cx={tx + (tw - 1) / 2} cy={y + 7} r={1.8} />
            {/* Bottom screw hole */}
            <rect x={tx + 1} y={y + h - 10} width={tw - 3} height={6} rx={0.5} fill="hsl(200 5% 8%)" />
            <Screw cx={tx + (tw - 1) / 2} cy={y + h - 7} r={1.8} />
            {/* Number label (white strip) */}
            <rect x={tx + 0.5} y={y + h / 2 - 5} width={tw - 2} height={10} rx={0.3} fill="hsl(0 0% 92%)" stroke="hsl(0 0% 70%)" strokeWidth={0.2} />
            <text x={tx + (tw - 1) / 2} y={y + h / 2 + 2} textAnchor="middle" fill="hsl(0 0% 10%)" fontSize={num.length > 3 ? 3 : 3.5} fontFamily="JetBrains Mono" fontWeight="600">{num}</text>
          </g>
        );
      })}
      <text x={x + actualW / 2} y={y - 5} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="6" fontFamily="JetBrains Mono" fontWeight="600">{item.labelEn?.split(' - ')[0] || 'TB1'}</text>
      <text x={x + actualW / 2} y={y + h + 10} textAnchor="middle" fill="hsl(0 0% 35%)" fontSize="4" fontFamily="Arial, sans-serif" fontWeight="bold">WAGO 280</text>
    </g>
  );
};

// === SPEED CONTROLLER — Danfoss/ABB style speed reference panel ===
const SpeedCtrlSVG = ({ item, live }: { item: PanelItem; live: LiveState }) => {
  const x = item.x, y = item.y, w = item.w, h = item.h;
  const isRunning = live.isMoving;
  const freq = live.driveFreq;
  const speedPercent = (freq / 50) * 100;
  const { setDriveFreq } = useElevatorStore();
  const knobRef = useRef<SVGCircleElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const knobCx = x + 40;
  const knobCy = y + 74;
  const knobAngle = (freq / 50) * 270 - 135; // -135 to +135 degrees

  const handleKnobDrag = useCallback((e: React.MouseEvent | React.PointerEvent) => {
    if (!isDragging) return;
    const svg = (e.target as SVGElement).ownerSVGElement;
    if (!svg) return;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const svgPt = pt.matrixTransform(svg.getScreenCTM()?.inverse());
    const dx = svgPt.x - knobCx;
    const dy = svgPt.y - knobCy;
    let angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90; // 0 = top
    if (angle < -180) angle += 360;
    if (angle > 180) angle -= 360;
    // Map -135..+135 to 0..50 Hz
    const clamped = Math.max(-135, Math.min(135, angle));
    const newFreq = ((clamped + 135) / 270) * 50;
    setDriveFreq(newFreq);
  }, [isDragging, knobCx, knobCy, setDriveFreq]);

  const handleUp = (e: React.MouseEvent) => {
    e.stopPropagation();
    setDriveFreq(Math.min(50, freq + 5));
  };
  const handleDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    setDriveFreq(Math.max(0, freq - 5));
  };

  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={4} fill="url(#drive-body)" stroke={isRunning ? 'hsl(142 60% 35%)' : 'hsl(200 5% 25%)'} strokeWidth={1.2} />
      <rect x={x + 1} y={y + 1} width={w - 2} height={2} rx={1} fill="hsl(200 5% 30%)" opacity={0.4} />
      {/* Brand */}
      <rect x={x + 6} y={y + 6} width={w - 12} height={12} rx={2} fill="hsl(0 70% 42%)" />
      <text x={x + w / 2} y={y + 15} textAnchor="middle" fill="hsl(0 0% 95%)" fontSize="6" fontFamily="Arial, sans-serif" fontWeight="bold">ABB ACS355</text>
      {/* Speed bar display */}
      <rect x={x + 10} y={y + 26} width={w - 20} height={30} rx={3} fill="hsl(220 30% 5%)" stroke="hsl(200 8% 28%)" strokeWidth={0.6} />
      <text x={x + 18} y={y + 38} fill="hsl(200 30% 40%)" fontSize="5" fontFamily="JetBrains Mono">HIZ / SPEED</text>
      {/* Bar graph */}
      <rect x={x + 14} y={y + 42} width={w - 28} height={8} rx={2} fill="hsl(200 5% 10%)" />
      <motion.rect x={x + 14} y={y + 42} height={8} rx={2}
        animate={{ width: Math.max(0, (w - 28) * speedPercent / 100) }}
        fill={freq > 0 ? 'hsl(142 70% 45%)' : 'hsl(200 30% 30%)'} />
      <text x={x + w - 16} y={y + 49} textAnchor="end" fill="hsl(142 70% 55%)" fontSize="6" fontFamily="JetBrains Mono" fontWeight="bold">{freq.toFixed(1)}Hz</text>
      {/* Interactive Potentiometer knob */}
      <circle cx={knobCx} cy={knobCy} r={14} fill="hsl(200 5% 12%)" stroke={isDragging ? 'hsl(48 80% 50%)' : 'hsl(200 5% 35%)'} strokeWidth={isDragging ? 1.5 : 1} />
      {/* Tick marks around knob */}
      {Array.from({ length: 11 }).map((_, i) => {
        const tickAngle = (-135 + i * 27) * (Math.PI / 180);
        const inner = 15;
        const outer = 18;
        return (
          <line key={i}
            x1={knobCx + Math.sin(tickAngle) * inner} y1={knobCy - Math.cos(tickAngle) * inner}
            x2={knobCx + Math.sin(tickAngle) * outer} y2={knobCy - Math.cos(tickAngle) * outer}
            stroke="hsl(200 5% 40%)" strokeWidth={i % 5 === 0 ? 1 : 0.5} />
        );
      })}
      <circle ref={knobRef} cx={knobCx} cy={knobCy} r={10} fill="url(#screw-grad)"
        style={{ cursor: 'grab' }}
        onPointerDown={(e) => { setIsDragging(true); (e.target as SVGElement).setPointerCapture(e.pointerId); }}
        onPointerMove={handleKnobDrag}
        onPointerUp={(e) => { setIsDragging(false); (e.target as SVGElement).releasePointerCapture(e.pointerId); }}
      />
      <line
        x1={knobCx + Math.sin(knobAngle * Math.PI / 180) * 2}
        y1={knobCy - Math.cos(knobAngle * Math.PI / 180) * 2}
        x2={knobCx + Math.sin(knobAngle * Math.PI / 180) * 9}
        y2={knobCy - Math.cos(knobAngle * Math.PI / 180) * 9}
        stroke="hsl(0 70% 50%)" strokeWidth={1.5} strokeLinecap="round"
        pointerEvents="none" />
      <text x={knobCx} y={y + 95} textAnchor="middle" fill="hsl(0 0% 50%)" fontSize="4.5" fontFamily="JetBrains Mono">REF</text>
      {/* UP/DOWN buttons — interactive */}
      <g onClick={handleUp} style={{ cursor: 'pointer' }}>
        <rect x={x + 75} y={y + 64} width={24} height={14} rx={2} fill="hsl(200 5% 16%)" stroke="hsl(200 5% 30%)" strokeWidth={0.5} />
        <text x={x + 87} y={y + 74} textAnchor="middle" fill="hsl(0 0% 60%)" fontSize="8">▲</text>
      </g>
      <g onClick={handleDown} style={{ cursor: 'pointer' }}>
        <rect x={x + 105} y={y + 64} width={24} height={14} rx={2} fill="hsl(200 5% 16%)" stroke="hsl(200 5% 30%)" strokeWidth={0.5} />
        <text x={x + 117} y={y + 74} textAnchor="middle" fill="hsl(0 0% 60%)" fontSize="8">▼</text>
      </g>
      {/* Status LEDs */}
      {['RUN', 'REF', 'FLT'].map((l, i) => (
        <g key={l}>
          <motion.circle cx={x + 20 + i * 22} cy={y + h - 14} r={3}
            fill={l === 'RUN' && freq > 0 ? 'hsl(142 80% 50%)' : l === 'FLT' && live.hasFault ? 'hsl(0 80% 55%)' : l === 'REF' && freq > 0 ? 'hsl(50 80% 50%)' : 'hsl(200 5% 15%)'}
            animate={(l === 'RUN' && freq > 0) || (l === 'FLT' && live.hasFault) ? { opacity: [1, 0.2, 1] } : {}}
            transition={{ duration: 0.6, repeat: Infinity }}
          />
          <text x={x + 20 + i * 22} y={y + h - 6} textAnchor="middle" fill="hsl(0 0% 45%)" fontSize="4" fontFamily="JetBrains Mono">{l}</text>
        </g>
      ))}
      {/* Terminals */}
      {Array.from({ length: 6 }).map((_, i) => (
        <g key={i}>
          <rect x={x + 80 + i * 9} y={y + h - 16} width={7} height={8} rx={1} fill="url(#terminal-metal)" stroke="hsl(200 5% 35%)" strokeWidth={0.3} />
          <Screw cx={x + 83.5 + i * 9} cy={y + h - 12} r={1.8} />
        </g>
      ))}
      <text x={x + w / 2} y={y - 5} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="7" fontFamily="JetBrains Mono" fontWeight="bold">HIZ KONTROL</text>
      <text x={x + w / 2} y={y + h + 10} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="5" fontFamily="JetBrains Mono">{item.rating}</text>
    </g>
  );
};

// === CAR TOP INSPECTION STATION — Yellow industrial box ===
const CarTopSVG = ({ item, live }: { item: PanelItem; live: LiveState }) => {
  const x = item.x, y = item.y, w = item.w, h = item.h;
  const isFaulted = live.affectedComponents.includes(item.componentId || '');
  const { inspectionMode, toggleInspectionMode, inspectionMove, inspectionStop } = useElevatorStore();

  const handleUp = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (inspectionMode) {
      soundEngine.contactorPull();
      inspectionMove('up');
    }
  };

  const handleDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (inspectionMode) {
      soundEngine.contactorPull();
      inspectionMove('down');
    }
  };

  const handleStop = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (inspectionMode) {
      inspectionStop();
    }
  };

  const handleModeToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleInspectionMode();
  };

  return (
    <g>
      {/* Yellow industrial enclosure */}
      <rect x={x} y={y} width={w} height={h} rx={4} fill="hsl(48 85% 22%)" stroke={isFaulted ? 'hsl(var(--safety-red))' : inspectionMode ? 'hsl(48 90% 50%)' : 'hsl(48 70% 35%)'} strokeWidth={inspectionMode ? 2 : 1.5} />
      <rect x={x + 2} y={y + 2} width={w - 4} height={h - 4} rx={3} fill="hsl(48 80% 18%)" />
      {/* Warning stripe */}
      <rect x={x + 4} y={y + 5} width={w - 8} height={14} rx={2} fill="hsl(48 90% 50%)" />
      {[0, 1, 2, 3, 4, 5].map(i => (
        <rect key={i} x={x + 6 + i * 24} y={y + 5} width={12} height={14} fill="hsl(0 0% 10%)" opacity={0.6} />
      ))}
      <text x={x + w / 2} y={y + 15} textAnchor="middle" fill="hsl(0 0% 5%)" fontSize="5.5" fontFamily="Arial, sans-serif" fontWeight="bold">⚠ REVİZYON KUTUSU</text>
      {/* Key switch */}
      <circle cx={x + 30} cy={y + 36} r={8} fill="hsl(200 5% 12%)" stroke="hsl(200 5% 40%)" strokeWidth={1} />
      <circle cx={x + 30} cy={y + 36} r={5} fill="url(#screw-grad)" />
      <rect x={x + 29} y={y + 28} width={2} height={8} rx={0.5} fill="hsl(200 5% 25%)" transform={inspectionMode ? `rotate(90, ${x + 30}, ${y + 36})` : ''} />
      <text x={x + 30} y={y + 50} textAnchor="middle" fill="hsl(48 80% 50%)" fontSize="4" fontFamily="JetBrains Mono">ANAHTAR</text>
      {/* UP button - green, interactive */}
      <g onClick={handleUp} style={{ cursor: inspectionMode ? 'pointer' : 'not-allowed' }} opacity={inspectionMode ? 1 : 0.5}>
        <circle cx={x + 70} cy={y + 36} r={10} fill="hsl(142 50% 20%)" stroke={inspectionMode ? 'hsl(142 60% 50%)' : 'hsl(142 50% 40%)'} strokeWidth={1} />
        <circle cx={x + 70} cy={y + 36} r={7} fill={inspectionMode ? 'hsl(142 70% 45%)' : 'hsl(142 60% 35%)'} />
        <text x={x + 70} y={y + 39} textAnchor="middle" fill="hsl(0 0% 95%)" fontSize="8" fontWeight="bold">▲</text>
      </g>
      <text x={x + 70} y={y + 52} textAnchor="middle" fill="hsl(48 80% 50%)" fontSize="4" fontFamily="JetBrains Mono">YUKARI</text>
      {/* DOWN button - green, interactive */}
      <g onClick={handleDown} style={{ cursor: inspectionMode ? 'pointer' : 'not-allowed' }} opacity={inspectionMode ? 1 : 0.5}>
        <circle cx={x + 100} cy={y + 36} r={10} fill="hsl(142 50% 20%)" stroke={inspectionMode ? 'hsl(142 60% 50%)' : 'hsl(142 50% 40%)'} strokeWidth={1} />
        <circle cx={x + 100} cy={y + 36} r={7} fill={inspectionMode ? 'hsl(142 70% 45%)' : 'hsl(142 60% 35%)'} />
        <text x={x + 100} y={y + 39} textAnchor="middle" fill="hsl(0 0% 95%)" fontSize="8" fontWeight="bold">▼</text>
      </g>
      <text x={x + 100} y={y + 52} textAnchor="middle" fill="hsl(48 80% 50%)" fontSize="4" fontFamily="JetBrains Mono">AŞAĞI</text>
      {/* STOP button - red mushroom, interactive */}
      <g onClick={handleStop} style={{ cursor: 'pointer' }}>
        <circle cx={x + 135} cy={y + 36} r={12} fill="hsl(0 60% 25%)" stroke="hsl(0 50% 40%)" strokeWidth={1.5} />
        <circle cx={x + 135} cy={y + 36} r={9} fill="hsl(0 70% 45%)" />
        <motion.circle cx={x + 135} cy={y + 36} r={9} fill="hsl(0 70% 45%)"
          animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 2, repeat: Infinity }} />
        <text x={x + 135} y={y + 39} textAnchor="middle" fill="hsl(0 0% 95%)" fontSize="5" fontWeight="bold">STOP</text>
      </g>
      <text x={x + 135} y={y + 52} textAnchor="middle" fill="hsl(0 70% 55%)" fontSize="3.5" fontFamily="JetBrains Mono">ACİL</text>
      {/* Inspection/Normal switch — clickable toggle */}
      <g onClick={handleModeToggle} style={{ cursor: 'pointer' }}>
        <rect x={x + 8} y={y + 60} width={w - 16} height={18} rx={2} fill="hsl(200 5% 8%)" stroke="hsl(200 5% 25%)" strokeWidth={0.5} />
        <rect x={x + 10} y={y + 62} width={(w - 20) / 2} height={14} rx={2} fill={inspectionMode ? 'hsl(200 5% 12%)' : 'hsl(142 50% 30%)'} />
        <rect x={x + 10 + (w - 20) / 2} y={y + 62} width={(w - 20) / 2} height={14} rx={2} fill={inspectionMode ? 'hsl(48 80% 40%)' : 'hsl(200 5% 12%)'} />
        <text x={x + 10 + (w - 20) / 4} y={y + 72} textAnchor="middle" fill="hsl(0 0% 80%)" fontSize="4.5" fontFamily="JetBrains Mono">NORMAL</text>
        <text x={x + 10 + 3 * (w - 20) / 4} y={y + 72} textAnchor="middle" fill="hsl(0 0% 80%)" fontSize="4.5" fontFamily="JetBrains Mono">REVİZYON</text>
      </g>
      {/* Cable gland at bottom */}
      {[0, 1, 2].map(i => (
        <g key={i}>
          <circle cx={x + 30 + i * 45} cy={y + h - 10} r={6} fill="hsl(200 5% 18%)" stroke="hsl(200 5% 35%)" strokeWidth={0.8} />
          <circle cx={x + 30 + i * 45} cy={y + h - 10} r={3.5} fill="hsl(200 5% 10%)" />
        </g>
      ))}
      {/* Mode indicator label */}
      <text x={x + w / 2} y={y - 5} textAnchor="middle" fill={inspectionMode ? 'hsl(48 90% 60%)' : 'hsl(48 80% 55%)'} fontSize="7" fontFamily="JetBrains Mono" fontWeight="bold">
        {inspectionMode ? '🔧 REVİZYON MODU' : 'REVİZYON KUTUSU'}
      </text>
      <text x={x + w / 2} y={y + h + 10} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="5" fontFamily="JetBrains Mono">{item.rating}</text>
    </g>
  );
};

// === DOOR CONTROLLER CARD — VVVF Door Controller ===
const DoorCardSVG = ({ item, live }: { item: PanelItem; live: LiveState }) => {
  const x = item.x, y = item.y, w = item.w, h = item.h;
  const isFaulted = live.affectedComponents.includes(item.componentId || '');
  const { elevatorStatus, toggleDoor } = useElevatorStore();
  const doorState = elevatorStatus.doorState;
  const isOpening = doorState === 'opening' || doorState === 'open';
  const isClosing = doorState === 'closing' || doorState === 'closed';
  const doorMoving = doorState === 'opening' || doorState === 'closing';

  const handleDoorToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleDoor();
  };

  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={3} fill="url(#plc-body)" stroke={isFaulted ? 'hsl(var(--safety-red))' : 'hsl(var(--accent) / 0.3)'} strokeWidth={isFaulted ? 2 : 1} />
      <rect x={x + 1} y={y + 1} width={w - 2} height={2} rx={1} fill="hsl(200 5% 28%)" opacity={0.3} />
      {/* Brand */}
      <rect x={x + 4} y={y + 5} width={w - 8} height={12} rx={2} fill="hsl(200 60% 30%)" />
      <text x={x + w / 2} y={y + 14} textAnchor="middle" fill="hsl(0 0% 95%)" fontSize="5" fontFamily="Arial, sans-serif" fontWeight="bold">WITTUR SELCOM</text>
      {/* PCB trace lines */}
      {[0, 1, 2, 3].map(i => (
        <line key={i} x1={x + 8} y1={y + 24 + i * 6} x2={x + w - 8} y2={y + 24 + i * 6} stroke="hsl(142 40% 25%)" strokeWidth={0.3} opacity={0.5} />
      ))}
      {/* IC chips */}
      <rect x={x + 12} y={y + 22} width={20} height={12} rx={1} fill="hsl(220 10% 8%)" stroke="hsl(200 5% 25%)" strokeWidth={0.4} />
      <text x={x + 22} y={y + 30} textAnchor="middle" fill="hsl(0 0% 40%)" fontSize="3.5" fontFamily="JetBrains Mono">MCU</text>
      <rect x={x + 40} y={y + 22} width={16} height={12} rx={1} fill="hsl(220 10% 8%)" stroke="hsl(200 5% 25%)" strokeWidth={0.4} />
      <text x={x + 48} y={y + 30} textAnchor="middle" fill="hsl(0 0% 40%)" fontSize="3.5" fontFamily="JetBrains Mono">DRV</text>
      {/* Capacitors */}
      {[0, 1].map(i => (
        <g key={i}>
          <circle cx={x + w - 25 + i * 14} cy={y + 30} r={5} fill="hsl(220 15% 12%)" stroke="hsl(200 5% 35%)" strokeWidth={0.5} />
          <text x={x + w - 25 + i * 14} y={y + 32} textAnchor="middle" fill="hsl(200 5% 40%)" fontSize="3" fontFamily="JetBrains Mono">C{i + 1}</text>
        </g>
      ))}
      {/* LCD mini display — shows door state */}
      <rect x={x + 8} y={y + 42} width={w - 16} height={22} rx={2} fill="hsl(220 30% 5%)" stroke="hsl(200 8% 25%)" strokeWidth={0.5} />
      <text x={x + w / 2} y={y + 53} textAnchor="middle" fill={isFaulted ? 'hsl(0 80% 55%)' : doorMoving ? 'hsl(48 90% 55%)' : 'hsl(142 70% 50%)'} fontSize="7" fontFamily="JetBrains Mono" fontWeight="bold">
        {isFaulted ? 'E-03' : doorState === 'opening' ? 'OPENING' : doorState === 'closing' ? 'CLOSING' : doorState === 'open' ? 'OPEN' : 'CLOSED'}
      </text>
      <text x={x + w / 2} y={y + 61} textAnchor="middle" fill="hsl(200 30% 40%)" fontSize="4" fontFamily="JetBrains Mono">
        {isFaulted ? 'DOOR FAULT' : 'DOOR CTRL'}
      </text>
      {/* Door open/close buttons */}
      <g onClick={handleDoorToggle} style={{ cursor: 'pointer' }}>
        <rect x={x + 8} y={y + 66} width={w - 16} height={10} rx={2} fill="hsl(200 10% 15%)" stroke="hsl(200 10% 30%)" strokeWidth={0.5} />
        <text x={x + w / 2} y={y + 73} textAnchor="middle" fill="hsl(48 80% 60%)" fontSize="4.5" fontFamily="JetBrains Mono" fontWeight="bold">
          {isOpening ? '◁▷ KAPAT' : '▷◁ AÇ'}
        </text>
      </g>
      {/* DIP switches */}
      <rect x={x + 8} y={y + 80} width={40} height={8} rx={1} fill="hsl(0 60% 30%)" stroke="hsl(0 40% 40%)" strokeWidth={0.4} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map(i => (
        <rect key={i} x={x + 10 + i * 4.5} y={y + 81.5} width={3} height={i % 3 === 0 ? 2.5 : 5} rx={0.5} fill="hsl(0 0% 90%)" />
      ))}
      {/* Status LEDs — OPN and CLS now driven by door state */}
      {['PWR', 'OPN', 'CLS', 'ERR'].map((l, i) => {
        const isOn = l === 'PWR'
          || (l === 'ERR' && isFaulted)
          || (l === 'OPN' && isOpening)
          || (l === 'CLS' && (doorState === 'closing'));
        const color = l === 'PWR' ? 'hsl(142 80% 50%)'
          : l === 'ERR' ? 'hsl(0 80% 55%)'
          : l === 'OPN' ? 'hsl(50 80% 50%)'
          : l === 'CLS' ? 'hsl(200 70% 50%)'
          : 'hsl(200 5% 15%)';
        const shouldBlink = (l === 'OPN' && doorState === 'opening') || (l === 'CLS' && doorState === 'closing') || (l === 'ERR' && isFaulted);
        return (
          <g key={l}>
            <motion.rect x={x + 58 + i * 18} y={y + 82} width={4} height={3} rx={0.5}
              fill={isOn ? color : 'hsl(200 5% 12%)'}
              animate={shouldBlink ? { opacity: [1, 0.2, 1] } : {}}
              transition={shouldBlink ? { duration: 0.4, repeat: Infinity } : {}}
            />
            {/* LED glow */}
            {isOn && (
              <motion.rect x={x + 56 + i * 18} y={y + 80} width={8} height={7} rx={1}
                fill={color} opacity={0.15}
                animate={shouldBlink ? { opacity: [0.2, 0.05, 0.2] } : {}}
                transition={shouldBlink ? { duration: 0.4, repeat: Infinity } : {}}
              />
            )}
            <text x={x + 60 + i * 18} y={y + 94} textAnchor="middle" fill="hsl(0 0% 40%)" fontSize="3" fontFamily="JetBrains Mono">{l}</text>
          </g>
        );
      })}
      {/* Connector strips */}
      {Array.from({ length: 8 }).map((_, i) => (
        <g key={i}>
          <rect x={x + 6 + i * 16} y={y + h - 16} width={12} height={10} rx={1} fill="url(#terminal-metal)" stroke="hsl(200 5% 35%)" strokeWidth={0.3} />
          <Screw cx={x + 12 + i * 16} cy={y + h - 11} r={2} />
        </g>
      ))}
      <text x={x + w / 2} y={y - 5} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="7" fontFamily="JetBrains Mono" fontWeight="bold">KAPI KARTI</text>
      <text x={x + w / 2} y={y + h + 10} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="5" fontFamily="JetBrains Mono">{item.rating}</text>
    </g>
  );
};

// === ARKEL / STEP / DMG MAIN BOARD — Dynamic based on boardModel ===
const ArkelBoardSVG = ({ item, live }: { item: PanelItem; live: LiveState }) => {
  const x = item.x, y = item.y, w = item.w, h = item.h;
  const isFaulted = live.affectedComponents.includes(item.componentId || '');
  const floor = useElevatorStore(s => s.elevatorStatus.floor);
  const boardId = item.boardModel || 'arl-200s';

  // Board-specific config
  const isArcode = boardId === 'arcode';
  const isArl300 = boardId === 'arl-300';
  const isStep = boardId === 'step-220';
  const isDMG = boardId === 'dmg-frig';
  const brandName = isStep ? 'STEP' : isDMG ? 'DMG' : 'ARKEL';
  const modelName = isArcode ? 'ARCODE' : isArl300 ? 'ARL-300' : isStep ? 'SM-220' : isDMG ? 'DMG-200' : 'ARL-200S';
  const pcbColor = isArcode ? 'hsl(200 50% 20%)' : isStep ? 'hsl(120 30% 18%)' : isDMG ? 'hsl(30 30% 18%)' : 'hsl(210 60% 18%)';
  const brandBarColor = isArcode ? 'hsl(200 70% 35%)' : isStep ? 'hsl(120 50% 30%)' : isDMG ? 'hsl(25 70% 35%)' : 'hsl(210 60% 28%)';

  const topTerminals = isArcode ? ['10A', '120', '130', '140', '150', '160', '10B'] 
    : isArl300 ? ['10A', '120', '130', '140', '150', '10B']
    : isStep ? ['L1', 'L2', 'N', '24V', '0V']
    : isDMG ? ['P1', 'P2', 'P3', 'N', '0V']
    : ['10A', '120', '130', '140', '10B'];
  
  const leds = isArcode ? ['RU1', 'RU2', 'RH', 'RF', 'RP', 'STO1', 'STO2', 'CAN']
    : isArl300 ? ['RU1', 'RU2', 'RH', 'RF', 'RP', 'RKL', 'RLIR', 'CAN']
    : isStep ? ['UP', 'DN', 'RUN', 'BRK', 'SFT', 'ERR']
    : isDMG ? ['U', 'D', 'R', 'B', 'S', 'F']
    : ['RU1', 'RU2', 'RH', 'RF', 'RP', 'RKL', 'RLIR'];

  const bottomTerminals = isArcode ? ['VAT', '818', '817', 'I42', 'DEP', 'YAN', 'S00', 'S01', '804', '805', 'USB']
    : isArl300 ? ['VAT', '818', '817', 'I42', 'DEP', 'YAN', 'S00', 'S01', '804', '805']
    : isStep ? ['D01', 'D02', 'D03', 'D04', 'D05', 'D06', 'D07', 'D08']
    : isDMG ? ['I1', 'I2', 'I3', 'I4', 'I5', 'O1', 'O2', 'O3']
    : ['VAT', '818', '817', 'I42', 'DEP', 'YAN', 'S00', 'S01', '804'];

  const flatCables = isArcode ? ['XK1', 'XK2', 'XK3', 'XK4'] 
    : isArl300 ? ['XK1', 'XK2', 'XK3']
    : isStep ? ['CN1', 'CN2']
    : isDMG ? ['J1', 'J2']
    : ['XK1', 'XK3'];

  const sideRelays = isArcode ? ['RSD', 'R12', 'R32', 'R31', 'R41', 'R51', '100']
    : isArl300 ? ['RSD', 'R12', 'R32', 'R31', 'R41', '100']
    : isStep ? ['K1', 'K2', 'K3', '24V']
    : isDMG ? ['RL1', 'RL2', 'RL3', 'RL4']
    : ['RSD', 'R12', 'R32', 'R31', '100'];

  const potCount = isArcode ? 2 : isArl300 ? 6 : isStep ? 3 : isDMG ? 3 : 4;
  const hasLCD = true;
  const has7Seg = !isDMG || true; // all have 7-seg

  const topTermW = Math.min(24, (w - 20) / topTerminals.length);
  const botTermW = Math.min(14, (w - 8) / bottomTerminals.length);

  return (
    <g>
      {/* Metal enclosure frame */}
      <rect x={x - 3} y={y - 3} width={w + 6} height={h + 6} rx={2} fill="hsl(200 5% 50%)" stroke="hsl(200 5% 60%)" strokeWidth={1} />
      {/* PCB board */}
      <rect x={x} y={y} width={w} height={h} rx={2} fill={pcbColor} stroke="hsl(210 40% 30%)" strokeWidth={0.8} />
      {/* Transparent acrylic cover effect */}
      <rect x={x + 1} y={y + 1} width={w - 2} height={h - 2} rx={2} fill="hsl(210 30% 40%)" opacity={0.08} />
      {/* Brand and model */}
      <text x={x + 14} y={y + 16} fill="hsl(0 0% 95%)" fontSize="10" fontFamily="Arial, sans-serif" fontWeight="bold">{brandName}</text>
      <text x={x + 65} y={y + 16} fill="hsl(0 0% 90%)" fontSize="12" fontFamily="Arial, sans-serif" fontWeight="bold">{modelName}</text>
      <text x={x + w - 8} y={y + 12} textAnchor="end" fill="hsl(0 0% 70%)" fontSize="7">CE</text>
      {/* Top terminal row */}
      {topTerminals.map((num, i) => (
        <g key={num}>
          <rect x={x + 6 + i * topTermW} y={y + 22} width={topTermW - 4} height={10} rx={1} fill="hsl(50 70% 40%)" stroke="hsl(50 50% 50%)" strokeWidth={0.4} />
          <Screw cx={x + 6 + i * topTermW + (topTermW - 4) / 2} cy={y + 27} r={2.5} />
          <text x={x + 6 + i * topTermW + (topTermW - 4) / 2} y={y + 38} textAnchor="middle" fill="hsl(0 0% 75%)" fontSize="3.5" fontFamily="JetBrains Mono">{num}</text>
        </g>
      ))}
      {/* Relay indicator LEDs */}
      {leds.map((label, i) => {
        const ledOn = label === 'RU1' || label === 'UP' || label === 'U' ? live.direction === 'up'
          : label === 'RU2' || label === 'DN' || label === 'D' ? live.direction === 'down'
          : label === 'RH' || label === 'RUN' || label === 'R' ? live.isMoving
          : label === 'RF' || label === 'BRK' || label === 'B' ? live.brakeOpen
          : label === 'RP' || label === 'SFT' || label === 'S' ? live.contactorPulled
          : label === 'RKL' || label === 'STO1' || label === 'STO2' ? live.safetyChainOk
          : label === 'ERR' || label === 'F' ? isFaulted
          : label === 'CAN' ? !isFaulted
          : true;
        const ledColor = (label === 'ERR' || label === 'F') && isFaulted ? 'hsl(0 80% 50%)' : ledOn ? 'hsl(142 80% 50%)' : 'hsl(200 5% 12%)';
        const ledSpacing = Math.min(16, (w - 16) / leds.length);
        return (
          <g key={label}>
            <text x={x + 8 + i * ledSpacing} y={y + 50} textAnchor="middle" fill="hsl(0 0% 60%)" fontSize="3" fontFamily="JetBrains Mono">{label}</text>
            <motion.rect x={x + 5 + i * ledSpacing} y={y + 52} width={6} height={3} rx={0.5}
              fill={ledColor}
              animate={ledOn && live.isMoving ? { opacity: [1, 0.3, 1] } : {}}
              transition={{ duration: 0.3 + i * 0.05, repeat: Infinity }}
            />
          </g>
        );
      })}
      {/* 7-segment floor display (red) */}
      {has7Seg && (
        <>
          <rect x={x + 8} y={y + 60} width={35} height={28} rx={2} fill="hsl(0 0% 3%)" stroke="hsl(0 0% 20%)" strokeWidth={0.5} />
          <motion.text x={x + 25} y={y + 82} textAnchor="middle" fill="hsl(0 85% 55%)" fontSize="18" fontFamily="JetBrains Mono" fontWeight="bold"
            animate={isFaulted ? { opacity: [1, 0, 1] } : {}}
            transition={isFaulted ? { duration: 0.5, repeat: Infinity } : {}}
          >
            {isFaulted ? 'E4' : floor}
          </motion.text>
        </>
      )}
      {/* LCD display */}
      {hasLCD && (
        <>
          <rect x={x + 50} y={y + 60} width={70} height={28} rx={2}
            fill={isArcode ? 'hsl(220 20% 6%)' : 'hsl(80 30% 8%)'}
            stroke={isArcode ? 'hsl(220 30% 25%)' : 'hsl(80 20% 25%)'} strokeWidth={0.5} />
          <text x={x + 55} y={y + 73}
            fill={isArcode ? 'hsl(200 90% 60%)' : 'hsl(80 90% 55%)'}
            fontSize="5.5" fontFamily="JetBrains Mono" fontWeight="bold">
            {isFaulted ? 'ARIZA TESPIT' : isArcode ? 'ARCODE READY' : 'KAYIT BEKLENIYOR'}
          </text>
          <text x={x + 55} y={y + 83}
            fill={isArcode ? 'hsl(200 70% 45%)' : 'hsl(80 70% 45%)'}
            fontSize="5" fontFamily="JetBrains Mono">
            {isFaulted ? `HATA: ${live.faultName.substring(0, 14)}` : `DURAK: ${floor}  100:220`}
          </text>
        </>
      )}
      {/* Potentiometers */}
      {Array.from({ length: potCount }).map((_, i) => (
        <g key={`pot-${i}`}>
          <circle cx={x + w - 25} cy={y + 65 + i * 12} r={4} fill="hsl(0 0% 88%)" stroke="hsl(0 0% 60%)" strokeWidth={0.5} />
          <line x1={x + w - 25} y1={y + 63 + i * 12} x2={x + w - 25} y2={y + 61 + i * 12} stroke="hsl(0 0% 30%)" strokeWidth={0.8} />
        </g>
      ))}
      {/* Right side relay labels */}
      {sideRelays.map((label, i) => (
        <g key={label}>
          <rect x={x + w - 16} y={y + 22 + i * 14} width={12} height={10} rx={1} fill={brandBarColor} stroke="hsl(210 40% 35%)" strokeWidth={0.4} />
          <text x={x + w - 10} y={y + 29 + i * 14} textAnchor="middle" fill="hsl(0 0% 65%)" fontSize="3.5" fontFamily="JetBrains Mono">{label}</text>
        </g>
      ))}
      {/* Lower LED indicators */}
      {Array.from({ length: 8 }).map((_, i) => {
        const on = i < 4 ? live.safetyChainOk : live.isMoving;
        return (
          <motion.circle key={i} cx={x + 12 + i * 12} cy={y + h - 30} r={2}
            fill={isFaulted && i > 5 ? 'hsl(0 80% 50%)' : on ? 'hsl(142 80% 50%)' : 'hsl(200 5% 12%)'}
          />
        );
      })}
      {/* Bottom connectors */}
      {bottomTerminals.map((label, i) => (
        <g key={label}>
          <rect x={x + 4 + i * botTermW} y={y + h - 18} width={botTermW - 2} height={8} rx={0.5} fill="hsl(142 40% 25%)" stroke="hsl(142 30% 40%)" strokeWidth={0.3} />
          <text x={x + 4 + i * botTermW + (botTermW - 2) / 2} y={y + h - 6} textAnchor="middle" fill="hsl(0 0% 55%)" fontSize="2.5" fontFamily="JetBrains Mono">{label}</text>
        </g>
      ))}
      {/* Flat cable connectors */}
      {flatCables.map((cable, i) => (
        <g key={cable}>
          <rect x={x + 10 + i * 35} y={y + h - 25} width={22} height={5} rx={1} fill="hsl(200 5% 15%)" stroke="hsl(200 5% 30%)" strokeWidth={0.4} />
          <text x={x + 21 + i * 35} y={y + h - 27} textAnchor="middle" fill="hsl(0 0% 50%)" fontSize="3.5" fontFamily="JetBrains Mono">{cable}</text>
        </g>
      ))}
      {/* ARCODE USB port */}
      {isArcode && (
        <g>
          <rect x={x + w - 30} y={y + h - 25} width={14} height={7} rx={1} fill="hsl(200 5% 8%)" stroke="hsl(200 5% 35%)" strokeWidth={0.4} />
          <text x={x + w - 23} y={y + h - 27} textAnchor="middle" fill="hsl(0 0% 50%)" fontSize="3" fontFamily="JetBrains Mono">USB</text>
        </g>
      )}
      {/* Red LED (bottom right) */}
      <motion.circle cx={x + w - 12} cy={y + h - 18} r={3}
        fill={isFaulted ? 'hsl(0 80% 55%)' : 'hsl(0 30% 15%)'}
        animate={isFaulted ? { opacity: [1, 0.2, 1] } : {}}
        transition={isFaulted ? { duration: 0.4, repeat: Infinity } : {}}
      />
      {/* Vent slots at bottom */}
      {Array.from({ length: 8 }).map((_, i) => (
        <rect key={i} x={x + 6 + i * 16} y={y + h + 4} width={10} height={2} rx={0.5} fill="hsl(200 5% 50%)" opacity={0.5} />
      ))}
      {/* Label */}
      <text x={x + w / 2} y={y - 8} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="7" fontFamily="JetBrains Mono" fontWeight="bold">KUMANDA KARTI</text>
      {/* Side labels */}
      <rect x={x - 30} y={y + 30} width={25} height={14} rx={1} fill="hsl(48 80% 35%)" />
      <text x={x - 18} y={y + 40} textAnchor="middle" fill="hsl(0 0% 5%)" fontSize="5" fontFamily="JetBrains Mono" fontWeight="bold">FREN</text>
      <rect x={x - 30} y={y + h - 20} width={25} height={14} rx={1} fill="hsl(48 80% 35%)" />
      <text x={x - 18} y={y + h - 10} textAnchor="middle" fill="hsl(0 0% 5%)" fontSize="5" fontFamily="JetBrains Mono" fontWeight="bold">24V</text>
    </g>
  );
};

// === KBK/XK EXPANSION CARD — ARKEL KBK2/KBK3/XK style ===
const KBKCardSVG = ({ item }: { item: PanelItem }) => {
  const x = item.x, y = item.y, w = item.w, h = item.h;
  const cardName = item.id.toUpperCase();
  const terminals = item.terminalNumbers || ['X1', 'X2', 'X3', 'X4', 'X5', 'X6', 'X7', 'X8', 'X9', 'X10', 'X11', 'S2A', 'S2B'];

  return (
    <g>
      {/* Green PCB board */}
      <rect x={x} y={y} width={w} height={h} rx={2} fill="hsl(142 30% 22%)" stroke="hsl(142 25% 35%)" strokeWidth={0.8} />
      {/* Board brand label */}
      <text x={x + 8} y={y + 12} fill="hsl(0 0% 90%)" fontSize="5" fontFamily="Arial, sans-serif" fontWeight="bold">ARKEL</text>
      <text x={x + 40} y={y + 12} fill="hsl(0 0% 80%)" fontSize="5.5" fontFamily="JetBrains Mono" fontWeight="bold">{cardName}</text>
      {/* Mounting screw holes */}
      <Screw cx={x + 5} cy={y + 5} r={2} />
      <Screw cx={x + w - 5} cy={y + 5} r={2} />
      <Screw cx={x + w - 5} cy={y + h - 5} r={2} />
      {/* Flat cable connector (IDC header) */}
      <rect x={x + 8} y={y + 16} width={28} height={8} rx={1} fill="hsl(200 5% 12%)" stroke="hsl(200 5% 30%)" strokeWidth={0.5} />
      {/* Pin header row */}
      {Array.from({ length: 10 }).map((_, i) => (
        <rect key={i} x={x + 10 + i * 2.5} y={y + 18} width={1.5} height={4} fill="hsl(48 60% 50%)" />
      ))}
      {/* Terminal row - green Phoenix Contact style */}
      {terminals.map((label, i) => {
        const tw = Math.min(10, (w - 8) / terminals.length);
        const tx = x + 4 + i * tw;
        return (
          <g key={`${label}-${i}`}>
            <rect x={tx} y={y + h - 18} width={tw - 1} height={12} rx={0.5} fill="hsl(142 35% 28%)" stroke="hsl(142 30% 40%)" strokeWidth={0.3} />
            <Screw cx={tx + (tw - 1) / 2} cy={y + h - 12} r={1.5} />
            <text x={tx + (tw - 1) / 2} y={y + h - 2} textAnchor="middle" fill="hsl(0 0% 65%)" fontSize="2.8" fontFamily="JetBrains Mono">{label}</text>
          </g>
        );
      })}
      <text x={x + w / 2} y={y - 4} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="6" fontFamily="JetBrains Mono" fontWeight="600">{cardName}</text>
    </g>
  );
};

// === TIMER RELAY — Finder / Omron H3Y style ===
const TimerRelaySVG = ({ item }: { item: PanelItem }) => {
  const x = item.x, y = item.y, w = item.w, h = item.h;

  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={2} fill="url(#relay-body)" stroke="hsl(200 5% 30%)" strokeWidth={0.8} />
      {/* Finder orange brand bar */}
      <rect x={x + 3} y={y + 4} width={w - 6} height={10} rx={1.5} fill="hsl(25 80% 45%)" />
      <text x={x + w / 2} y={y + 12} textAnchor="middle" fill="hsl(0 0% 95%)" fontSize="4.5" fontFamily="Arial, sans-serif" fontWeight="bold">FINDER</text>
      {/* Time dial */}
      <circle cx={x + w / 2} cy={y + 30} r={10} fill="hsl(200 5% 10%)" stroke="hsl(200 5% 35%)" strokeWidth={0.8} />
      {/* Tick marks */}
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
        return <line key={i} x1={x + w / 2 + Math.cos(a) * 7.5} y1={y + 30 + Math.sin(a) * 7.5} x2={x + w / 2 + Math.cos(a) * 9.5} y2={y + 30 + Math.sin(a) * 9.5} stroke="hsl(0 0% 60%)" strokeWidth={0.4} />;
      })}
      <circle cx={x + w / 2} cy={y + 30} r={6} fill="url(#screw-grad)" />
      <line x1={x + w / 2} y1={y + 26} x2={x + w / 2} y2={y + 22} stroke="hsl(0 70% 50%)" strokeWidth={1} strokeLinecap="round" />
      {/* Scale labels */}
      <text x={x + w / 2} y={y + 46} textAnchor="middle" fill="hsl(0 0% 50%)" fontSize="4" fontFamily="JetBrains Mono">{item.rating || '0-30s'}</text>
      {/* Status LED */}
      <circle cx={x + w / 2} cy={y + h - 22} r={3} fill="hsl(142 60% 40%)" />
      {/* Bottom terminals */}
      {Array.from({ length: Math.max(2, Math.floor((w - 4) / 10)) }).map((_, i) => (
        <g key={i}>
          <rect x={x + 3 + i * 10} y={y + h - 12} width={8} height={7} rx={0.5} fill="url(#terminal-metal)" stroke="hsl(200 5% 35%)" strokeWidth={0.3} />
          <Screw cx={x + 7 + i * 10} cy={y + h - 8.5} r={1.5} />
        </g>
      ))}
      <text x={x + w / 2} y={y - 4} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="5.5" fontFamily="JetBrains Mono" fontWeight="600">{item.id.toUpperCase()}</text>
      <text x={x + w / 2} y={y + h + 10} textAnchor="middle" fill="hsl(0 0% 40%)" fontSize="4" fontFamily="JetBrains Mono">{item.label}</text>
    </g>
  );
};

// === DIODE / VARISTOR BLOCK ===
const DiodeBlockSVG = ({ item }: { item: PanelItem }) => {
  const x = item.x, y = item.y, w = item.w, h = item.h;
  const count = 3;

  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={1.5} fill="hsl(200 5% 12%)" stroke="hsl(200 5% 25%)" strokeWidth={0.6} />
      {/* Diode/varistor symbols */}
      {Array.from({ length: count }).map((_, i) => {
        const cx = x + 6 + i * ((w - 12) / (count - 1));
        return (
          <g key={i}>
            {/* Diode body */}
            <rect x={cx - 3} y={y + 4} width={6} height={10} rx={1} fill="hsl(220 10% 8%)" stroke="hsl(0 0% 35%)" strokeWidth={0.4} />
            {/* Band */}
            <rect x={cx - 3} y={y + 5} width={6} height={2} fill="hsl(0 0% 60%)" />
            {/* Leads */}
            <line x1={cx} y1={y + 14} x2={cx} y2={y + h - 8} stroke="hsl(var(--copper))" strokeWidth={0.5} />
            <line x1={cx} y1={y + 4} x2={cx} y2={y + 2} stroke="hsl(var(--copper))" strokeWidth={0.5} />
          </g>
        );
      })}
      {/* Label */}
      <text x={x + w / 2} y={y + h - 3} textAnchor="middle" fill="hsl(0 0% 55%)" fontSize="3.5" fontFamily="JetBrains Mono">{item.label}</text>
      <text x={x + w / 2} y={y - 3} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="4.5" fontFamily="JetBrains Mono" fontWeight="600">{item.id.toUpperCase()}</text>
    </g>
  );
};

// === PE GROUND BAR — Copper PE busbar ===
const PEBarSVG = ({ item }: { item: PanelItem }) => {
  const x = item.x, y = item.y, w = item.w, h = item.h;
  const termCount = Math.max(6, Math.floor(w / 18));
  return (
    <g>
      {/* Copper bar body */}
      <rect x={x} y={y} width={w} height={h} rx={1.5} fill="hsl(38 70% 42%)" stroke="hsl(38 50% 55%)" strokeWidth={1} />
      {/* Green-yellow stripe (PE identification) */}
      <rect x={x} y={y} width={w} height={4} rx={1.5} fill="hsl(90 60% 40%)" />
      {Array.from({ length: Math.floor(w / 12) }).map((_, i) => (
        <rect key={i} x={x + 2 + i * 12} y={y} width={6} height={4} fill="hsl(48 80% 55%)" />
      ))}
      {/* Terminal screws */}
      {Array.from({ length: termCount }).map((_, i) => {
        const tx = x + 8 + i * ((w - 16) / (termCount - 1));
        return (
          <g key={i}>
            <circle cx={tx} cy={y + h / 2 + 2} r={3.5} fill="url(#screw-grad)" stroke="hsl(38 40% 30%)" strokeWidth={0.5} />
            <line x1={tx - 2} y1={y + h / 2 + 2} x2={tx + 2} y2={y + h / 2 + 2} stroke="hsl(0 0% 30%)" strokeWidth={0.8} />
          </g>
        );
      })}
      {/* Label */}
      <text x={x + w / 2} y={y - 4} textAnchor="middle" fill="hsl(90 60% 50%)" fontSize="6" fontFamily="JetBrains Mono" fontWeight="bold">PE</text>
      <text x={x + w / 2} y={y + h + 10} textAnchor="middle" fill="hsl(0 0% 45%)" fontSize="4" fontFamily="JetBrains Mono">{item.label}</text>
    </g>
  );
};

// === ENCODER CARD — Incremental/Absolute encoder interface ===
const EncoderCardSVG = ({ item, live }: { item: PanelItem; live: LiveState }) => {
  const x = item.x, y = item.y, w = item.w, h = item.h;
  const isActive = live.isMoving;
  return (
    <g>
      {/* PCB board */}
      <rect x={x} y={y} width={w} height={h} rx={2} fill="hsl(200 30% 18%)" stroke="hsl(200 25% 30%)" strokeWidth={0.8} />
      {/* Brand label */}
      <text x={x + 8} y={y + 12} fill="hsl(0 0% 85%)" fontSize="4.5" fontFamily="Arial" fontWeight="bold">ENCODER</text>
      <text x={x + w - 8} y={y + 12} textAnchor="end" fill="hsl(200 60% 60%)" fontSize="3.5" fontFamily="JetBrains Mono">{item.rating || 'HTL 5V'}</text>
      {/* Encoder disc symbol */}
      <circle cx={x + w / 2} cy={y + 32} r={12} fill="none" stroke="hsl(200 30% 40%)" strokeWidth={0.6} />
      <circle cx={x + w / 2} cy={y + 32} r={8} fill="none" stroke="hsl(200 30% 35%)" strokeWidth={0.5} strokeDasharray="2 2" />
      <circle cx={x + w / 2} cy={y + 32} r={3} fill="hsl(200 20% 25%)" stroke="hsl(200 30% 45%)" strokeWidth={0.5} />
      {/* Slot marks */}
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <line key={i} x1={x + w / 2 + Math.cos(a) * 8.5} y1={y + 32 + Math.sin(a) * 8.5} x2={x + w / 2 + Math.cos(a) * 11.5} y2={y + 32 + Math.sin(a) * 11.5} stroke="hsl(200 30% 45%)" strokeWidth={0.5} />;
      })}
      {/* A/B/Z signal LEDs */}
      {['A', 'B', 'Z'].map((ch, i) => (
        <g key={ch}>
          <motion.circle cx={x + 10 + i * 14} cy={y + h - 25} r={2.5}
            fill={isActive ? `hsl(${142 + i * 30} 70% 50%)` : 'hsl(200 5% 15%)'}
            animate={isActive ? { opacity: [1, 0.3, 1] } : {}}
            transition={isActive ? { duration: 0.15 + i * 0.05, repeat: Infinity } : {}}
          />
          <text x={x + 10 + i * 14} y={y + h - 18} textAnchor="middle" fill="hsl(0 0% 60%)" fontSize="3.5" fontFamily="JetBrains Mono">{ch}</text>
        </g>
      ))}
      {/* Connector terminals */}
      {['A+', 'A-', 'B+', 'B-', 'Z', '5V', 'GND'].map((label, i) => {
        const tw = (w - 6) / 7;
        return (
          <g key={label}>
            <rect x={x + 3 + i * tw} y={y + h - 12} width={tw - 1} height={8} rx={0.5} fill="hsl(200 20% 25%)" stroke="hsl(200 20% 40%)" strokeWidth={0.3} />
            <text x={x + 3 + i * tw + (tw - 1) / 2} y={y + h - 1} textAnchor="middle" fill="hsl(0 0% 55%)" fontSize="2.2" fontFamily="JetBrains Mono">{label}</text>
          </g>
        );
      })}
      <Screw cx={x + 5} cy={y + 5} r={2} />
      <Screw cx={x + w - 5} cy={y + 5} r={2} />
      <text x={x + w / 2} y={y - 5} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="5.5" fontFamily="JetBrains Mono" fontWeight="600">ENCODER</text>
      <text x={x + w / 2} y={y + h + 10} textAnchor="middle" fill="hsl(0 0% 40%)" fontSize="4" fontFamily="JetBrains Mono">{item.label}</text>
    </g>
  );
};

// === UPS — Emergency power supply ===
const UPSSvg = ({ item, live }: { item: PanelItem; live: LiveState }) => {
  const x = item.x, y = item.y, w = item.w, h = item.h;
  return (
    <g>
      {/* Main body */}
      <rect x={x} y={y} width={w} height={h} rx={3} fill="hsl(200 5% 14%)" stroke="hsl(200 5% 28%)" strokeWidth={1} />
      {/* Brand area */}
      <rect x={x + 4} y={y + 4} width={w - 8} height={14} rx={2} fill="hsl(210 60% 25%)" />
      <text x={x + w / 2} y={y + 14} textAnchor="middle" fill="hsl(0 0% 95%)" fontSize="5" fontFamily="Arial" fontWeight="bold">UPS</text>
      {/* Battery indicator */}
      <rect x={x + 8} y={y + 24} width={w - 16} height={18} rx={2} fill="hsl(200 5% 8%)" stroke="hsl(200 5% 25%)" strokeWidth={0.5} />
      {/* Battery bars */}
      {Array.from({ length: 4 }).map((_, i) => (
        <rect key={i} x={x + 11 + i * ((w - 24) / 4)} y={y + 27} width={(w - 28) / 4} height={12} rx={1}
          fill={i < 3 ? 'hsl(142 60% 40%)' : 'hsl(142 30% 25%)'}
        />
      ))}
      {/* Status LEDs */}
      <motion.circle cx={x + 12} cy={y + 48} r={2.5} fill="hsl(142 70% 45%)" />
      <text x={x + 18} y={y + 50} fill="hsl(0 0% 55%)" fontSize="3" fontFamily="JetBrains Mono">MAINS</text>
      <motion.circle cx={x + 12} cy={y + 56} r={2.5} fill={live.safetyChainOk ? 'hsl(142 70% 45%)' : 'hsl(48 80% 50%)'} />
      <text x={x + 18} y={y + 58} fill="hsl(0 0% 55%)" fontSize="3" fontFamily="JetBrains Mono">BATT</text>
      <motion.circle cx={x + 12} cy={y + 64} r={2.5} fill="hsl(200 5% 20%)" />
      <text x={x + 18} y={y + 66} fill="hsl(0 0% 55%)" fontSize="3" fontFamily="JetBrains Mono">FAULT</text>
      {/* Rating */}
      <text x={x + w / 2} y={y + h - 18} textAnchor="middle" fill="hsl(0 0% 50%)" fontSize="3.5" fontFamily="JetBrains Mono">{item.rating || '24V/7Ah'}</text>
      {/* Bottom terminals */}
      {['AC IN', 'AC OUT', 'BATT+', 'BATT-'].map((label, i) => (
        <g key={label}>
          <rect x={x + 4 + i * ((w - 8) / 4)} y={y + h - 12} width={(w - 12) / 4} height={8} rx={0.5} fill="url(#terminal-metal)" stroke="hsl(200 5% 35%)" strokeWidth={0.3} />
          <text x={x + 4 + i * ((w - 8) / 4) + ((w - 12) / 4) / 2} y={y + h - 1} textAnchor="middle" fill="hsl(0 0% 55%)" fontSize="2.2" fontFamily="JetBrains Mono">{label}</text>
        </g>
      ))}
      <Screw cx={x + 5} cy={y + 5} r={2} />
      <Screw cx={x + w - 5} cy={y + 5} r={2} />
      <text x={x + w / 2} y={y - 5} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="5.5" fontFamily="JetBrains Mono" fontWeight="600">UPS</text>
      <text x={x + w / 2} y={y + h + 10} textAnchor="middle" fill="hsl(0 0% 40%)" fontSize="4" fontFamily="JetBrains Mono">{item.label}</text>
    </g>
  );
};

// === THERMISTOR RELAY — PTC motor protection ===
const ThermistorRelaySVG = ({ item, live }: { item: PanelItem; live: LiveState }) => {
  const x = item.x, y = item.y, w = item.w, h = item.h;
  const isFault = item.status === 'fault';
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={2} fill="url(#relay-body)" stroke="hsl(200 5% 30%)" strokeWidth={0.8} />
      {/* Schneider green brand bar */}
      <rect x={x + 3} y={y + 4} width={w - 6} height={10} rx={1.5} fill="hsl(142 50% 35%)" />
      <text x={x + w / 2} y={y + 12} textAnchor="middle" fill="hsl(0 0% 95%)" fontSize="3.5" fontFamily="Arial" fontWeight="bold">SCHNEIDER</text>
      {/* Thermistor symbol */}
      <rect x={x + w / 2 - 8} y={y + 20} width={16} height={12} rx={1} fill="hsl(200 5% 10%)" stroke="hsl(200 5% 30%)" strokeWidth={0.5} />
      <text x={x + w / 2} y={y + 28} textAnchor="middle" fill="hsl(0 0% 60%)" fontSize="4" fontFamily="JetBrains Mono">PTC</text>
      {/* Temperature indicator */}
      <rect x={x + w / 2 - 2} y={y + 36} width={4} height={16} rx={2} fill="hsl(200 5% 12%)" stroke="hsl(200 5% 30%)" strokeWidth={0.4} />
      <rect x={x + w / 2 - 1.5} y={y + 38 + (isFault ? 0 : 8)} width={3} height={isFault ? 14 : 6} rx={1.5}
        fill={isFault ? 'hsl(0 70% 50%)' : 'hsl(142 60% 45%)'} />
      {/* Status LED */}
      <motion.circle cx={x + w / 2} cy={y + h - 25} r={3}
        fill={isFault ? 'hsl(0 80% 55%)' : 'hsl(142 60% 40%)'}
        animate={isFault ? { opacity: [1, 0.2, 1] } : {}}
        transition={isFault ? { duration: 0.5, repeat: Infinity } : {}}
      />
      <text x={x + w / 2} y={y + h - 17} textAnchor="middle" fill="hsl(0 0% 50%)" fontSize="3" fontFamily="JetBrains Mono">{item.rating || 'LT3SA'}</text>
      {/* Terminals */}
      {Array.from({ length: Math.max(2, Math.floor((w - 4) / 10)) }).map((_, i) => (
        <g key={i}>
          <rect x={x + 3 + i * 10} y={y + h - 12} width={8} height={7} rx={0.5} fill="url(#terminal-metal)" stroke="hsl(200 5% 35%)" strokeWidth={0.3} />
          <Screw cx={x + 7 + i * 10} cy={y + h - 8.5} r={1.5} />
        </g>
      ))}
      <text x={x + w / 2} y={y - 4} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="5" fontFamily="JetBrains Mono" fontWeight="600">{item.id.toUpperCase()}</text>
      <text x={x + w / 2} y={y + h + 10} textAnchor="middle" fill="hsl(0 0% 40%)" fontSize="3.5" fontFamily="JetBrains Mono">{item.label}</text>
    </g>
  );
};

const renderItem = (item: PanelItem, live: LiveState) => {
  switch (item.type) {
    case 'contactor': return <ContactorSVG item={item} live={live} />;
    case 'fuse': return <FuseSVG item={item} live={live} />;
    case 'breaker': return <BreakerSVG item={item} live={live} />;
    case 'drive': return <DriveSVG item={item} live={live} />;
    case 'plc': return <PLCSvg item={item} live={live} />;
    case 'relay': return <RelaySVG item={item} live={live} />;
    case 'transformer': return <TransformerSVG item={item} />;
    case 'surge': return <SurgeSVG item={item} />;
    case 'terminal': return <TerminalSVG item={item} />;
    case 'speed-ctrl': return <SpeedCtrlSVG item={item} live={live} />;
    case 'car-top': return <CarTopSVG item={item} live={live} />;
    case 'door-card': return <DoorCardSVG item={item} live={live} />;
    case 'arkel-board': return <ArkelBoardSVG item={item} live={live} />;
    case 'kbk-card': return <KBKCardSVG item={item} />;
    case 'timer-relay': return <TimerRelaySVG item={item} />;
    case 'diode-block': return <DiodeBlockSVG item={item} />;
    case 'pe-bar': return <PEBarSVG item={item} />;
    case 'encoder-card': return <EncoderCardSVG item={item} live={live} />;
    case 'ups': return <UPSSvg item={item} live={live} />;
    case 'thermistor-relay': return <ThermistorRelaySVG item={item} live={live} />;
    default: return null;
  }
};

const PanelInterior = ({ selectedId, onSelect, showWires = false, selectedWireId = null, onWireSelect, customItems, customWires, panelFaultIds = [], panelFaultType = '' }: Props) => {
  const { animationState, elevatorStatus, ioSignals, activeFaultId } = useElevatorStore();
  const prevContactorStates = useRef<Record<string, boolean>>({});

  const activeFault = faultScenarios.find(f => f.id === activeFaultId);
  const affected = activeFault?.affectedComponents || [];

  const getSignalValue = (id: string) => {
    const sig = ioSignals.find(s => s.id === id);
    return Number(sig?.value || 0);
  };

  // Panel fault overrides contactor states
  const hasPanelFault = panelFaultIds.length > 0;
  const isPanelFaulted = (itemId: string) => panelFaultIds.includes(itemId);

  const live: LiveState = {
    contactorPulled: hasPanelFault && panelFaultType === 'stuck-on' && isPanelFaulted('km1') ? true : animationState.contactorPulled,
    isMoving: animationState.isMoving,
    brakeOpen: hasPanelFault && panelFaultType === 'stuck-off' && isPanelFaulted('km4') ? false : animationState.brakeOpen,
    direction: elevatorStatus.direction,
    driveFreq: hasPanelFault && (panelFaultType === 'overheat' || panelFaultType === 'short-circuit') && isPanelFaulted('vfd') ? 0 : getSignalValue('ao-drive-freq'),
    driveVoltage: getSignalValue('ao-drive-voltage'),
    motorCurrent: getSignalValue('ai-motor-current'),
    safetyChainOk: hasPanelFault && isPanelFaulted('k1') ? false : elevatorStatus.safetyChainOk,
    hasFault: activeFaultId !== null || hasPanelFault,
    affectedComponents: [...affected, ...panelFaultIds],
    faultName: activeFault?.name || (hasPanelFault ? panelFaultType : ''),
    panelFaultIds,
    panelFaultType,
  };

  const activeItems = customItems || panelItems;
  const activeWires = customWires || wireRoutes;

  const interactiveItems = activeItems.filter(i => i.type !== 'din-rail' && i.type !== 'cable-channel');
  const dinRails = activeItems.filter(i => i.type === 'din-rail');
  const cableChannels = activeItems.filter(i => i.type === 'cable-channel');

  return (
    <svg viewBox="0 0 720 910" className="w-full h-full" style={{ minHeight: 550 }}>
      <defs>
        {/* Metallic screw gradient */}
        <radialGradient id="screw-grad">
          <stop offset="0%" stopColor="hsl(200 5% 65%)" />
          <stop offset="50%" stopColor="hsl(200 5% 45%)" />
          <stop offset="100%" stopColor="hsl(200 5% 30%)" />
        </radialGradient>
        {/* Terminal metal */}
        <linearGradient id="terminal-metal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="hsl(200 5% 55%)" />
          <stop offset="40%" stopColor="hsl(200 5% 42%)" />
          <stop offset="100%" stopColor="hsl(200 5% 32%)" />
        </linearGradient>
        {/* Contactor body */}
        <linearGradient id="contactor-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="hsl(220 12% 16%)" />
          <stop offset="50%" stopColor="hsl(220 10% 12%)" />
          <stop offset="100%" stopColor="hsl(220 12% 9%)" />
        </linearGradient>
        {/* Fuse holder */}
        <linearGradient id="fuse-holder" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="hsl(220 10% 18%)" />
          <stop offset="100%" stopColor="hsl(220 10% 11%)" />
        </linearGradient>
        {/* Breaker body */}
        <linearGradient id="breaker-body" x1="0" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor="hsl(220 10% 18%)" />
          <stop offset="100%" stopColor="hsl(220 10% 8%)" />
        </linearGradient>
        {/* Drive body */}
        <linearGradient id="drive-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="hsl(220 12% 15%)" />
          <stop offset="30%" stopColor="hsl(220 12% 11%)" />
          <stop offset="100%" stopColor="hsl(220 14% 7%)" />
        </linearGradient>
        {/* PLC body */}
        <linearGradient id="plc-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="hsl(220 14% 16%)" />
          <stop offset="100%" stopColor="hsl(220 14% 10%)" />
        </linearGradient>
        {/* Relay body */}
        <linearGradient id="relay-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="hsl(220 10% 17%)" />
          <stop offset="100%" stopColor="hsl(220 10% 10%)" />
        </linearGradient>
        {/* Transformer body */}
        <linearGradient id="transformer-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="hsl(220 8% 20%)" />
          <stop offset="100%" stopColor="hsl(220 8% 12%)" />
        </linearGradient>
        {/* Surge body */}
        <linearGradient id="surge-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="hsl(220 10% 16%)" />
          <stop offset="100%" stopColor="hsl(220 10% 10%)" />
        </linearGradient>
        {/* Panel background */}
        <pattern id="panel-texture" width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill="hsl(var(--panel-bg))" />
          <circle cx="3" cy="3" r="0.3" fill="hsl(var(--steel-dark))" opacity="0.25" />
        </pattern>
        {/* DIN rail */}
        <linearGradient id="din-rail-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="hsl(200 5% 75%)" />
          <stop offset="30%" stopColor="hsl(200 5% 62%)" />
          <stop offset="70%" stopColor="hsl(200 5% 52%)" />
          <stop offset="100%" stopColor="hsl(200 5% 45%)" />
        </linearGradient>
        {/* Cable channel */}
        <linearGradient id="cable-ch-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="hsl(220 8% 24%)" />
          <stop offset="50%" stopColor="hsl(220 8% 18%)" />
          <stop offset="100%" stopColor="hsl(220 8% 14%)" />
        </linearGradient>
        <filter id="selected-glow">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feFlood floodColor="hsl(38, 92%, 50%)" floodOpacity="0.6" result="color" />
          <feComposite in="color" in2="blur" operator="in" result="shadow" />
          <feMerge>
            <feMergeNode in="shadow" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        {/* Component shadow */}
        <filter id="comp-shadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="1" dy="2" stdDeviation="2" floodColor="hsl(0 0% 0%)" floodOpacity="0.4" />
        </filter>
      </defs>

      {/* Panel back plate with metallic finish */}
      <rect x={5} y={5} width={710} height={900} rx={5} fill="url(#panel-texture)" stroke="hsl(var(--panel-border))" strokeWidth={2.5} />
      {/* Panel border highlight */}
      <rect x={6} y={6} width={708} height={1.5} rx={1} fill="hsl(200 5% 25%)" opacity={0.4} />

      {/* Mounting holes with realistic depth */}
      {[{ x: 18, y: 18 }, { x: 698, y: 18 }, { x: 18, y: 892 }, { x: 698, y: 892 }].map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r={6} fill="hsl(200 5% 8%)" />
          <circle cx={p.x} cy={p.y} r={5} fill="url(#screw-grad)" stroke="hsl(200 5% 35%)" strokeWidth={0.5} />
          <line x1={p.x - 3} y1={p.y - 3} x2={p.x + 3} y2={p.y + 3} stroke="hsl(200 5% 25%)" strokeWidth={0.8} />
          <line x1={p.x + 3} y1={p.y - 3} x2={p.x - 3} y2={p.y + 3} stroke="hsl(200 5% 25%)" strokeWidth={0.8} />
        </g>
      ))}

      {/* Fault banner */}
      {activeFault && (
        <g>
          <rect x={50} y={882} width={620} height={20} rx={3} fill="hsl(var(--safety-red) / 0.12)" stroke="hsl(var(--safety-red) / 0.35)" strokeWidth={0.6} />
          <motion.text x={360} y={896} textAnchor="middle" fill="hsl(var(--safety-red))" fontSize="7" fontFamily="JetBrains Mono" fontWeight="bold"
            animate={{ opacity: [1, 0.5, 1] }} transition={{ duration: 1, repeat: Infinity }}>
            ⚠ ARIZA: {activeFault.name} — Etkilenen: {affected.length} bileşen
          </motion.text>
        </g>
      )}

      {/* Cable channels with finger slots */}
      {cableChannels.map(ch => (
        <g key={ch.id}>
          <rect x={ch.x} y={ch.y} width={ch.w} height={ch.h} rx={1.5} fill="url(#cable-ch-grad)" stroke="hsl(220 8% 28%)" strokeWidth={1} />
          {/* Realistic finger slots */}
          {ch.w > ch.h
            ? Array.from({ length: Math.floor(ch.w / 16) }).map((_, i) => (
              <rect key={i} x={ch.x + 8 + i * 16} y={ch.y + 5} width={3} height={ch.h - 10} rx={1} fill="hsl(220 8% 10%)" opacity={0.6} />
            ))
            : Array.from({ length: Math.floor(ch.h / 16) }).map((_, i) => (
              <rect key={i} x={ch.x + 5} y={ch.y + 8 + i * 16} width={ch.w - 10} height={3} rx={1} fill="hsl(220 8% 10%)" opacity={0.6} />
            ))
          }
          {/* Channel lid edge */}
          <line x1={ch.x} y1={ch.y} x2={ch.x + ch.w} y2={ch.y} stroke="hsl(220 8% 30%)" strokeWidth={0.5} />
        </g>
      ))}

      {/* DIN Rails — realistic omega profile */}
      {dinRails.map(rail => (
        <g key={rail.id}>
          <rect x={rail.x} y={rail.y} width={rail.w} height={rail.h} rx={1} fill="url(#din-rail-grad)" />
          <line x1={rail.x} y1={rail.y + 1.5} x2={rail.x + rail.w} y2={rail.y + 1.5} stroke="hsl(200 5% 78%)" strokeWidth={0.5} />
          <line x1={rail.x} y1={rail.y + rail.h - 1.5} x2={rail.x + rail.w} y2={rail.y + rail.h - 1.5} stroke="hsl(200 5% 38%)" strokeWidth={0.5} />
          {/* Rail mounting screws */}
          {Array.from({ length: 5 }).map((_, i) => (
            <Screw key={i} cx={rail.x + 40 + i * (rail.w - 80) / 4} cy={rail.y + rail.h / 2} r={2.5} />
          ))}
        </g>
      ))}

      {/* Section labels */}
      <text x={360} y={78} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="8" fontFamily="JetBrains Mono" opacity={0.5} letterSpacing="3">GÜÇ BÖLÜMÜ</text>
      <text x={360} y={296} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="8" fontFamily="JetBrains Mono" opacity={0.5} letterSpacing="3">MOTOR KONTROL</text>
      <text x={360} y={508} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="8" fontFamily="JetBrains Mono" opacity={0.5} letterSpacing="3">KUMANDA & I/O</text>
      <text x={360} y={706} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="8" fontFamily="JetBrains Mono" opacity={0.5} letterSpacing="3">SAHA CİHAZLARI</text>

      {/* Interactive items with shadow */}
      {interactiveItems.map(item => {
        const isSelected = selectedId === item.id;
        return (
          <g key={item.id}
            onClick={() => {
              // Play contactor sound when clicking contactors
              if (item.type === 'contactor') {
                const isPulled = item.id === 'km1' ? live.contactorPulled
                  : item.id === 'km2' ? (live.isMoving && live.direction === 'up')
                  : item.id === 'km3' ? (live.isMoving && live.direction === 'down')
                  : item.id === 'km4' ? live.brakeOpen : false;
                if (isPulled) {
                  soundEngine.contactorRelease();
                } else {
                  soundEngine.contactorPull();
                }
              }
              onSelect(isSelected ? null : item.id);
            }}
            className="cursor-pointer"
            filter={isSelected ? 'url(#selected-glow)' : 'url(#comp-shadow)'}
          >
            {renderItem(item, live)}
            <motion.rect
              x={item.x - 2} y={item.y - 2}
              width={item.w + 4} height={item.h + 4}
              rx={4} fill="transparent"
              stroke={isSelected ? 'hsl(var(--primary))' : 'transparent'}
              strokeWidth={isSelected ? 2.5 : 0}
              whileHover={{ stroke: 'hsl(var(--primary))', strokeWidth: 1.5, strokeOpacity: 0.5 }}
            />
          </g>
        );
      })}

      {/* Interactive Wire Routes */}
      {showWires && activeWires.map(wire => {
        const pts = wire.points;
        const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ');
        const isWireSelected = selectedWireId === wire.id;
        const isRelated = selectedId && (wire.from === selectedId || wire.to === selectedId);
        const baseOpacity = isWireSelected ? 1 : isRelated ? 0.8 : 0.35;
        const strokeW = isWireSelected ? 2.5 : isRelated ? 2 : 1.2;

        return (
          <g key={wire.id}>
            <path d={pathD} fill="none" stroke="transparent" strokeWidth={10}
              className="cursor-pointer"
              onClick={(e) => { e.stopPropagation(); onWireSelect?.(isWireSelected ? null : wire.id); }}
            />
            <motion.path d={pathD} fill="none"
              stroke={wire.color} strokeWidth={strokeW} strokeLinecap="round" strokeLinejoin="round"
              opacity={baseOpacity}
              animate={isWireSelected ? { opacity: [1, 0.6, 1] } : {}}
              transition={isWireSelected ? { duration: 1.5, repeat: Infinity } : {}}
            />
            {isWireSelected && (
              <motion.circle r={3} fill={wire.color}>
                <animateMotion dur="1.5s" repeatCount="indefinite" path={pathD} />
              </motion.circle>
            )}
            {pts.slice(1, -1).map((p, i) => (
              <circle key={i} cx={p[0]} cy={p[1]} r={isWireSelected ? 2 : 1.2} fill={wire.color} opacity={baseOpacity} />
            ))}
            {isWireSelected && pts.length >= 2 && (
              <g>
                <rect x={pts[0][0] - 2} y={pts[0][1] - 14} width={wire.signal.length * 5.5 + 10} height={14} rx={2}
                  fill="hsl(var(--card))" stroke={wire.color} strokeWidth={0.8} />
                <text x={pts[0][0] + 3} y={pts[0][1] - 4} fill={wire.color} fontSize="6.5" fontFamily="JetBrains Mono" fontWeight="bold">
                  {wire.signal}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
};

export default PanelInterior;
