import { motion } from 'framer-motion';
import { useElevatorStore } from '@/store/elevatorStore';
import { faultScenarios } from '@/data/elevatorComponents';
import { useState } from 'react';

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
  // === POWER LINES (3-phase from Q1 to fuses) ===
  { id: 'w-q1-f1', from: 'q1', to: 'f1', signal: 'L1 Faz Hattı', signalEn: 'L1 Phase', description: '3 fazlı beslemenin L1 hattı. Ana şalterden (Q1) ana sigorta F1\'e güç taşır. 400V AC.', color: 'hsl(var(--safety-red))', type: 'power', voltage: '400V AC', points: [[85, 160], [85, 170], [142, 170], [142, 80]] },
  { id: 'w-q1-f2', from: 'q1', to: 'f2', signal: 'L2 Faz Hattı', signalEn: 'L2 Phase', description: '3 fazlı beslemenin L2 hattı. Ana şalterden (Q1) ana sigorta F2\'ye güç taşır. 400V AC.', color: 'hsl(var(--safety-yellow))', type: 'power', voltage: '400V AC', points: [[92, 160], [92, 175], [172, 175], [172, 80]] },
  { id: 'w-q1-f3', from: 'q1', to: 'f3', signal: 'L3 Faz Hattı', signalEn: 'L3 Phase', description: '3 fazlı beslemenin L3 hattı. Ana şalterden (Q1) ana sigorta F3\'e güç taşır. 400V AC.', color: 'hsl(var(--safety-blue))', type: 'power', voltage: '400V AC', points: [[99, 160], [99, 180], [202, 180], [202, 80]] },
  // Fuses to main contactor
  { id: 'w-f123-km1', from: 'f1', to: 'km1', signal: 'Güç Besleme', signalEn: 'Power Feed', description: 'Sigortalardan (F1-F3) ana kontaktöre (KM1) 3 fazlı güç hattı. Sigorta korumalı besleme.', color: 'hsl(var(--safety-red))', type: 'power', voltage: '400V AC', points: [[142, 160], [142, 190], [85, 190], [85, 230]] },
  // KM1 to direction contactors
  { id: 'w-km1-km2', from: 'km1', to: 'km2', signal: 'Yukarı Güç', signalEn: 'Up Power', description: 'Ana kontaktörden (KM1) yukarı kontaktörüne (KM2). KM1 çektiğinde KM2 veya KM3 enerjilenebilir.', color: 'hsl(var(--safety-red))', type: 'power', voltage: '400V AC', points: [[115, 280], [125, 280], [130, 280]] },
  { id: 'w-km1-km3', from: 'km1', to: 'km3', signal: 'Aşağı Güç', signalEn: 'Down Power', description: 'Ana kontaktörden (KM1) aşağı kontaktörüne (KM3). KM2 ve KM3 aynı anda çekmez (interlock).', color: 'hsl(var(--safety-red))', type: 'power', voltage: '400V AC', points: [[115, 290], [125, 290], [200, 290]] },
  // Direction contactors to thermal overload
  { id: 'w-km23-ol1', from: 'km2', to: 'ol1', signal: 'Motor Besleme', signalEn: 'Motor Feed', description: 'Yön kontaktörlerinden (KM2/KM3) termik röleye (OL1). Aşırı akım koruması sağlar.', color: 'hsl(var(--safety-red))', type: 'power', voltage: '400V AC', points: [[255, 280], [270, 280], [340, 280]] },
  // Thermal to VFD
  { id: 'w-ol1-vfd', from: 'ol1', to: 'vfd', signal: 'Sürücü Besleme', signalEn: 'Drive Feed', description: 'Termik röleden (OL1) VVVF sürücüye (VFD) motor güç hattı. Frekans dönüştürücü giriş beslemesi.', color: 'hsl(var(--safety-red))', type: 'power', voltage: '400V AC', points: [[390, 280], [400, 280], [410, 280]] },
  // Control fuse to PLC
  { id: 'w-f4-plc', from: 'f4', to: 'plc1', signal: 'Kumanda Beslemesi', signalEn: 'Control Power', description: 'Kumanda sigortasından (F4) ana kontrol kartına (PLC) 230V AC besleme. PLC güç kaynağı girişi.', color: 'hsl(var(--copper))', type: 'control', voltage: '230V AC', points: [[316, 160], [316, 190], [40, 190], [40, 345], [40, 450], [60, 450]] },
  // Transformer to relays (24V)
  { id: 'w-tr1-k1', from: 'tr1', to: 'k1', signal: '24V Kumanda', signalEn: '24V Control', description: 'Trafodan (TR1) emniyet rölelerine 24V DC kumanda gerilimi. Güvenlik devresi beslemesi.', color: 'hsl(var(--safety-green))', type: 'control', voltage: '24V DC', points: [[405, 160], [405, 190], [30, 190], [30, 345], [30, 440], [175, 440]] },
  // Safety relay to PLC
  { id: 'w-k1-plc', from: 'k1', to: 'plc1', signal: 'Emniyet Zinciri', signalEn: 'Safety Chain', description: 'Emniyet rölesinden (K1) PLC\'ye güvenlik zinciri durumu sinyali. Zincir kırıldığında asansör durur.', color: 'hsl(var(--safety-green))', type: 'safety', voltage: '24V DC', points: [[195, 480], [180, 480], [160, 480]] },
  // PLC to VFD (control signal)
  { id: 'w-plc-vfd', from: 'plc1', to: 'vfd', signal: 'Hız Referansı', signalEn: 'Speed Reference', description: 'PLC\'den VVVF sürücüye analog hız referans sinyali (0-10V). Motor hızını kontrol eder.', color: 'hsl(var(--accent))', type: 'signal', voltage: '0-10V Analog', points: [[160, 430], [520, 430], [520, 300], [500, 300]] },
  // PLC to terminal block
  { id: 'w-plc-tb1', from: 'plc1', to: 'tb1', signal: 'Saha Sinyalleri', signalEn: 'Field I/O', description: 'PLC\'den klemens barasına (TB1) saha giriş/çıkış sinyalleri. Kat butonları, kapı kontakları, vs.', color: 'hsl(var(--accent))', type: 'signal', voltage: '24V DC', points: [[160, 460], [425, 460]] },
  // Brake fuse to brake contactor
  { id: 'w-f6-km4', from: 'f6', to: 'km4', signal: 'Fren Besleme', signalEn: 'Brake Power', description: 'Fren sigortasından (F6) fren kontaktörüne (KM4) besleme. Fren bobinini enerjileyerek freni açar.', color: 'hsl(var(--copper))', type: 'control', voltage: '230V AC', points: [[465, 160], [465, 190], [530, 190], [530, 345], [530, 280], [325, 280]] },
  // Fire/seismic relays to PLC
  { id: 'w-k2-plc', from: 'k2', to: 'plc1', signal: 'Yangın Sinyali', signalEn: 'Fire Signal', description: 'Yangın rölesinden (K2) PLC\'ye alarm sinyali. Yangın algılandığında asansör zemin kata iner.', color: 'hsl(var(--safety-red))', type: 'safety', voltage: '24V DC', points: [[245, 480], [200, 480], [160, 475]] },
  { id: 'w-k3-plc', from: 'k3', to: 'plc1', signal: 'Deprem Sinyali', signalEn: 'Seismic Signal', description: 'Deprem rölesinden (K3) PLC\'ye alarm sinyali. Deprem algılandığında asansör en yakın kata durur.', color: 'hsl(var(--safety-yellow))', type: 'safety', voltage: '24V DC', points: [[295, 480], [220, 480], [160, 470]] },
  // ARD connections
  { id: 'w-ard-km4', from: 'ard', to: 'km4', signal: 'Kurtarma Sinyali', signalEn: 'Rescue Signal', description: 'Kurtarıcıdan (ARD) fren kontaktörüne. Elektrik kesildiğinde batarya ile freni açıp kabini kata getirir.', color: 'hsl(var(--safety-yellow))', type: 'safety', voltage: '24V DC', points: [[370, 410], [370, 370], [297, 370], [297, 320]] },
];

export interface PanelItem {
  id: string;
  label: string;
  labelEn: string;
  type: 'contactor' | 'fuse' | 'breaker' | 'terminal' | 'relay' | 'plc' | 'drive' | 'transformer' | 'surge' | 'din-rail' | 'cable-channel';
  x: number;
  y: number;
  w: number;
  h: number;
  componentId?: string;
  status?: 'on' | 'off' | 'fault';
  rating?: string;
}

export const panelItems: PanelItem[] = [
  // === TOP ROW - Main power section (DIN Rail 1) ===
  { id: 'q1', label: 'Ana Şalter', labelEn: 'Q1 - Main Switch', type: 'breaker', x: 60, y: 80, w: 50, h: 80, componentId: 'main-switch', status: 'on', rating: '3x63A' },
  { id: 'f1', label: 'Ana Sigorta L1', labelEn: 'F1', type: 'fuse', x: 130, y: 80, w: 24, h: 80, rating: '25A gG' },
  { id: 'f2', label: 'Ana Sigorta L2', labelEn: 'F2', type: 'fuse', x: 160, y: 80, w: 24, h: 80, rating: '25A gG' },
  { id: 'f3', label: 'Ana Sigorta L3', labelEn: 'F3', type: 'fuse', x: 190, y: 80, w: 24, h: 80, rating: '25A gG' },
  { id: 'spd1', label: 'Parafudr', labelEn: 'SPD1 - Surge Protector', type: 'surge', x: 234, y: 80, w: 50, h: 80, rating: 'Type 2' },
  { id: 'f4', label: 'Kumanda Sigortası', labelEn: 'F4 - Control Fuse', type: 'fuse', x: 304, y: 80, w: 24, h: 80, rating: '6A gG' },
  { id: 'f5', label: 'Aydınlatma Sigortası', labelEn: 'F5 - Lighting Fuse', type: 'fuse', x: 334, y: 80, w: 24, h: 80, rating: '10A gG' },
  { id: 'tr1', label: 'Trafo', labelEn: 'TR1 - Transformer', type: 'transformer', x: 378, y: 80, w: 55, h: 80, rating: '400/24V 100VA' },
  { id: 'f6', label: 'Fren Sigortası', labelEn: 'F6 - Brake Fuse', type: 'fuse', x: 453, y: 80, w: 24, h: 80, rating: '10A gG' },
  // === MIDDLE ROW - Motor control (DIN Rail 2) ===
  { id: 'km1', label: 'Ana Kontaktör', labelEn: 'KM1 - Main Contactor', type: 'contactor', x: 60, y: 230, w: 55, h: 90, componentId: 'main-contactor', status: 'off', rating: 'LC1-D25' },
  { id: 'km2', label: 'Yukarı Kontaktör', labelEn: 'KM2 - Up Contactor', type: 'contactor', x: 130, y: 230, w: 55, h: 90, componentId: 'main-contactor', status: 'off', rating: 'LC1-D18' },
  { id: 'km3', label: 'Aşağı Kontaktör', labelEn: 'KM3 - Down Contactor', type: 'contactor', x: 200, y: 230, w: 55, h: 90, componentId: 'main-contactor', status: 'off', rating: 'LC1-D18' },
  { id: 'km4', label: 'Fren Kontaktörü', labelEn: 'KM4 - Brake Contactor', type: 'contactor', x: 270, y: 230, w: 55, h: 90, componentId: 'brake', status: 'off', rating: 'LC1-D09' },
  { id: 'ol1', label: 'Termik Röle', labelEn: 'OL1 - Thermal Overload', type: 'relay', x: 340, y: 230, w: 50, h: 90, rating: '12-18A' },
  { id: 'vfd', label: 'VVVF Sürücü', labelEn: 'VFD - Variable Freq Drive', type: 'drive', x: 410, y: 210, w: 90, h: 130, componentId: 'vvvf-drive', status: 'on', rating: '7.5kW' },
  // === BOTTOM ROW - Control & I/O (DIN Rail 3) ===
  { id: 'plc1', label: 'Kumanda Kartı', labelEn: 'PLC - Main Controller', type: 'plc', x: 60, y: 410, w: 100, h: 90, componentId: 'control-board', status: 'on' },
  { id: 'k1', label: 'Emniyet Rölesi', labelEn: 'K1 - Safety Relay', type: 'relay', x: 175, y: 410, w: 40, h: 70, rating: 'PNOZ X3' },
  { id: 'k2', label: 'Yangın Rölesi', labelEn: 'K2 - Fire Relay', type: 'relay', x: 225, y: 410, w: 40, h: 70, rating: '24VDC' },
  { id: 'k3', label: 'Deprem Rölesi', labelEn: 'K3 - Seismic Relay', type: 'relay', x: 275, y: 410, w: 40, h: 70, rating: '24VDC' },
  { id: 'ard', label: 'Kurtarıcı (ARD)', labelEn: 'ARD - Rescue Device', type: 'plc', x: 335, y: 410, w: 70, h: 90, componentId: 'rescue-device', status: 'on', rating: '24V/7Ah' },
  { id: 'tb1', label: 'Klemens Barası', labelEn: 'TB1 - Terminal Block', type: 'terminal', x: 425, y: 410, w: 80, h: 60 },
  // === Cable channels ===
  { id: 'cc-top', label: 'Kablo Kanalı (Üst)', labelEn: 'Cable Channel Top', type: 'cable-channel', x: 40, y: 170, w: 475, h: 20 },
  { id: 'cc-mid', label: 'Kablo Kanalı (Orta)', labelEn: 'Cable Channel Mid', type: 'cable-channel', x: 40, y: 345, w: 475, h: 20 },
  { id: 'cc-bot', label: 'Kablo Kanalı (Alt)', labelEn: 'Cable Channel Bottom', type: 'cable-channel', x: 40, y: 510, w: 475, h: 20 },
  { id: 'cc-left', label: 'Kablo Kanalı (Sol)', labelEn: 'Cable Channel Left', type: 'cable-channel', x: 20, y: 60, w: 20, h: 475 },
  { id: 'cc-right', label: 'Kablo Kanalı (Sağ)', labelEn: 'Cable Channel Right', type: 'cable-channel', x: 520, y: 60, w: 20, h: 475 },
  // === DIN Rails ===
  { id: 'din1', label: 'DIN Ray 1', labelEn: 'DIN Rail 1', type: 'din-rail', x: 45, y: 74, w: 465, h: 6 },
  { id: 'din2', label: 'DIN Ray 2', labelEn: 'DIN Rail 2', type: 'din-rail', x: 45, y: 224, w: 465, h: 6 },
  { id: 'din3', label: 'DIN Ray 3', labelEn: 'DIN Rail 3', type: 'din-rail', x: 45, y: 404, w: 465, h: 6 },
];

const typeColors: Record<PanelItem['type'], { fill: string; stroke: string; accent: string }> = {
  contactor: { fill: 'hsl(var(--card))', stroke: 'hsl(var(--steel))', accent: 'hsl(var(--safety-blue))' },
  fuse: { fill: 'hsl(220 14% 14%)', stroke: 'hsl(var(--steel))', accent: 'hsl(var(--safety-yellow))' },
  breaker: { fill: 'hsl(var(--card))', stroke: 'hsl(var(--steel-light))', accent: 'hsl(var(--safety-red))' },
  terminal: { fill: 'hsl(220 14% 13%)', stroke: 'hsl(var(--steel))', accent: 'hsl(var(--copper))' },
  relay: { fill: 'hsl(220 14% 13%)', stroke: 'hsl(var(--steel))', accent: 'hsl(var(--safety-green))' },
  plc: { fill: 'hsl(220 16% 12%)', stroke: 'hsl(var(--accent))', accent: 'hsl(var(--accent))' },
  drive: { fill: 'hsl(220 18% 10%)', stroke: 'hsl(var(--primary))', accent: 'hsl(var(--primary))' },
  transformer: { fill: 'hsl(220 12% 15%)', stroke: 'hsl(var(--steel))', accent: 'hsl(var(--copper))' },
  surge: { fill: 'hsl(220 14% 13%)', stroke: 'hsl(var(--safety-green))', accent: 'hsl(var(--safety-green))' },
  'din-rail': { fill: 'hsl(var(--galvanized))', stroke: 'hsl(var(--steel-light))', accent: 'hsl(var(--galvanized))' },
  'cable-channel': { fill: 'hsl(220 10% 18%)', stroke: 'hsl(220 8% 22%)', accent: 'hsl(var(--steel))' },
};

interface Props {
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  showWires?: boolean;
  selectedWireId?: string | null;
  onWireSelect?: (id: string | null) => void;
}

// === Live state helper type ===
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
}

// === ANIMATED COMPONENT RENDERERS ===

const ContactorSVG = ({ item, colors, live }: { item: PanelItem; colors: typeof typeColors['contactor']; live: LiveState }) => {
  // Determine if THIS contactor is pulled based on its role
  const isPulled = item.id === 'km1' ? live.contactorPulled
    : item.id === 'km2' ? (live.isMoving && live.direction === 'up')
    : item.id === 'km3' ? (live.isMoving && live.direction === 'down')
    : item.id === 'km4' ? live.brakeOpen
    : false;
  const isFaulted = live.affectedComponents.includes(item.componentId || '');

  return (
    <g>
      <rect x={item.x} y={item.y} width={item.w} height={item.h} rx={2}
        fill={isFaulted ? 'hsl(var(--safety-red) / 0.1)' : colors.fill}
        stroke={isFaulted ? 'hsl(var(--safety-red))' : isPulled ? 'hsl(var(--safety-green))' : colors.stroke}
        strokeWidth={isFaulted ? 2 : isPulled ? 1.5 : 1} />

      {/* Animated armature / moving part */}
      <motion.rect
        x={item.x + 5} y={item.y + item.h - 28} width={item.w - 10} height={18} rx={1}
        fill={isPulled ? 'hsl(var(--safety-blue) / 0.15)' : 'none'}
        stroke={isPulled ? 'hsl(var(--safety-green))' : colors.accent}
        strokeWidth={isPulled ? 1.2 : 0.8}
        animate={{ y: isPulled ? item.y + item.h - 30 : item.y + item.h - 28 }}
        transition={{ type: 'spring', stiffness: 800, damping: 15 }}
      />
      <text x={item.x + item.w / 2} y={item.y + item.h - 16} textAnchor="middle" fill={isPulled ? 'hsl(var(--safety-green))' : colors.accent} fontSize="7" fontFamily="JetBrains Mono">A1-A2</text>

      {/* Contact indicators with animation */}
      {[0, 1, 2].map(i => (
        <g key={i}>
          <circle cx={item.x + 12 + i * 14} cy={item.y + 14} r={3} fill="none" stroke={isPulled ? 'hsl(var(--safety-green))' : colors.accent} strokeWidth={0.7} />
          <motion.line
            x1={item.x + 12 + i * 14} y1={item.y + 20}
            x2={item.x + 12 + i * 14}
            animate={{ y2: isPulled ? item.y + 30 : item.y + 26, x2: isPulled ? item.x + 12 + i * 14 : item.x + 15 + i * 14 }}
            transition={{ type: 'spring', stiffness: 600, damping: 20 }}
            stroke={isPulled ? 'hsl(var(--safety-green))' : 'hsl(var(--steel))'}
            strokeWidth={1.5}
          />
        </g>
      ))}

      {/* Status LED - animated */}
      <motion.circle cx={item.x + item.w - 8} cy={item.y + 8} r={3}
        animate={{
          fill: isFaulted ? 'hsl(var(--safety-red))' : isPulled ? 'hsl(var(--safety-green))' : 'hsl(var(--steel-dark))',
        }}
      />
      {isPulled && (
        <motion.circle cx={item.x + item.w - 8} cy={item.y + 8} r={5} fill="none"
          stroke="hsl(var(--safety-green))" strokeWidth={0.5}
          animate={{ r: [5, 8, 5], opacity: [0.6, 0, 0.6] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      )}
      {isFaulted && (
        <motion.rect x={item.x} y={item.y} width={item.w} height={item.h} rx={2}
          fill="hsl(var(--safety-red))" 
          animate={{ opacity: [0.05, 0.15, 0.05] }}
          transition={{ duration: 1, repeat: Infinity }}
        />
      )}

      <text x={item.x + item.w / 2} y={item.y + item.h / 2 + 2} textAnchor="middle"
        fill={isFaulted ? 'hsl(var(--safety-red))' : isPulled ? 'hsl(var(--safety-green))' : 'hsl(var(--foreground))'}
        fontSize="7" fontFamily="JetBrains Mono" fontWeight="500">{item.labelEn.split(' - ')[0]}</text>
      {item.rating && <text x={item.x + item.w / 2} y={item.y + item.h / 2 + 14} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="6" fontFamily="JetBrains Mono">{item.rating}</text>}
    </g>
  );
};

const FuseSVG = ({ item, colors, live }: { item: PanelItem; colors: typeof typeColors['fuse']; live: LiveState }) => {
  // Fuse blown if there's a fuse fault active
  const isBlown = live.hasFault && live.faultName.toLowerCase().includes('sigorta');
  return (
    <g>
      <rect x={item.x} y={item.y} width={item.w} height={item.h} rx={1}
        fill={isBlown ? 'hsl(var(--safety-red) / 0.08)' : colors.fill}
        stroke={isBlown ? 'hsl(var(--safety-red))' : colors.stroke}
        strokeWidth={isBlown ? 1.5 : 0.8} />

      {/* Fuse body - changes color when blown */}
      <motion.rect x={item.x + 4} y={item.y + 18} width={item.w - 8} height={item.h - 36} rx={3}
        fill={isBlown ? 'hsl(var(--safety-red) / 0.2)' : 'none'}
        stroke={isBlown ? 'hsl(var(--safety-red))' : colors.accent}
        strokeWidth={1}
        animate={isBlown ? { opacity: [0.6, 1, 0.6] } : { opacity: 1 }}
        transition={isBlown ? { duration: 1.2, repeat: Infinity } : {}}
      />
      {/* Fuse wire — broken when blown */}
      {isBlown ? (
        <>
          <line x1={item.x + item.w / 2} y1={item.y + 22} x2={item.x + item.w / 2} y2={item.y + item.h / 2 - 4}
            stroke="hsl(var(--safety-red))" strokeWidth={0.8} />
          <line x1={item.x + item.w / 2} y1={item.y + item.h / 2 + 4} x2={item.x + item.w / 2} y2={item.y + item.h - 22}
            stroke="hsl(var(--safety-red))" strokeWidth={0.8} />
          {/* Break indicator */}
          <motion.text x={item.x + item.w / 2} y={item.y + item.h / 2 + 3} textAnchor="middle" fill="hsl(var(--safety-red))" fontSize="8" fontFamily="JetBrains Mono"
            animate={{ opacity: [1, 0.4, 1] }} transition={{ duration: 0.8, repeat: Infinity }}>✕</motion.text>
        </>
      ) : (
        <line x1={item.x + item.w / 2} y1={item.y + 22} x2={item.x + item.w / 2} y2={item.y + item.h - 22}
          stroke={colors.accent} strokeWidth={0.8} strokeDasharray="2,2" />
      )}

      <circle cx={item.x + item.w / 2} cy={item.y + 8} r={2.5} fill={isBlown ? 'hsl(var(--steel))' : 'hsl(var(--copper))'} />
      <circle cx={item.x + item.w / 2} cy={item.y + item.h - 8} r={2.5} fill={isBlown ? 'hsl(var(--steel))' : 'hsl(var(--copper))'} />
      {item.rating && <text x={item.x + item.w / 2} y={item.y + item.h + 10} textAnchor="middle" fill={isBlown ? 'hsl(var(--safety-red))' : 'hsl(var(--muted-foreground))'} fontSize="5" fontFamily="JetBrains Mono">{item.rating}</text>}
      <text x={item.x + item.w / 2} y={item.y - 4} textAnchor="middle" fill={isBlown ? 'hsl(var(--safety-red))' : 'hsl(var(--foreground))'} fontSize="6" fontFamily="JetBrains Mono">{item.labelEn.split(' - ')[0] || item.id.toUpperCase()}</text>
    </g>
  );
};

const BreakerSVG = ({ item, colors, live }: { item: PanelItem; colors: typeof typeColors['breaker']; live: LiveState }) => {
  const isOn = live.safetyChainOk;
  const isFaulted = live.affectedComponents.includes(item.componentId || '');
  return (
    <g>
      <rect x={item.x} y={item.y} width={item.w} height={item.h} rx={2}
        fill={isFaulted ? 'hsl(var(--safety-red) / 0.1)' : colors.fill}
        stroke={isFaulted ? 'hsl(var(--safety-red))' : colors.stroke} strokeWidth={1.2} />
      {/* Animated handle */}
      <motion.rect x={item.x + 10} width={item.w - 20} height={25} rx={3}
        animate={{
          y: isOn ? item.y + 15 : item.y + 40,
          fill: isFaulted ? 'hsl(var(--safety-red))' : isOn ? 'hsl(var(--safety-green))' : 'hsl(var(--steel))',
        }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      />
      <motion.text x={item.x + item.w / 2} textAnchor="middle" fill="hsl(var(--background))" fontSize="7" fontFamily="JetBrains Mono" fontWeight="bold"
        animate={{ y: isOn ? item.y + 32 : item.y + 57 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      >
        {isFaulted ? 'TRIP' : isOn ? 'ON' : 'OFF'}
      </motion.text>
      {['L1', 'L2', 'L3'].map((p, i) => (
        <text key={p} x={item.x + 10 + i * 14} y={item.y + 56} textAnchor="middle" fill="hsl(var(--safety-red))" fontSize="5" fontFamily="JetBrains Mono">{p}</text>
      ))}
      {[0, 1, 2].map(i => (
        <g key={i}>
          <circle cx={item.x + 10 + i * 14} cy={item.y + 8} r={2.5} fill="hsl(var(--copper))" />
          <circle cx={item.x + 10 + i * 14} cy={item.y + item.h - 8} r={2.5} fill="hsl(var(--copper))" />
        </g>
      ))}
      <text x={item.x + item.w / 2} y={item.y - 4} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="7" fontFamily="JetBrains Mono" fontWeight="bold">Q1</text>
      {item.rating && <text x={item.x + item.w / 2} y={item.y + item.h + 10} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="5" fontFamily="JetBrains Mono">{item.rating}</text>}
    </g>
  );
};

const DriveSVG = ({ item, colors, live }: { item: PanelItem; colors: typeof typeColors['drive']; live: LiveState }) => {
  const freq = live.driveFreq;
  const isRunning = live.isMoving;
  const isFaulted = live.affectedComponents.includes(item.componentId || '');

  return (
    <g>
      <rect x={item.x} y={item.y} width={item.w} height={item.h} rx={3}
        fill={colors.fill}
        stroke={isFaulted ? 'hsl(var(--safety-red))' : isRunning ? 'hsl(var(--safety-green))' : colors.stroke}
        strokeWidth={isFaulted ? 2 : isRunning ? 1.8 : 1.5} />

      {/* Live display area */}
      <rect x={item.x + 8} y={item.y + 12} width={item.w - 16} height={28} rx={2}
        fill={isFaulted ? 'hsl(0 70% 8%)' : 'hsl(220 20% 6%)'}
        stroke={isFaulted ? 'hsl(var(--safety-red))' : isRunning ? 'hsl(var(--safety-green))' : colors.accent} strokeWidth={0.5} />
      
      {/* Live frequency display */}
      <motion.text x={item.x + item.w / 2} y={item.y + 28} textAnchor="middle"
        fill={isFaulted ? 'hsl(var(--safety-red))' : isRunning ? 'hsl(var(--safety-green))' : colors.accent}
        fontSize="10" fontFamily="JetBrains Mono" fontWeight="bold"
        animate={isRunning ? { opacity: [1, 0.7, 1] } : { opacity: 1 }}
        transition={isRunning ? { duration: 0.5, repeat: Infinity } : {}}
      >
        {isFaulted ? 'ERR' : `${freq.toFixed(1)} Hz`}
      </motion.text>

      {/* Voltage line */}
      <text x={item.x + item.w / 2} y={item.y + 48} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="6" fontFamily="JetBrains Mono">
        {isFaulted ? 'FAULT' : `${live.driveVoltage.toFixed(0)} V  ${live.motorCurrent.toFixed(1)} A`}
      </text>

      <text x={item.x + item.w / 2} y={item.y + 62} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="7" fontFamily="JetBrains Mono">VVVF</text>
      <text x={item.x + item.w / 2} y={item.y + 74} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="6" fontFamily="JetBrains Mono">{item.rating}</text>

      {/* Animated Status LEDs */}
      {['RUN', 'FLT', 'PWR'].map((l, i) => {
        const ledColor = l === 'RUN' && isRunning ? 'hsl(var(--safety-green))'
          : l === 'FLT' && isFaulted ? 'hsl(var(--safety-red))'
          : l === 'PWR' && !isFaulted ? 'hsl(var(--safety-green))'
          : 'hsl(var(--steel-dark))';
        const shouldPulse = (l === 'RUN' && isRunning) || (l === 'FLT' && isFaulted);
        return (
          <g key={l}>
            <motion.circle cx={item.x + 18 + i * 22} cy={item.y + item.h - 25} r={3}
              fill={ledColor}
              animate={shouldPulse ? { opacity: [1, 0.3, 1] } : { opacity: 1 }}
              transition={shouldPulse ? { duration: l === 'FLT' ? 0.5 : 1, repeat: Infinity } : {}}
            />
            {shouldPulse && (
              <motion.circle cx={item.x + 18 + i * 22} cy={item.y + item.h - 25} r={5}
                fill="none" stroke={ledColor} strokeWidth={0.5}
                animate={{ r: [5, 8], opacity: [0.5, 0] }}
                transition={{ duration: 1, repeat: Infinity }}
              />
            )}
            <text x={item.x + 18 + i * 22} y={item.y + item.h - 16} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="5" fontFamily="JetBrains Mono">{l}</text>
          </g>
        );
      })}

      {[0, 1, 2, 3, 4, 5].map(i => (
        <circle key={i} cx={item.x + 10 + i * 13} cy={item.y + item.h - 6} r={2} fill="hsl(var(--copper))" />
      ))}
      <text x={item.x + item.w / 2} y={item.y - 4} textAnchor="middle" fill={isRunning ? 'hsl(var(--safety-green))' : colors.accent} fontSize="7" fontFamily="JetBrains Mono" fontWeight="bold">VFD</text>
    </g>
  );
};

const PLCSvg = ({ item, colors, live }: { item: PanelItem; colors: typeof typeColors['plc']; live: LiveState }) => {
  const isFaulted = live.affectedComponents.includes(item.componentId || '');
  const isActive = !isFaulted;

  return (
    <g>
      <rect x={item.x} y={item.y} width={item.w} height={item.h} rx={2}
        fill={isFaulted ? 'hsl(var(--safety-red) / 0.08)' : colors.fill}
        stroke={isFaulted ? 'hsl(var(--safety-red))' : colors.stroke} strokeWidth={1.2} />
      {/* Animated LED row — simulates I/O activity */}
      {Array.from({ length: Math.min(8, Math.floor((item.w - 10) / 8)) }).map((_, i) => {
        const isIO = i < 6;
        const ledActive = isActive && isIO && (live.isMoving ? true : i % 2 === 0);
        return (
          <motion.circle key={i} cx={item.x + 8 + i * 8} cy={item.y + 12} r={2}
            fill={isFaulted ? 'hsl(var(--safety-red))' : ledActive ? 'hsl(var(--safety-green))' : 'hsl(var(--steel-dark))'}
            animate={live.isMoving && ledActive ? { opacity: [1, 0.2, 1] } : { opacity: 1 }}
            transition={live.isMoving && ledActive ? { duration: 0.3 + i * 0.1, repeat: Infinity } : {}}
          />
        );
      })}
      <text x={item.x + item.w / 2} y={item.y + item.h / 2 + 4} textAnchor="middle"
        fill={isFaulted ? 'hsl(var(--safety-red))' : 'hsl(var(--foreground))'}
        fontSize="7" fontFamily="JetBrains Mono" fontWeight="500">
        {item.id === 'plc1' ? (isFaulted ? '⚠ FAULT' : 'MAIN CPU') : item.id === 'ard' ? 'ARD' : item.label}
      </text>
      {item.rating && <text x={item.x + item.w / 2} y={item.y + item.h / 2 + 16} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="5" fontFamily="JetBrains Mono">{item.rating}</text>}
      {Array.from({ length: Math.floor((item.w - 10) / 10) }).map((_, i) => (
        <circle key={i} cx={item.x + 8 + i * 10} cy={item.y + item.h - 7} r={1.8} fill="hsl(var(--copper))" />
      ))}
      {/* Status LED */}
      <motion.circle cx={item.x + item.w - 10} cy={item.y + 12} r={3}
        fill={isFaulted ? 'hsl(var(--safety-red))' : 'hsl(var(--safety-green))'}
        animate={isFaulted ? { opacity: [1, 0.3, 1] } : {}}
        transition={isFaulted ? { duration: 0.5, repeat: Infinity } : {}}
      />
    </g>
  );
};

const RelaySVG = ({ item, colors, live }: { item: PanelItem; colors: typeof typeColors['relay']; live: LiveState }) => {
  // K1 = safety relay, active when chain is OK
  const isActive = item.id === 'k1' ? live.safetyChainOk : true;
  return (
    <g>
      <rect x={item.x} y={item.y} width={item.w} height={item.h} rx={1.5} fill={colors.fill} stroke={colors.stroke} strokeWidth={0.8} />
      <motion.circle cx={item.x + item.w / 2} cy={item.y + 18} r={6} fill="none"
        stroke={isActive ? 'hsl(var(--safety-green))' : 'hsl(var(--safety-red))'}
        strokeWidth={0.8}
        animate={!isActive ? { opacity: [1, 0.4, 1] } : {}}
        transition={!isActive ? { duration: 0.8, repeat: Infinity } : {}}
      />
      <text x={item.x + item.w / 2} y={item.y + 20} textAnchor="middle" fill={isActive ? 'hsl(var(--safety-green))' : 'hsl(var(--safety-red))'} fontSize="6" fontFamily="JetBrains Mono">K</text>
      <text x={item.x + item.w / 2} y={item.y + item.h / 2 + 10} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="5.5" fontFamily="JetBrains Mono">{item.id.toUpperCase()}</text>
      {item.rating && <text x={item.x + item.w / 2} y={item.y + item.h - 8} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="4.5" fontFamily="JetBrains Mono">{item.rating}</text>}
    </g>
  );
};

const TransformerSVG = ({ item, colors }: { item: PanelItem; colors: typeof typeColors['transformer'] }) => (
  <g>
    <rect x={item.x} y={item.y} width={item.w} height={item.h} rx={2} fill={colors.fill} stroke={colors.stroke} strokeWidth={1} />
    <circle cx={item.x + item.w / 2 - 8} cy={item.y + 35} r={10} fill="none" stroke={colors.accent} strokeWidth={1} />
    <circle cx={item.x + item.w / 2 + 8} cy={item.y + 35} r={10} fill="none" stroke={colors.accent} strokeWidth={1} />
    <text x={item.x + item.w / 2} y={item.y + 60} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="6" fontFamily="JetBrains Mono">TR1</text>
    {item.rating && <text x={item.x + item.w / 2} y={item.y + item.h + 10} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="4.5" fontFamily="JetBrains Mono">{item.rating}</text>}
  </g>
);

const SurgeSVG = ({ item, colors }: { item: PanelItem; colors: typeof typeColors['surge'] }) => (
  <g>
    <rect x={item.x} y={item.y} width={item.w} height={item.h} rx={2} fill={colors.fill} stroke={colors.stroke} strokeWidth={0.8} />
    <text x={item.x + item.w / 2} y={item.y + 36} textAnchor="middle" fill={colors.accent} fontSize="16">⚡</text>
    <text x={item.x + item.w / 2} y={item.y + 55} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="6" fontFamily="JetBrains Mono">SPD</text>
    {item.rating && <text x={item.x + item.w / 2} y={item.y + item.h + 10} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="5" fontFamily="JetBrains Mono">{item.rating}</text>}
  </g>
);

const TerminalSVG = ({ item, colors }: { item: PanelItem; colors: typeof typeColors['terminal'] }) => (
  <g>
    <rect x={item.x} y={item.y} width={item.w} height={item.h} rx={1} fill={colors.fill} stroke={colors.stroke} strokeWidth={0.8} />
    {Array.from({ length: 8 }).map((_, i) => (
      <g key={i}>
        <rect x={item.x + 4 + i * 9} y={item.y + 8} width={7} height={item.h - 16} rx={1}
          fill={i < 3 ? 'hsl(var(--safety-red))' : i === 3 ? 'hsl(var(--safety-blue))' : i === 4 ? 'hsl(var(--safety-yellow))' : 'hsl(var(--steel))'} opacity={0.4} />
        <text x={item.x + 7.5 + i * 9} y={item.y + item.h - 4} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="4" fontFamily="JetBrains Mono">{i + 1}</text>
      </g>
    ))}
    <text x={item.x + item.w / 2} y={item.y - 4} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="6" fontFamily="JetBrains Mono">TB1</text>
  </g>
);

const renderItem = (item: PanelItem, live: LiveState) => {
  const colors = typeColors[item.type];
  switch (item.type) {
    case 'contactor': return <ContactorSVG item={item} colors={colors} live={live} />;
    case 'fuse': return <FuseSVG item={item} colors={colors} live={live} />;
    case 'breaker': return <BreakerSVG item={item} colors={colors} live={live} />;
    case 'drive': return <DriveSVG item={item} colors={colors} live={live} />;
    case 'plc': return <PLCSvg item={item} colors={colors} live={live} />;
    case 'relay': return <RelaySVG item={item} colors={colors} live={live} />;
    case 'transformer': return <TransformerSVG item={item} colors={colors} />;
    case 'surge': return <SurgeSVG item={item} colors={colors} />;
    case 'terminal': return <TerminalSVG item={item} colors={colors} />;
    default: return null;
  }
};

const PanelInterior = ({ selectedId, onSelect, showWires = false, selectedWireId = null, onWireSelect }: Props) => {
  const { animationState, elevatorStatus, ioSignals, activeFaultId } = useElevatorStore();

  const activeFault = faultScenarios.find(f => f.id === activeFaultId);
  const affected = activeFault?.affectedComponents || [];

  const getSignalValue = (id: string) => {
    const sig = ioSignals.find(s => s.id === id);
    return Number(sig?.value || 0);
  };

  const live: LiveState = {
    contactorPulled: animationState.contactorPulled,
    isMoving: animationState.isMoving,
    brakeOpen: animationState.brakeOpen,
    direction: elevatorStatus.direction,
    driveFreq: getSignalValue('ao-drive-freq'),
    driveVoltage: getSignalValue('ao-drive-voltage'),
    motorCurrent: getSignalValue('ai-motor-current'),
    safetyChainOk: elevatorStatus.safetyChainOk,
    hasFault: activeFaultId !== null,
    affectedComponents: affected,
    faultName: activeFault?.name || '',
  };

  const interactiveItems = panelItems.filter(i => i.type !== 'din-rail' && i.type !== 'cable-channel');
  const dinRails = panelItems.filter(i => i.type === 'din-rail');
  const cableChannels = panelItems.filter(i => i.type === 'cable-channel');

  return (
    <svg viewBox="0 0 560 560" className="w-full h-full" style={{ minHeight: 400 }}>
      <defs>
        <pattern id="panel-texture" width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="4" fill="hsl(var(--panel-bg))" />
          <circle cx="2" cy="2" r="0.3" fill="hsl(var(--steel-dark))" opacity="0.3" />
        </pattern>
        <linearGradient id="din-rail-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="hsl(200 5% 72%)" />
          <stop offset="50%" stopColor="hsl(200 5% 58%)" />
          <stop offset="100%" stopColor="hsl(200 5% 48%)" />
        </linearGradient>
        <linearGradient id="cable-ch-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="hsl(220 10% 22%)" />
          <stop offset="100%" stopColor="hsl(220 10% 16%)" />
        </linearGradient>
        <filter id="selected-glow">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feFlood floodColor="hsl(38, 92%, 50%)" floodOpacity="0.5" result="color" />
          <feComposite in="color" in2="blur" operator="in" result="shadow" />
          <feMerge>
            <feMergeNode in="shadow" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Panel back plate */}
      <rect x={5} y={5} width={550} height={550} rx={4} fill="url(#panel-texture)" stroke="hsl(var(--panel-border))" strokeWidth={2} />

      {/* Mounting holes */}
      {[{ x: 15, y: 15 }, { x: 535, y: 15 }, { x: 15, y: 540 }, { x: 535, y: 540 }].map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={4} fill="hsl(var(--steel-dark))" stroke="hsl(var(--steel))" strokeWidth={0.5} />
      ))}

      {/* Fault banner inside SVG */}
      {activeFault && (
        <g>
          <rect x={45} y={535} width={465} height={18} rx={2} fill="hsl(var(--safety-red) / 0.15)" stroke="hsl(var(--safety-red) / 0.4)" strokeWidth={0.5} />
          <motion.text x={280} y={547} textAnchor="middle" fill="hsl(var(--safety-red))" fontSize="6" fontFamily="JetBrains Mono" fontWeight="bold"
            animate={{ opacity: [1, 0.5, 1] }} transition={{ duration: 1, repeat: Infinity }}>
            ⚠ ARIZA: {activeFault.name} — Etkilenen: {affected.length} bileşen
          </motion.text>
        </g>
      )}

      {/* Cable channels */}
      {cableChannels.map(ch => (
        <g key={ch.id}>
          <rect x={ch.x} y={ch.y} width={ch.w} height={ch.h} rx={1} fill="url(#cable-ch-grad)" stroke="hsl(220 8% 25%)" strokeWidth={0.8} />
          {ch.w > ch.h
            ? Array.from({ length: Math.floor(ch.w / 12) }).map((_, i) => (
              <rect key={i} x={ch.x + 6 + i * 12} y={ch.y + 4} width={2} height={ch.h - 8} rx={0.5} fill="hsl(220 8% 12%)" opacity={0.5} />
            ))
            : Array.from({ length: Math.floor(ch.h / 12) }).map((_, i) => (
              <rect key={i} x={ch.x + 4} y={ch.y + 6 + i * 12} width={ch.w - 8} height={2} rx={0.5} fill="hsl(220 8% 12%)" opacity={0.5} />
            ))
          }
        </g>
      ))}

      {/* DIN Rails */}
      {dinRails.map(rail => (
        <g key={rail.id}>
          <rect x={rail.x} y={rail.y} width={rail.w} height={rail.h} rx={0.5} fill="url(#din-rail-grad)" />
          <line x1={rail.x} y1={rail.y + 1} x2={rail.x + rail.w} y2={rail.y + 1} stroke="hsl(200 5% 75%)" strokeWidth={0.5} />
          <line x1={rail.x} y1={rail.y + rail.h - 1} x2={rail.x + rail.w} y2={rail.y + rail.h - 1} stroke="hsl(200 5% 42%)" strokeWidth={0.5} />
        </g>
      ))}

      {/* Section labels */}
      <text x={280} y={68} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono" opacity={0.6}>GÜÇ BÖLÜMÜ</text>
      <text x={280} y={218} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono" opacity={0.6}>MOTOR KONTROL</text>
      <text x={280} y={398} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono" opacity={0.6}>KUMANDA & I/O</text>

      {/* Interactive items with live state */}
      {interactiveItems.map(item => {
        const isSelected = selectedId === item.id;
        return (
          <g key={item.id}
            onClick={() => onSelect(isSelected ? null : item.id)}
            className="cursor-pointer"
            filter={isSelected ? 'url(#selected-glow)' : undefined}
          >
            {renderItem(item, live)}
            <motion.rect
              x={item.x - 1} y={item.y - 1}
              width={item.w + 2} height={item.h + 2}
              rx={3} fill="transparent"
              stroke={isSelected ? 'hsl(var(--primary))' : 'transparent'}
              strokeWidth={isSelected ? 2 : 0}
              whileHover={{ stroke: 'hsl(var(--primary))', strokeWidth: 1.5, strokeOpacity: 0.6 }}
            />
          </g>
        );
      })}

      {/* Interactive Wire Routes */}
      {showWires && wireRoutes.map(wire => {
        const pts = wire.points;
        const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ');
        const isWireSelected = selectedWireId === wire.id;
        const isRelated = selectedId && (wire.from === selectedId || wire.to === selectedId);
        const baseOpacity = isWireSelected ? 1 : isRelated ? 0.8 : 0.35;
        const strokeW = isWireSelected ? 2.5 : isRelated ? 2 : 1.2;

        return (
          <g key={wire.id}>
            {/* Clickable hit area (wider invisible path) */}
            <path d={pathD} fill="none" stroke="transparent" strokeWidth={10}
              className="cursor-pointer"
              onClick={(e) => { e.stopPropagation(); onWireSelect?.(isWireSelected ? null : wire.id); }}
            />
            {/* Visible wire */}
            <motion.path d={pathD} fill="none"
              stroke={wire.color} strokeWidth={strokeW} strokeLinecap="round" strokeLinejoin="round"
              opacity={baseOpacity}
              animate={isWireSelected ? { opacity: [1, 0.6, 1] } : {}}
              transition={isWireSelected ? { duration: 1.5, repeat: Infinity } : {}}
            />
            {/* Signal flow dots animation for selected wire */}
            {isWireSelected && (
              <motion.circle r={3} fill={wire.color}>
                <animateMotion dur="1.5s" repeatCount="indefinite" path={pathD} />
              </motion.circle>
            )}
            {/* Wire junction dots */}
            {pts.slice(1, -1).map((p, i) => (
              <circle key={i} cx={p[0]} cy={p[1]} r={isWireSelected ? 2 : 1.2} fill={wire.color} opacity={baseOpacity} />
            ))}
            {/* Label on selected wire */}
            {isWireSelected && pts.length >= 2 && (
              <g>
                <rect x={pts[0][0] - 2} y={pts[0][1] - 12} width={wire.signal.length * 5 + 8} height={12} rx={2}
                  fill="hsl(var(--card))" stroke={wire.color} strokeWidth={0.8} />
                <text x={pts[0][0] + 2} y={pts[0][1] - 3} fill={wire.color} fontSize="6" fontFamily="JetBrains Mono" fontWeight="bold">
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
