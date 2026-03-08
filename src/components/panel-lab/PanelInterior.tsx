import { motion } from 'framer-motion';

export interface PanelItem {
  id: string;
  label: string;
  labelEn: string;
  type: 'contactor' | 'fuse' | 'breaker' | 'terminal' | 'relay' | 'plc' | 'drive' | 'transformer' | 'surge' | 'din-rail' | 'cable-channel';
  x: number;
  y: number;
  w: number;
  h: number;
  componentId?: string; // links to elevatorComponents
  status?: 'on' | 'off' | 'fault';
  rating?: string;
}

// Realistic control panel layout - items positioned on DIN rails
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

// Type-based color mapping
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
}

// Individual renderers per type
const ContactorSVG = ({ item, colors }: { item: PanelItem; colors: typeof typeColors['contactor'] }) => (
  <g>
    <rect x={item.x} y={item.y} width={item.w} height={item.h} rx={2} fill={colors.fill} stroke={colors.stroke} strokeWidth={1} />
    {/* Coil symbol */}
    <rect x={item.x + 5} y={item.y + item.h - 28} width={item.w - 10} height={18} rx={1} fill="none" stroke={colors.accent} strokeWidth={0.8} />
    <text x={item.x + item.w / 2} y={item.y + item.h - 16} textAnchor="middle" fill={colors.accent} fontSize="7" fontFamily="JetBrains Mono">A1-A2</text>
    {/* Contact indicators */}
    {[0, 1, 2].map(i => (
      <g key={i}>
        <circle cx={item.x + 12 + i * 14} cy={item.y + 14} r={3} fill="none" stroke={colors.accent} strokeWidth={0.7} />
        <line x1={item.x + 12 + i * 14} y1={item.y + 20} x2={item.x + 12 + i * 14} y2={item.y + 30}
          stroke={item.status === 'on' ? 'hsl(var(--safety-green))' : 'hsl(var(--steel))'} strokeWidth={1.2} />
      </g>
    ))}
    {/* Status LED */}
    <circle cx={item.x + item.w - 8} cy={item.y + 8} r={3}
      fill={item.status === 'on' ? 'hsl(var(--safety-green))' : item.status === 'fault' ? 'hsl(var(--safety-red))' : 'hsl(var(--steel-dark))'} />
    {/* Label */}
    <text x={item.x + item.w / 2} y={item.y + item.h / 2 + 2} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="7" fontFamily="JetBrains Mono" fontWeight="500">{item.labelEn.split(' - ')[0]}</text>
    {item.rating && <text x={item.x + item.w / 2} y={item.y + item.h / 2 + 14} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="6" fontFamily="JetBrains Mono">{item.rating}</text>}
  </g>
);

const FuseSVG = ({ item, colors }: { item: PanelItem; colors: typeof typeColors['fuse'] }) => (
  <g>
    <rect x={item.x} y={item.y} width={item.w} height={item.h} rx={1} fill={colors.fill} stroke={colors.stroke} strokeWidth={0.8} />
    {/* Fuse body */}
    <rect x={item.x + 4} y={item.y + 18} width={item.w - 8} height={item.h - 36} rx={3} fill="none" stroke={colors.accent} strokeWidth={1} />
    <line x1={item.x + item.w / 2} y1={item.y + 22} x2={item.x + item.w / 2} y2={item.y + item.h - 22}
      stroke={colors.accent} strokeWidth={0.8} strokeDasharray="2,2" />
    {/* Terminal dots */}
    <circle cx={item.x + item.w / 2} cy={item.y + 8} r={2.5} fill="hsl(var(--copper))" />
    <circle cx={item.x + item.w / 2} cy={item.y + item.h - 8} r={2.5} fill="hsl(var(--copper))" />
    {/* Rating */}
    {item.rating && <text x={item.x + item.w / 2} y={item.y + item.h + 10} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="5" fontFamily="JetBrains Mono">{item.rating}</text>}
    <text x={item.x + item.w / 2} y={item.y - 4} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="6" fontFamily="JetBrains Mono">{item.labelEn.split(' - ')[0] || item.id.toUpperCase()}</text>
  </g>
);

const BreakerSVG = ({ item, colors }: { item: PanelItem; colors: typeof typeColors['breaker'] }) => (
  <g>
    <rect x={item.x} y={item.y} width={item.w} height={item.h} rx={2} fill={colors.fill} stroke={colors.stroke} strokeWidth={1.2} />
    {/* Handle */}
    <rect x={item.x + 10} y={item.y + 15} width={item.w - 20} height={25} rx={3} fill={item.status === 'on' ? 'hsl(var(--safety-green))' : colors.accent} />
    <text x={item.x + item.w / 2} y={item.y + 32} textAnchor="middle" fill="hsl(var(--background))" fontSize="7" fontFamily="JetBrains Mono" fontWeight="bold">
      {item.status === 'on' ? 'ON' : 'OFF'}
    </text>
    {/* Phase labels */}
    {['L1', 'L2', 'L3'].map((p, i) => (
      <text key={p} x={item.x + 10 + i * 14} y={item.y + 56} textAnchor="middle" fill="hsl(var(--safety-red))" fontSize="5" fontFamily="JetBrains Mono">{p}</text>
    ))}
    {/* Terminals */}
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

const DriveSVG = ({ item, colors }: { item: PanelItem; colors: typeof typeColors['drive'] }) => (
  <g>
    <rect x={item.x} y={item.y} width={item.w} height={item.h} rx={3} fill={colors.fill} stroke={colors.stroke} strokeWidth={1.5} />
    {/* Display area */}
    <rect x={item.x + 8} y={item.y + 12} width={item.w - 16} height={28} rx={2} fill="hsl(220 20% 6%)" stroke={colors.accent} strokeWidth={0.5} />
    <text x={item.x + item.w / 2} y={item.y + 28} textAnchor="middle" fill={colors.accent} fontSize="10" fontFamily="JetBrains Mono" fontWeight="bold">0.0 Hz</text>
    {/* Brand area */}
    <text x={item.x + item.w / 2} y={item.y + 55} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="7" fontFamily="JetBrains Mono">VVVF</text>
    <text x={item.x + item.w / 2} y={item.y + 67} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="6" fontFamily="JetBrains Mono">{item.rating}</text>
    {/* Status LEDs */}
    {['RUN', 'FLT', 'PWR'].map((l, i) => (
      <g key={l}>
        <circle cx={item.x + 18 + i * 22} cy={item.y + item.h - 25} r={3}
          fill={l === 'PWR' && item.status === 'on' ? 'hsl(var(--safety-green))' : l === 'FLT' && item.status === 'fault' ? 'hsl(var(--safety-red))' : 'hsl(var(--steel-dark))'} />
        <text x={item.x + 18 + i * 22} y={item.y + item.h - 16} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="5" fontFamily="JetBrains Mono">{l}</text>
      </g>
    ))}
    {/* Terminal screws bottom */}
    {[0, 1, 2, 3, 4, 5].map(i => (
      <circle key={i} cx={item.x + 10 + i * 13} cy={item.y + item.h - 6} r={2} fill="hsl(var(--copper))" />
    ))}
    <text x={item.x + item.w / 2} y={item.y - 4} textAnchor="middle" fill={colors.accent} fontSize="7" fontFamily="JetBrains Mono" fontWeight="bold">VFD</text>
  </g>
);

const PLCSvg = ({ item, colors }: { item: PanelItem; colors: typeof typeColors['plc'] }) => (
  <g>
    <rect x={item.x} y={item.y} width={item.w} height={item.h} rx={2} fill={colors.fill} stroke={colors.stroke} strokeWidth={1.2} />
    {/* Top LED row */}
    {Array.from({ length: Math.min(8, Math.floor((item.w - 10) / 8)) }).map((_, i) => (
      <circle key={i} cx={item.x + 8 + i * 8} cy={item.y + 12} r={2}
        fill={i % 3 === 0 ? 'hsl(var(--safety-green))' : 'hsl(var(--steel-dark))'} />
    ))}
    {/* Label */}
    <text x={item.x + item.w / 2} y={item.y + item.h / 2 + 4} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="7" fontFamily="JetBrains Mono" fontWeight="500">
      {item.id === 'plc1' ? 'MAIN CPU' : item.id === 'ard' ? 'ARD' : item.label}
    </text>
    {item.rating && <text x={item.x + item.w / 2} y={item.y + item.h / 2 + 16} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="5" fontFamily="JetBrains Mono">{item.rating}</text>}
    {/* Terminal screws */}
    {Array.from({ length: Math.floor((item.w - 10) / 10) }).map((_, i) => (
      <circle key={i} cx={item.x + 8 + i * 10} cy={item.y + item.h - 7} r={1.8} fill="hsl(var(--copper))" />
    ))}
    {/* Status LED */}
    <circle cx={item.x + item.w - 10} cy={item.y + 12} r={3}
      fill={item.status === 'on' ? 'hsl(var(--safety-green))' : item.status === 'fault' ? 'hsl(var(--safety-red))' : 'hsl(var(--steel-dark))'} />
  </g>
);

const RelaySVG = ({ item, colors }: { item: PanelItem; colors: typeof typeColors['relay'] }) => (
  <g>
    <rect x={item.x} y={item.y} width={item.w} height={item.h} rx={1.5} fill={colors.fill} stroke={colors.stroke} strokeWidth={0.8} />
    <circle cx={item.x + item.w / 2} cy={item.y + 18} r={6} fill="none" stroke={colors.accent} strokeWidth={0.8} />
    <text x={item.x + item.w / 2} y={item.y + 20} textAnchor="middle" fill={colors.accent} fontSize="6" fontFamily="JetBrains Mono">K</text>
    <text x={item.x + item.w / 2} y={item.y + item.h / 2 + 10} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="5.5" fontFamily="JetBrains Mono">{item.id.toUpperCase()}</text>
    {item.rating && <text x={item.x + item.w / 2} y={item.y + item.h - 8} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="4.5" fontFamily="JetBrains Mono">{item.rating}</text>}
  </g>
);

const TransformerSVG = ({ item, colors }: { item: PanelItem; colors: typeof typeColors['transformer'] }) => (
  <g>
    <rect x={item.x} y={item.y} width={item.w} height={item.h} rx={2} fill={colors.fill} stroke={colors.stroke} strokeWidth={1} />
    {/* Coil symbols */}
    <circle cx={item.x + item.w / 2 - 8} cy={item.y + 35} r={10} fill="none" stroke={colors.accent} strokeWidth={1} />
    <circle cx={item.x + item.w / 2 + 8} cy={item.y + 35} r={10} fill="none" stroke={colors.accent} strokeWidth={1} />
    <text x={item.x + item.w / 2} y={item.y + 60} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="6" fontFamily="JetBrains Mono">TR1</text>
    {item.rating && <text x={item.x + item.w / 2} y={item.y + item.h + 10} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="4.5" fontFamily="JetBrains Mono">{item.rating}</text>}
  </g>
);

const SurgeSVG = ({ item, colors }: { item: PanelItem; colors: typeof typeColors['surge'] }) => (
  <g>
    <rect x={item.x} y={item.y} width={item.w} height={item.h} rx={2} fill={colors.fill} stroke={colors.stroke} strokeWidth={0.8} />
    {/* Lightning symbol */}
    <text x={item.x + item.w / 2} y={item.y + 36} textAnchor="middle" fill={colors.accent} fontSize="16">⚡</text>
    <text x={item.x + item.w / 2} y={item.y + 55} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="6" fontFamily="JetBrains Mono">SPD</text>
    {item.rating && <text x={item.x + item.w / 2} y={item.y + item.h + 10} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="5" fontFamily="JetBrains Mono">{item.rating}</text>}
  </g>
);

const TerminalSVG = ({ item, colors }: { item: PanelItem; colors: typeof typeColors['terminal'] }) => (
  <g>
    <rect x={item.x} y={item.y} width={item.w} height={item.h} rx={1} fill={colors.fill} stroke={colors.stroke} strokeWidth={0.8} />
    {/* Terminal blocks */}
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

const renderItem = (item: PanelItem) => {
  const colors = typeColors[item.type];
  switch (item.type) {
    case 'contactor': return <ContactorSVG item={item} colors={colors} />;
    case 'fuse': return <FuseSVG item={item} colors={colors} />;
    case 'breaker': return <BreakerSVG item={item} colors={colors} />;
    case 'drive': return <DriveSVG item={item} colors={colors} />;
    case 'plc': return <PLCSvg item={item} colors={colors} />;
    case 'relay': return <RelaySVG item={item} colors={colors} />;
    case 'transformer': return <TransformerSVG item={item} colors={colors} />;
    case 'surge': return <SurgeSVG item={item} colors={colors} />;
    case 'terminal': return <TerminalSVG item={item} colors={colors} />;
    default: return null;
  }
};

const PanelInterior = ({ selectedId, onSelect }: Props) => {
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

      {/* Cable channels */}
      {cableChannels.map(ch => (
        <g key={ch.id}>
          <rect x={ch.x} y={ch.y} width={ch.w} height={ch.h} rx={1} fill="url(#cable-ch-grad)" stroke="hsl(220 8% 25%)" strokeWidth={0.8} />
          {/* Slots pattern */}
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
          {/* DIN rail lip detail */}
          <line x1={rail.x} y1={rail.y + 1} x2={rail.x + rail.w} y2={rail.y + 1} stroke="hsl(200 5% 75%)" strokeWidth={0.5} />
          <line x1={rail.x} y1={rail.y + rail.h - 1} x2={rail.x + rail.w} y2={rail.y + rail.h - 1} stroke="hsl(200 5% 42%)" strokeWidth={0.5} />
        </g>
      ))}

      {/* Section labels */}
      <text x={280} y={68} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono" opacity={0.6}>GÜÇ BÖLÜMÜ</text>
      <text x={280} y={218} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono" opacity={0.6}>MOTOR KONTROL</text>
      <text x={280} y={398} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono" opacity={0.6}>KUMANDA & I/O</text>

      {/* Interactive items */}
      {interactiveItems.map(item => {
        const isSelected = selectedId === item.id;
        return (
          <g key={item.id}
            onClick={() => onSelect(isSelected ? null : item.id)}
            className="cursor-pointer"
            filter={isSelected ? 'url(#selected-glow)' : undefined}
          >
            {renderItem(item)}
            {/* Hover overlay */}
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

      {/* Wire runs (simplified) */}
      {/* Main power bus */}
      <line x1={85} y1={160} x2={85} y2={170} stroke="hsl(var(--safety-red))" strokeWidth={1} opacity={0.5} />
      <line x1={85} y1={190} x2={85} y2={230} stroke="hsl(var(--safety-red))" strokeWidth={1} opacity={0.5} />
      {/* Control wires */}
      <line x1={110} y1={500} x2={110} y2={510} stroke="hsl(var(--accent))" strokeWidth={0.6} opacity={0.4} />
      <line x1={350} y1={340} x2={350} y2={345} stroke="hsl(var(--safety-green))" strokeWidth={0.6} opacity={0.4} />
    </svg>
  );
};

export default PanelInterior;
