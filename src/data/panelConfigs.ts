import { type PanelItem, type WireRoute } from '@/components/panel-lab/PanelInterior';
import { type ElevatorTypeId } from '@/data/elevatorTypes';
import { type ControllerBoardId, controllerBoards } from '@/store/elevatorStore';

// ═══════════════════════════════════════
// SHARED: Infrastructure items generator
// ═══════════════════════════════════════
const makeInfrastructure = (): PanelItem[] => [
  { id: 'cc-top', label: 'Kablo Kanalı (Üst)', labelEn: 'Cable Channel Top', type: 'cable-channel', x: 45, y: 225, w: 630, h: 28 },
  { id: 'cc-mid', label: 'Kablo Kanalı (Orta)', labelEn: 'Cable Channel Mid', type: 'cable-channel', x: 45, y: 460, w: 630, h: 28 },
  { id: 'cc-bot', label: 'Kablo Kanalı (Alt)', labelEn: 'Cable Channel Bottom', type: 'cable-channel', x: 45, y: 700, w: 630, h: 28 },
  { id: 'cc-bot2', label: 'Kablo Kanalı (Alt 2)', labelEn: 'Cable Channel Bottom 2', type: 'cable-channel', x: 45, y: 860, w: 630, h: 28 },
  { id: 'cc-left', label: 'Kablo Kanalı (Sol)', labelEn: 'Cable Channel Left', type: 'cable-channel', x: 22, y: 70, w: 22, h: 815 },
  { id: 'cc-right', label: 'Kablo Kanalı (Sağ)', labelEn: 'Cable Channel Right', type: 'cable-channel', x: 676, y: 70, w: 22, h: 815 },
  { id: 'din1', label: 'DIN Ray 1', labelEn: 'DIN Rail 1', type: 'din-rail', x: 50, y: 84, w: 620, h: 8 },
  { id: 'din2', label: 'DIN Ray 2', labelEn: 'DIN Rail 2', type: 'din-rail', x: 50, y: 302, w: 620, h: 8 },
  { id: 'din3', label: 'DIN Ray 3', labelEn: 'DIN Rail 3', type: 'din-rail', x: 50, y: 496, w: 620, h: 8 },
  { id: 'din4', label: 'DIN Ray 4', labelEn: 'DIN Rail 4', type: 'din-rail', x: 50, y: 732, w: 620, h: 8 },
  // PE Ground Bar
  { id: 'pe-bar', label: 'Topraklama Barası', labelEn: 'PE Ground Bar', type: 'pe-bar', x: 50, y: 895, w: 620, h: 22 },
];

// Build controller board item from spec
const integratedDriveBoards: ControllerBoardId[] = ['arcode', 'otis-gecb', 'kone-lcecpu', 'schindler-miconic', 'tk-mc2'];

const makeControllerItem = (boardId: ControllerBoardId, x = 70, y = 500, w = 160, h = 130): PanelItem => {
  const board = controllerBoards.find(b => b.id === boardId) || controllerBoards[0];
  const hasIntDrive = integratedDriveBoards.includes(boardId);
  return {
    id: 'plc1',
    label: hasIntDrive ? `${board.brand} ${board.name} (Entegre Sürücü)` : `${board.brand} ${board.name}`,
    labelEn: hasIntDrive ? `${board.name} Integrated Drive` : `${board.name} Main Board`,
    type: boardId === 'generic-plc' ? 'plc' : boardId === 'relay-classic' ? 'plc' : 'arkel-board',
    x, y,
    w: hasIntDrive ? 200 : w,
    h: hasIntDrive ? 160 : h,
    componentId: 'control-board',
    status: 'on',
    boardModel: boardId,
    rating: hasIntDrive ? 'Entegre VVVF Sürücü' : boardId === 'relay-classic' ? 'Röle Mantığı' : undefined,
  } as PanelItem;
};

const isIntegratedDrive = (boardId: ControllerBoardId) => integratedDriveBoards.includes(boardId);

const filterArcodeVfd = (items: PanelItem[], boardId: ControllerBoardId): PanelItem[] => {
  if (!isIntegratedDrive(boardId)) return items;
  return items.map(item => {
    if (item.id === 'vfd') return null;
    if (item.id === 'speed-ctrl') {
      const board = controllerBoards.find(b => b.id === boardId);
      return { ...item, label: `Hız Kontrol (${board?.name || 'Entegre'})`, labelEn: 'Speed Ctrl (Integrated)', rating: 'Entegre Sürücü' };
    }
    return item;
  }).filter(Boolean) as PanelItem[];
};

const filterArcodeWires = (wires: WireRoute[], boardId: ControllerBoardId): WireRoute[] => {
  if (!isIntegratedDrive(boardId)) return wires;
  const boardName = controllerBoards.find(b => b.id === boardId)?.name || 'Entegre';
  return wires.map(w => {
    if (w.from === 'vfd' || w.to === 'vfd') {
      if (w.id === 'w-ol1-vfd') {
        return { ...w, to: 'plc1', signal: `Motor Besleme (${boardName})`, signalEn: 'Motor Feed (Integrated)', description: `Termik röleden ${boardName} entegre sürücüye.`, points: [[480, 380], [480, 460], [80, 460], [80, 500]] };
      }
      if (w.id === 'w-plc-vfd') {
        return null;
      }
      return { ...w, from: w.from === 'vfd' ? 'plc1' : w.from, to: w.to === 'vfd' ? 'plc1' : w.to };
    }
    return w;
  }).filter(Boolean) as WireRoute[];
};

// ═══════════════════════════════════════
// MRL - DİŞLİSİZ
// ═══════════════════════════════════════
const mrlPanelItems = (boardId: ControllerBoardId): PanelItem[] => [
  // Power row
  { id: 'q1', label: 'Ana Şalter', labelEn: 'Q1 - Main Switch', type: 'breaker', x: 70, y: 90, w: 70, h: 120, componentId: 'main-switch', status: 'on', rating: '3×63A' },
  { id: 'f1', label: 'Ana Sigorta L1', labelEn: 'F1', type: 'fuse', x: 160, y: 100, w: 30, h: 110, rating: '25A gG' },
  { id: 'f2', label: 'Ana Sigorta L2', labelEn: 'F2', type: 'fuse', x: 198, y: 100, w: 30, h: 110, rating: '25A gG' },
  { id: 'f3', label: 'Ana Sigorta L3', labelEn: 'F3', type: 'fuse', x: 236, y: 100, w: 30, h: 110, rating: '25A gG' },
  { id: 'spd1', label: 'Parafudr', labelEn: 'SPD1 - Surge Protector', type: 'surge', x: 290, y: 95, w: 60, h: 115, rating: 'Type 2' },
  { id: 'f4', label: 'Kumanda Sigortası', labelEn: 'F4 - Control Fuse', type: 'fuse', x: 375, y: 100, w: 30, h: 110, rating: '6A gG' },
  { id: 'f5', label: 'Aydınlatma Sigortası', labelEn: 'F5 - Lighting Fuse', type: 'fuse', x: 413, y: 100, w: 30, h: 110, rating: '10A gG' },
  { id: 'tr1', label: 'Trafo', labelEn: 'TR1 - Transformer', type: 'transformer', x: 470, y: 90, w: 80, h: 120, rating: '400/24V 100VA' },
  { id: 'f6', label: 'Fren Sigortası', labelEn: 'F6 - Brake Fuse', type: 'fuse', x: 575, y: 100, w: 30, h: 110, rating: '10A gG' },
  // Motor control row
  { id: 'km1', label: 'Ana Kontaktör', labelEn: 'KM1 - Main Contactor', type: 'contactor', x: 70, y: 310, w: 75, h: 120, componentId: 'main-contactor', status: 'off', rating: 'LC1-D25' },
  { id: 'km2', label: 'Yukarı Kontaktör', labelEn: 'KM2 - Up Contactor', type: 'contactor', x: 160, y: 310, w: 75, h: 120, componentId: 'main-contactor', status: 'off', rating: 'LC1-D18' },
  { id: 'km3', label: 'Aşağı Kontaktör', labelEn: 'KM3 - Down Contactor', type: 'contactor', x: 250, y: 310, w: 75, h: 120, componentId: 'main-contactor', status: 'off', rating: 'LC1-D18' },
  { id: 'km4', label: 'Fren Kontaktörü', labelEn: 'KM4 - Brake Contactor', type: 'contactor', x: 340, y: 310, w: 75, h: 120, componentId: 'brake', status: 'off', rating: 'LC1-D09' },
  { id: 'ol1', label: 'Termik Röle', labelEn: 'OL1 - Thermal Overload', type: 'relay', x: 430, y: 310, w: 65, h: 120, rating: '12-18A' },
  { id: 'vfd', label: 'VVVF Sürücü', labelEn: 'VFD - Variable Freq Drive', type: 'drive', x: 520, y: 285, w: 140, h: 175, componentId: 'vvvf-drive', status: 'on', rating: '7.5kW' },
  // Koruma elemanları
  { id: 'd1', label: 'Fren Diyot', labelEn: 'D1 - Brake Diode', type: 'diode-block', x: 430, y: 440, w: 28, h: 30 },
  { id: 'd2', label: 'Kontaktör Varistör', labelEn: 'D2 - Varistor', type: 'diode-block', x: 465, y: 440, w: 28, h: 30 },
  // Motor thermistor protection
  { id: 'ptc1', label: 'Termistör Koruma', labelEn: 'PTC1 - Thermistor Relay', type: 'thermistor-relay', x: 510, y: 440, w: 45, h: 80, rating: 'LT3SA00M' },
  // Control — dynamic board
  makeControllerItem(boardId),
  // KBK/XK Expansion cards
  { id: 'kbk2', label: 'KBK2', labelEn: 'KBK2 - I/O Expansion', type: 'kbk-card', x: 245, y: 510, w: 100, h: 55, componentId: 'control-board',
    terminalNumbers: ['190', 'BC', 'G2', 'G', 'F', 'D', 'C', 'B', 'A', 'O2', 'I3', 'I3', '32', '31', 'S1B', 'S1A'] },
  { id: 'kbk3', label: 'KBK3', labelEn: 'KBK3 - I/O Expansion', type: 'kbk-card', x: 355, y: 510, w: 100, h: 55, componentId: 'control-board',
    terminalNumbers: ['X16', 'X15', 'X14', 'X13', 'X12', 'X11', 'X10', 'X9', 'X8', 'X7', 'X6', 'X5', 'X4', 'X3', 'S2A', 'S2B'] },
  { id: 'xk1', label: 'XK1', labelEn: 'XK1 - Signal Card', type: 'kbk-card', x: 245, y: 575, w: 70, h: 50, componentId: 'control-board',
    terminalNumbers: ['869', '869', 'S00', 'S01', '804', 'YAN', 'DEP', '805', 'VAT'] },
  // Zaman röleleri
  { id: 'tmr1', label: 'Kapı Zaman Rölesi', labelEn: 'TMR1 - Door Timer', type: 'timer-relay', x: 470, y: 510, w: 45, h: 80, rating: '0-30s' },
  { id: 'tmr2', label: 'Park Zaman Rölesi', labelEn: 'TMR2 - Park Timer', type: 'timer-relay', x: 525, y: 510, w: 45, h: 80, rating: '0-120s' },
  // Safety & rescue
  { id: 'k1', label: 'Emniyet Rölesi', labelEn: 'K1 - Safety Relay', type: 'relay', x: 580, y: 515, w: 45, h: 75, rating: 'PNOZ X3' },
  { id: 'ard', label: 'Kurtarıcı (ARD)', labelEn: 'ARD - Rescue', type: 'plc', x: 635, y: 510, w: 50, h: 85, componentId: 'rescue-device', status: 'on', rating: '24V/7Ah' },
  // Auxiliary relays (ara röleler)
  { id: 'kr1', label: 'Ara Röle 1 (Fren)', labelEn: 'KR1 - Aux Relay Brake', type: 'relay', x: 580, y: 600, w: 40, h: 60, rating: 'Finder 55.32' },
  { id: 'kr2', label: 'Ara Röle 2 (Kapı)', labelEn: 'KR2 - Aux Relay Door', type: 'relay', x: 625, y: 600, w: 40, h: 60, rating: 'Finder 55.32' },
  // Terminal bars with real numbering
  { id: 'tb1', label: 'Klemens Barası (Güç)', labelEn: 'TB1 - Power Terminals', type: 'terminal', x: 50, y: 660, w: 310, h: 45,
    terminalNumbers: ['100', '1000', '100', '140', '135', '130', '120', '119', '118', '115', '113', '112', '111', '110', '2', '1', 'MP', '1F', 'T2', 'T1', '2001', '2000', '810', '840'],
    terminalColors: ['#cc3333', '#cc3333', '#cc3333', '#eab308', '#eab308', '#eab308', '#eab308', '#eab308', '#eab308', '#eab308', '#888', '#888', '#888', '#888', '#6ba5d4', '#6ba5d4', '#c4956a', '#c4956a', '#888', '#888', '#6ba5d4', '#888', '#888', '#22aa44']
  },
  { id: 'tb2', label: 'Klemens Barası (Sinyal)', labelEn: 'TB2 - Signal Terminals', type: 'terminal', x: 380, y: 660, w: 240, h: 45,
    terminalNumbers: ['XKC', '81B', '61A', '80A', '80B', '60B', '400'],
    terminalColors: ['#22aa44', '#6ba5d4', '#6ba5d4', '#888', '#888', '#c4956a', '#c4956a']
  },
  // Field devices
  { id: 'speed-ctrl', label: 'Hız Kontrol Paneli', labelEn: 'Speed Controller', type: 'speed-ctrl', x: 70, y: 740, w: 140, h: 110, componentId: 'vvvf-drive', status: 'on', rating: '0-50Hz / 0-1.6m/s' },
  { id: 'car-top', label: 'Kabin Üstü Kumanda', labelEn: 'Car Top Station', type: 'car-top', x: 230, y: 740, w: 150, h: 110, componentId: 'cabin', status: 'on', rating: 'EN 81-20' },
  { id: 'door-card', label: 'Kapı Kartı', labelEn: 'Door Card', type: 'door-card', x: 400, y: 740, w: 140, h: 110, componentId: 'door-operator', status: 'on', rating: 'VVVF Door' },
  // Encoder card
  { id: 'enc1', label: 'Encoder Kartı', labelEn: 'ENC1 - Encoder Interface', type: 'encoder-card', x: 560, y: 740, w: 100, h: 80, rating: 'SinCos 1Vpp' },
  // UPS
  { id: 'ups1', label: 'Kesintisiz Güç', labelEn: 'UPS - Backup Power', type: 'ups', x: 560, y: 830, w: 100, h: 85, rating: '24V DC / 7Ah' },
  // Infrastructure
  ...makeInfrastructure(),
];

const mrlWireRoutes: WireRoute[] = [
  { id: 'w-q1-f1', from: 'q1', to: 'f1', signal: 'L1 Faz Hattı', signalEn: 'L1 Phase', description: '3 fazlı beslemenin L1 hattı.', color: 'hsl(var(--safety-red))', type: 'power', voltage: '400V AC', points: [[110, 220], [110, 238], [175, 238], [175, 220]] },
  { id: 'w-q1-f2', from: 'q1', to: 'f2', signal: 'L2 Faz Hattı', signalEn: 'L2 Phase', description: 'L2 hattı.', color: 'hsl(var(--safety-yellow))', type: 'power', voltage: '400V AC', points: [[118, 220], [118, 244], [215, 244], [215, 220]] },
  { id: 'w-q1-f3', from: 'q1', to: 'f3', signal: 'L3 Faz Hattı', signalEn: 'L3 Phase', description: 'L3 hattı.', color: 'hsl(var(--safety-blue))', type: 'power', voltage: '400V AC', points: [[126, 220], [126, 250], [255, 250], [255, 220]] },
  { id: 'w-f123-km1', from: 'f1', to: 'km1', signal: 'Güç Besleme', signalEn: 'Power Feed', description: 'Sigortalardan ana kontaktöre güç.', color: 'hsl(var(--safety-red))', type: 'power', voltage: '400V AC', points: [[175, 220], [175, 260], [105, 260], [105, 310]] },
  { id: 'w-km1-km2', from: 'km1', to: 'km2', signal: 'Yukarı Güç', signalEn: 'Up Power', description: 'Ana kontaktörden yukarı kontaktörüne.', color: 'hsl(var(--safety-red))', type: 'power', voltage: '400V AC', points: [[145, 380], [160, 380], [175, 380]] },
  { id: 'w-km1-km3', from: 'km1', to: 'km3', signal: 'Aşağı Güç', signalEn: 'Down Power', description: 'Ana kontaktörden aşağı kontaktörüne.', color: 'hsl(var(--safety-red))', type: 'power', voltage: '400V AC', points: [[145, 390], [200, 390], [250, 390]] },
  { id: 'w-km23-ol1', from: 'km2', to: 'ol1', signal: 'Motor Besleme', signalEn: 'Motor Feed', description: 'Yön kontaktörlerinden termik röleye.', color: 'hsl(var(--safety-red))', type: 'power', voltage: '400V AC', points: [[320, 380], [380, 380], [420, 380]] },
  { id: 'w-ol1-vfd', from: 'ol1', to: 'vfd', signal: 'Sürücü Besleme', signalEn: 'Drive Feed', description: 'Termik röleden VVVF sürücüye.', color: 'hsl(var(--safety-red))', type: 'power', voltage: '400V AC', points: [[480, 380], [510, 380], [530, 380]] },
  { id: 'w-f4-plc', from: 'f4', to: 'plc1', signal: 'Kumanda Beslemesi', signalEn: 'Control Power', description: 'PLC kumanda besleme.', color: 'hsl(var(--copper))', type: 'control', voltage: '230V AC', points: [[400, 220], [400, 260], [50, 260], [50, 530], [80, 530]] },
  { id: 'w-tr1-k1', from: 'tr1', to: 'k1', signal: '24V Kumanda', signalEn: '24V Control', description: '24V DC kumanda gerilimi.', color: 'hsl(var(--safety-green))', type: 'control', voltage: '24V DC', points: [[520, 220], [520, 260], [40, 260], [40, 560], [580, 560]] },
  { id: 'w-k1-plc', from: 'k1', to: 'plc1', signal: 'Emniyet Zinciri', signalEn: 'Safety Chain', description: 'Güvenlik zinciri durumu.', color: 'hsl(var(--safety-green))', type: 'safety', voltage: '24V DC', points: [[600, 580], [200, 580], [190, 570]] },
  { id: 'w-plc-vfd', from: 'plc1', to: 'vfd', signal: 'Hız Referansı', signalEn: 'Speed Reference', description: 'PLC\'den sürücüye hız referansı.', color: 'hsl(var(--accent))', type: 'signal', voltage: '0-10V Analog', points: [[190, 530], [680, 530], [680, 400], [650, 400]] },
  { id: 'w-plc-tb1', from: 'plc1', to: 'tb1', signal: 'Saha Sinyalleri', signalEn: 'Field I/O', description: 'Saha giriş/çıkış sinyalleri.', color: 'hsl(var(--accent))', type: 'signal', voltage: '24V DC', points: [[190, 560], [60, 560], [60, 680]] },
  { id: 'w-f6-km4', from: 'f6', to: 'km4', signal: 'Fren Besleme', signalEn: 'Brake Power', description: 'Fren kontaktörü besleme.', color: 'hsl(var(--copper))', type: 'control', voltage: '230V AC', points: [[590, 220], [590, 260], [690, 260], [690, 380], [400, 380]] },
  // New component wires
  { id: 'w-vfd-enc', from: 'vfd', to: 'enc1', signal: 'Encoder Sinyali', signalEn: 'Encoder Signal', description: 'VVVF sürücüden encoder kartına A/B/Z sinyal hattı.', color: 'hsl(var(--accent))', type: 'signal', voltage: '5V HTL', points: [[600, 460], [600, 700], [610, 700], [610, 740]] },
  { id: 'w-ptc-plc', from: 'ptc1', to: 'plc1', signal: 'PTC Koruma', signalEn: 'Thermistor Protection', description: 'Motor termistör koruma rölesi → PLC arıza girişi.', color: 'hsl(var(--safety-yellow))', type: 'safety', voltage: '24V DC', points: [[530, 520], [530, 550], [190, 550]] },
  { id: 'w-ups-tr1', from: 'ups1', to: 'tr1', signal: 'UPS Besleme', signalEn: 'UPS Power', description: 'Kesintisiz güç kaynağından trafo beslemesi.', color: 'hsl(var(--copper))', type: 'power', voltage: '24V DC', points: [[610, 830], [610, 700], [690, 700], [690, 220], [550, 220]] },
  { id: 'w-pe-tb1', from: 'pe-bar', to: 'tb1', signal: 'PE Toprak', signalEn: 'PE Ground', description: 'Topraklama barası bağlantısı.', color: 'hsl(90 60% 45%)', type: 'safety', voltage: 'PE', points: [[360, 895], [360, 705]] },
];

// ═══════════════════════════════════════
// MAKİNE DAİRELİ - DİŞLİLİ
// ═══════════════════════════════════════
const gearedPanelItems = (boardId: ControllerBoardId): PanelItem[] => [
  // Power section
  { id: 'q1', label: 'Ana Şalter', labelEn: 'Q1 - Main Switch', type: 'breaker', x: 70, y: 90, w: 70, h: 120, componentId: 'main-switch', status: 'on', rating: '3×80A' },
  { id: 'f1', label: 'Ana Sigorta L1', labelEn: 'F1', type: 'fuse', x: 160, y: 100, w: 30, h: 110, rating: '35A gG' },
  { id: 'f2', label: 'Ana Sigorta L2', labelEn: 'F2', type: 'fuse', x: 198, y: 100, w: 30, h: 110, rating: '35A gG' },
  { id: 'f3', label: 'Ana Sigorta L3', labelEn: 'F3', type: 'fuse', x: 236, y: 100, w: 30, h: 110, rating: '35A gG' },
  { id: 'spd1', label: 'Parafudr', labelEn: 'SPD1 - Surge Protector', type: 'surge', x: 290, y: 95, w: 60, h: 115, rating: 'Type 2' },
  { id: 'f4', label: 'Kumanda Sigortası', labelEn: 'F4 - Control Fuse', type: 'fuse', x: 375, y: 100, w: 30, h: 110, rating: '6A gG' },
  { id: 'tr1', label: 'Güç Trafosu', labelEn: 'TR1 - Power Transformer', type: 'transformer', x: 430, y: 90, w: 90, h: 120, rating: '380/220/110/24V' },
  { id: 'f6', label: 'Fren Sigortası', labelEn: 'F6 - Brake Fuse', type: 'fuse', x: 545, y: 100, w: 30, h: 110, rating: '10A gG' },
  { id: 'f7', label: 'Faz Koruma Sig.', labelEn: 'F7 - Phase Prot. Fuse', type: 'fuse', x: 600, y: 100, w: 30, h: 110, rating: '2A gG' },
  // Motor control
  { id: 'km1', label: 'Ana Kontaktör', labelEn: 'KM1 - Main Contactor', type: 'contactor', x: 70, y: 310, w: 75, h: 120, componentId: 'main-contactor', status: 'off', rating: 'LC1-D32' },
  { id: 'km2', label: 'Yukarı Kontaktör', labelEn: 'KM2 - Up Contactor', type: 'contactor', x: 160, y: 310, w: 75, h: 120, componentId: 'main-contactor', status: 'off', rating: 'LC1-D25' },
  { id: 'km3', label: 'Aşağı Kontaktör', labelEn: 'KM3 - Down Contactor', type: 'contactor', x: 250, y: 310, w: 75, h: 120, componentId: 'main-contactor', status: 'off', rating: 'LC1-D25' },
  { id: 'km4', label: 'Fren Kontaktörü', labelEn: 'KM4 - Brake Contactor', type: 'contactor', x: 340, y: 310, w: 75, h: 120, componentId: 'brake', status: 'off', rating: 'LC1-D12' },
  { id: 'ol1', label: 'Termik Röle', labelEn: 'OL1 - Thermal Overload', type: 'relay', x: 430, y: 310, w: 65, h: 120, rating: '18-25A (LRD)' },
  { id: 'pr1', label: 'Faz Koruma Rölesi', labelEn: 'PR1 - Phase Protection', type: 'relay', x: 510, y: 320, w: 55, h: 100, rating: '900CPR' },
  { id: 'vfd', label: 'VVVF Sürücü', labelEn: 'VFD - Drive', type: 'drive', x: 580, y: 285, w: 100, h: 160, componentId: 'vvvf-drive', status: 'on', rating: '11kW' },
  // Koruma elemanları
  { id: 'd1', label: 'Fren Diyot', labelEn: 'D1 - Brake Diode', type: 'diode-block', x: 430, y: 440, w: 28, h: 30 },
  { id: 'd2', label: 'Kontaktör Varistör', labelEn: 'D2 - Varistor', type: 'diode-block', x: 465, y: 440, w: 28, h: 30 },
  // Motor thermistor protection
  { id: 'ptc1', label: 'Termistör Koruma', labelEn: 'PTC1 - Thermistor Relay', type: 'thermistor-relay', x: 510, y: 440, w: 45, h: 80, rating: 'LT3SA00M' },
  // Control — dynamic board
  makeControllerItem(boardId),
  // KBK/XK Expansion cards
  { id: 'kbk2', label: 'KBK2', labelEn: 'KBK2 - I/O Expansion', type: 'kbk-card', x: 245, y: 510, w: 100, h: 55, componentId: 'control-board',
    terminalNumbers: ['190', 'BC', 'G2', 'G', 'F', 'D', 'C', 'B', 'A', 'O2', 'I3', 'I3', '32', '31', 'S1B', 'S1A'] },
  { id: 'kbk3', label: 'KBK3', labelEn: 'KBK3 - I/O Expansion', type: 'kbk-card', x: 355, y: 510, w: 100, h: 55, componentId: 'control-board',
    terminalNumbers: ['X16', 'X15', 'X14', 'X13', 'X12', 'X11', 'X10', 'X9', 'X8', 'X7', 'X6', 'X5', 'X4', 'X3', 'S2A', 'S2B'] },
  { id: 'xk1', label: 'XK1', labelEn: 'XK1 - Signal Card', type: 'kbk-card', x: 245, y: 575, w: 70, h: 50, componentId: 'control-board',
    terminalNumbers: ['869', '869', 'S00', 'S01', '804', 'YAN', 'DEP', '805', 'VAT'] },
  // Zaman röleleri
  { id: 'tmr1', label: 'Kapı Zaman Rölesi', labelEn: 'TMR1 - Door Timer', type: 'timer-relay', x: 470, y: 510, w: 45, h: 80, rating: '0-30s' },
  { id: 'tmr2', label: 'Park Zaman Rölesi', labelEn: 'TMR2 - Park Timer', type: 'timer-relay', x: 525, y: 510, w: 45, h: 80, rating: '0-120s' },
  // Emniyet & kurtarma
  { id: 'k1', label: 'Emniyet Rölesi', labelEn: 'K1 - Safety Relay', type: 'relay', x: 580, y: 515, w: 45, h: 75, rating: 'PNOZ X3' },
  { id: 'ard', label: 'Kurtarıcı (ARD)', labelEn: 'ARD - Rescue', type: 'plc', x: 635, y: 510, w: 50, h: 85, componentId: 'rescue-device', status: 'on', rating: '24V/7Ah' },
  // Auxiliary relays
  { id: 'kr1', label: 'Ara Röle 1 (Fren)', labelEn: 'KR1 - Aux Relay Brake', type: 'relay', x: 580, y: 600, w: 40, h: 60, rating: 'Finder 55.32' },
  { id: 'kr2', label: 'Ara Röle 2 (Kapı)', labelEn: 'KR2 - Aux Relay Door', type: 'relay', x: 625, y: 600, w: 40, h: 60, rating: 'Finder 55.32' },
  { id: 'kr3', label: 'Ara Röle 3 (Y-Δ)', labelEn: 'KR3 - Aux Star-Delta', type: 'relay', x: 535, y: 600, w: 40, h: 60, rating: 'Finder 55.32' },
  // Terminal baraları — gerçek numaralarla
  { id: 'tb1', label: 'Klemens Barası (Güç)', labelEn: 'TB1 - Power Terminals', type: 'terminal', x: 50, y: 660, w: 310, h: 45,
    terminalNumbers: ['100', '1000', '100', '140', '135', '130', '120', '119', '118', '115', '113', '112', '111', '110', '2', '1', 'MP', '1F', 'T2', 'T1', '2001', '2000', '810', '840'],
    terminalColors: ['#cc3333', '#cc3333', '#cc3333', '#eab308', '#eab308', '#eab308', '#eab308', '#eab308', '#eab308', '#eab308', '#888', '#888', '#888', '#888', '#6ba5d4', '#6ba5d4', '#c4956a', '#c4956a', '#888', '#888', '#6ba5d4', '#888', '#888', '#22aa44']
  },
  { id: 'tb2', label: 'Klemens Barası (Sinyal)', labelEn: 'TB2 - Signal Terminals', type: 'terminal', x: 380, y: 660, w: 240, h: 45,
    terminalNumbers: ['XKC', '81B', '61A', '80A', '80B', '60B', '400'],
    terminalColors: ['#22aa44', '#6ba5d4', '#6ba5d4', '#888', '#888', '#c4956a', '#c4956a']
  },
  // Field devices
  { id: 'speed-ctrl', label: 'Hız Kontrol Paneli', labelEn: 'Speed Controller', type: 'speed-ctrl', x: 70, y: 740, w: 140, h: 110, componentId: 'vvvf-drive', status: 'on', rating: '0-50Hz' },
  { id: 'car-top', label: 'Kabin Üstü Kumanda', labelEn: 'Car Top Station', type: 'car-top', x: 230, y: 740, w: 150, h: 110, componentId: 'cabin', status: 'on', rating: 'EN 81-20' },
  { id: 'door-card', label: 'Kapı Kartı', labelEn: 'Door Card', type: 'door-card', x: 400, y: 740, w: 140, h: 110, componentId: 'door-operator', status: 'on', rating: 'VVVF Door' },
  // Encoder card
  { id: 'enc1', label: 'Encoder Kartı', labelEn: 'ENC1 - Encoder Interface', type: 'encoder-card', x: 560, y: 740, w: 100, h: 80, rating: 'HTL 24V' },
  // UPS
  { id: 'ups1', label: 'Kesintisiz Güç', labelEn: 'UPS - Backup Power', type: 'ups', x: 560, y: 830, w: 100, h: 85, rating: '24V DC / 7Ah' },
  // Infrastructure
  ...makeInfrastructure(),
];

const gearedWireRoutes: WireRoute[] = [
  ...mrlWireRoutes.filter(w => !['w-ol1-vfd'].includes(w.id)),
  { id: 'w-ol1-vfd', from: 'ol1', to: 'vfd', signal: 'Sürücü Besleme', signalEn: 'Drive Feed', description: 'Termik röleden sürücüye.', color: 'hsl(var(--safety-red))', type: 'power', voltage: '400V AC', points: [[480, 380], [560, 380], [580, 380]] },
  { id: 'w-pr1-plc', from: 'pr1', to: 'plc1', signal: 'Faz Koruma', signalEn: 'Phase Protection', description: 'Faz koruma rölesi durumu.', color: 'hsl(var(--safety-yellow))', type: 'safety', voltage: '24V DC', points: [[530, 400], [530, 490], [190, 490], [190, 520]] },
];

// ═══════════════════════════════════════
// HİDROLİK ASANSÖR
// ═══════════════════════════════════════
const hydraulicPanelItems = (boardId: ControllerBoardId): PanelItem[] => [
  // Power
  { id: 'q1', label: 'Ana Şalter', labelEn: 'Q1 - Main Switch', type: 'breaker', x: 70, y: 90, w: 70, h: 120, componentId: 'main-switch', status: 'on', rating: '3×50A' },
  { id: 'f1', label: 'Ana Sigorta L1', labelEn: 'F1', type: 'fuse', x: 160, y: 100, w: 30, h: 110, rating: '32A gG' },
  { id: 'f2', label: 'Ana Sigorta L2', labelEn: 'F2', type: 'fuse', x: 198, y: 100, w: 30, h: 110, rating: '32A gG' },
  { id: 'f3', label: 'Ana Sigorta L3', labelEn: 'F3', type: 'fuse', x: 236, y: 100, w: 30, h: 110, rating: '32A gG' },
  { id: 'f4', label: 'Kumanda Sigortası', labelEn: 'F4 - Control Fuse', type: 'fuse', x: 290, y: 100, w: 30, h: 110, rating: '6A gG' },
  { id: 'tr1', label: 'Trafo', labelEn: 'TR1 - Transformer', type: 'transformer', x: 345, y: 90, w: 80, h: 120, rating: '400/24V 100VA' },
  { id: 'f5', label: 'Valf Sigortası', labelEn: 'F5 - Valve Fuse', type: 'fuse', x: 450, y: 100, w: 30, h: 110, rating: '6A gG' },
  { id: 'f7', label: 'Faz Koruma Sig.', labelEn: 'F7 - Phase Prot.', type: 'fuse', x: 505, y: 100, w: 30, h: 110, rating: '2A gG' },
  { id: 'spd1', label: 'Parafudr', labelEn: 'SPD1', type: 'surge', x: 560, y: 95, w: 60, h: 115, rating: 'Type 2' },
  // Motor control - Pompa + Valf
  { id: 'km1', label: 'Pompa Kontaktörü', labelEn: 'KM1 - Pump Contactor', type: 'contactor', x: 70, y: 310, w: 85, h: 120, componentId: 'main-contactor', status: 'off', rating: 'LC1-D32 (Pompa)' },
  { id: 'ss1', label: 'Yumuşak Yol Verici', labelEn: 'SS1 - Soft Starter', type: 'drive', x: 170, y: 285, w: 110, h: 160, componentId: 'vvvf-drive', status: 'on', rating: 'Siemens 3RW40' },
  { id: 'ol1', label: 'Termik Röle', labelEn: 'OL1 - Thermal', type: 'relay', x: 295, y: 310, w: 65, h: 120, rating: '20-30A (Pompa)' },
  { id: 'pr1', label: 'Faz Koruma', labelEn: 'PR1 - Phase Prot.', type: 'relay', x: 375, y: 320, w: 55, h: 100, rating: '900CPR' },
  { id: 'km2', label: 'Yukarı Valf Kontaktörü', labelEn: 'KM2 - Up Valve', type: 'contactor', x: 445, y: 310, w: 75, h: 120, componentId: 'main-contactor', status: 'off', rating: 'LC1-D09 (Valf)' },
  { id: 'km3', label: 'Aşağı Valf Kontaktörü', labelEn: 'KM3 - Down Valve', type: 'contactor', x: 535, y: 310, w: 75, h: 120, componentId: 'main-contactor', status: 'off', rating: 'LC1-D09 (Valf)' },
  // Koruma elemanları
  { id: 'd1', label: 'Valf Diyot', labelEn: 'D1 - Valve Diode', type: 'diode-block', x: 445, y: 440, w: 28, h: 30 },
  { id: 'd2', label: 'Pompa Varistör', labelEn: 'D2 - Pump Varistor', type: 'diode-block', x: 480, y: 440, w: 28, h: 30 },
  // Motor thermistor protection
  { id: 'ptc1', label: 'Termistör Koruma', labelEn: 'PTC1 - Thermistor Relay', type: 'thermistor-relay', x: 520, y: 440, w: 45, h: 80, rating: 'LT3SA00M' },
  // Control — dynamic board
  makeControllerItem(boardId),
  // KBK/XK expansion
  { id: 'kbk2', label: 'KBK2', labelEn: 'KBK2 - I/O Expansion', type: 'kbk-card', x: 245, y: 510, w: 100, h: 55, componentId: 'control-board',
    terminalNumbers: ['190', 'BC', 'G2', 'G', 'F', 'D', 'C', 'B', 'A', 'O2', 'I3', '32', '31', 'S1B', 'S1A'] },
  { id: 'xk1', label: 'XK1', labelEn: 'XK1 - Signal Card', type: 'kbk-card', x: 355, y: 510, w: 70, h: 50, componentId: 'control-board',
    terminalNumbers: ['869', 'S00', 'S01', '804', 'YAN', 'DEP', '805', 'VAT'] },
  // Timer relays
  { id: 'tmr1', label: 'Kapı Zaman Rölesi', labelEn: 'TMR1 - Door Timer', type: 'timer-relay', x: 440, y: 510, w: 45, h: 80, rating: '0-30s' },
  { id: 'tmr2', label: 'Park Zaman Rölesi', labelEn: 'TMR2 - Park Timer', type: 'timer-relay', x: 495, y: 510, w: 45, h: 80, rating: '0-120s' },
  // Safety
  { id: 'k1', label: 'Emniyet Rölesi', labelEn: 'K1 - Safety Relay', type: 'relay', x: 550, y: 515, w: 45, h: 75, rating: 'PNOZ X3' },
  { id: 'k4', label: 'Basınç Şalteri', labelEn: 'K4 - Pressure Switch', type: 'relay', x: 600, y: 515, w: 45, h: 75, rating: '0-250bar' },
  { id: 'k5', label: 'Yağ Sıcaklık Rölesi', labelEn: 'K5 - Oil Temp.', type: 'relay', x: 650, y: 515, w: 40, h: 75, rating: '60°C maks' },
  // Auxiliary relays
  { id: 'kr1', label: 'Ara Röle 1 (Pompa)', labelEn: 'KR1 - Aux Pump', type: 'relay', x: 550, y: 600, w: 40, h: 60, rating: 'Finder 55.32' },
  { id: 'kr2', label: 'Ara Röle 2 (Valf)', labelEn: 'KR2 - Aux Valve', type: 'relay', x: 595, y: 600, w: 40, h: 60, rating: 'Finder 55.32' },
  // Terminal bars with real numbering
  { id: 'tb1', label: 'Klemens Barası (Güç)', labelEn: 'TB1 - Power Terminals', type: 'terminal', x: 50, y: 660, w: 310, h: 45,
    terminalNumbers: ['100', '1000', '100', '140', '135', '130', '120', '119', '118', '115', '113', '112', '111', '110', '2', '1', 'MP', '1F', 'T2', 'T1'],
    terminalColors: ['#cc3333', '#cc3333', '#cc3333', '#eab308', '#eab308', '#eab308', '#eab308', '#eab308', '#eab308', '#eab308', '#888', '#888', '#888', '#888', '#6ba5d4', '#6ba5d4', '#c4956a', '#c4956a', '#888', '#888']
  },
  { id: 'tb2', label: 'Klemens Barası (Hidrolik)', labelEn: 'TB2 - Hydraulic Terminals', type: 'terminal', x: 380, y: 660, w: 260, h: 45,
    terminalNumbers: ['PMP', 'VLF', 'VLR', 'OIL', 'PSW', 'SOL1', 'SOL2', '810', '840', '400'],
    terminalColors: ['#cc3333', '#eab308', '#eab308', '#c4956a', '#22aa44', '#6ba5d4', '#6ba5d4', '#888', '#22aa44', '#c4956a']
  },
  // Field
  { id: 'car-top', label: 'Kabin Üstü Kumanda', labelEn: 'Car Top Station', type: 'car-top', x: 70, y: 740, w: 150, h: 110, componentId: 'cabin', status: 'on', rating: 'EN 81-20' },
  { id: 'door-card', label: 'Kapı Kartı', labelEn: 'Door Card', type: 'door-card', x: 240, y: 740, w: 140, h: 110, componentId: 'door-operator', status: 'on', rating: 'Kapı Motoru' },
  { id: 'io-exp', label: 'Valf Kartı', labelEn: 'Valve Control Card', type: 'plc', x: 400, y: 740, w: 100, h: 110, componentId: 'control-board', status: 'on', rating: 'Oransal Valf' },
  { id: 'mvlv', label: 'Manuel İniş Valfi', labelEn: 'Manual Lowering', type: 'plc', x: 520, y: 740, w: 100, h: 110, status: 'on', rating: 'Acil İniş' },
  // UPS (hydraulic needs for valve control on power loss)
  { id: 'ups1', label: 'Kesintisiz Güç', labelEn: 'UPS - Backup Power', type: 'ups', x: 70, y: 830, w: 100, h: 85, rating: '24V DC / 12Ah' },
  // Infrastructure
  ...makeInfrastructure(),
];

const hydraulicWireRoutes: WireRoute[] = [
  { id: 'w-q1-f1', from: 'q1', to: 'f1', signal: 'L1 Faz', signalEn: 'L1', description: 'L1 güç hattı.', color: 'hsl(var(--safety-red))', type: 'power', voltage: '400V AC', points: [[110, 220], [110, 238], [175, 238], [175, 220]] },
  { id: 'w-q1-f2', from: 'q1', to: 'f2', signal: 'L2 Faz', signalEn: 'L2', description: 'L2 güç hattı.', color: 'hsl(var(--safety-yellow))', type: 'power', voltage: '400V AC', points: [[118, 220], [118, 244], [215, 244], [215, 220]] },
  { id: 'w-q1-f3', from: 'q1', to: 'f3', signal: 'L3 Faz', signalEn: 'L3', description: 'L3 güç hattı.', color: 'hsl(var(--safety-blue))', type: 'power', voltage: '400V AC', points: [[126, 220], [126, 250], [255, 250], [255, 220]] },
  { id: 'w-f-km1', from: 'f1', to: 'km1', signal: 'Pompa Besleme', signalEn: 'Pump Power', description: 'Pompa kontaktörüne güç.', color: 'hsl(var(--safety-red))', type: 'power', voltage: '400V AC', points: [[175, 220], [175, 260], [110, 260], [110, 310]] },
  { id: 'w-km1-ss1', from: 'km1', to: 'ss1', signal: 'Soft Starter', signalEn: 'Soft Starter Feed', description: 'Pompa kontaktöründen yumuşak yol vericiye.', color: 'hsl(var(--safety-red))', type: 'power', voltage: '400V AC', points: [[155, 370], [170, 370]] },
  { id: 'w-ss1-ol1', from: 'ss1', to: 'ol1', signal: 'Motor', signalEn: 'Motor', description: 'Yumuşak yol vericiden termik röleye.', color: 'hsl(var(--safety-red))', type: 'power', voltage: '400V AC', points: [[280, 370], [295, 370]] },
  { id: 'w-f4-plc', from: 'f4', to: 'plc1', signal: 'Kumanda', signalEn: 'Control', description: 'PLC kumanda beslemesi.', color: 'hsl(var(--copper))', type: 'control', voltage: '230V AC', points: [[305, 220], [305, 260], [50, 260], [50, 530], [80, 530]] },
  { id: 'w-tr1-k1', from: 'tr1', to: 'k1', signal: '24V DC', signalEn: '24V DC', description: '24V kumanda.', color: 'hsl(var(--safety-green))', type: 'control', voltage: '24V DC', points: [[390, 220], [390, 260], [40, 260], [40, 560], [550, 560]] },
  { id: 'w-k1-plc', from: 'k1', to: 'plc1', signal: 'Emniyet Zinciri', signalEn: 'Safety Chain', description: 'Güvenlik durumu.', color: 'hsl(var(--safety-green))', type: 'safety', voltage: '24V DC', points: [[570, 580], [200, 580], [190, 570]] },
  { id: 'w-plc-km2', from: 'plc1', to: 'km2', signal: 'Yukarı Valf', signalEn: 'Up Valve', description: 'PLC yukarı valf komutu.', color: 'hsl(var(--accent))', type: 'signal', voltage: '24V DC', points: [[190, 540], [445, 540], [445, 430]] },
  { id: 'w-plc-km3', from: 'plc1', to: 'km3', signal: 'Aşağı Valf', signalEn: 'Down Valve', description: 'PLC aşağı valf komutu.', color: 'hsl(var(--accent))', type: 'signal', voltage: '24V DC', points: [[190, 550], [535, 550], [535, 430]] },
  { id: 'w-plc-tb1', from: 'plc1', to: 'tb1', signal: 'Saha Sinyalleri', signalEn: 'Field I/O', description: 'Saha giriş/çıkış sinyalleri.', color: 'hsl(var(--accent))', type: 'signal', voltage: '24V DC', points: [[190, 560], [60, 560], [60, 680]] },
];

// ═══════════════════════════════════════
// MONŞARJ (YÜK ASANSÖRÜ)
// ═══════════════════════════════════════
const freightPanelItems = (boardId: ControllerBoardId): PanelItem[] => [
  // Power
  { id: 'q1', label: 'Ana Şalter', labelEn: 'Q1 - Main Switch', type: 'breaker', x: 70, y: 90, w: 70, h: 120, componentId: 'main-switch', status: 'on', rating: '3×100A' },
  { id: 'f1', label: 'Ana Sigorta L1', labelEn: 'F1', type: 'fuse', x: 160, y: 100, w: 30, h: 110, rating: '50A gG' },
  { id: 'f2', label: 'Ana Sigorta L2', labelEn: 'F2', type: 'fuse', x: 198, y: 100, w: 30, h: 110, rating: '50A gG' },
  { id: 'f3', label: 'Ana Sigorta L3', labelEn: 'F3', type: 'fuse', x: 236, y: 100, w: 30, h: 110, rating: '50A gG' },
  { id: 'f4', label: 'Kumanda Sigortası', labelEn: 'F4', type: 'fuse', x: 290, y: 100, w: 30, h: 110, rating: '6A gG' },
  { id: 'tr1', label: 'Trafo', labelEn: 'TR1', type: 'transformer', x: 345, y: 90, w: 80, h: 120, rating: '400/24V 200VA' },
  { id: 'f6', label: 'Fren Sigortası', labelEn: 'F6', type: 'fuse', x: 450, y: 100, w: 30, h: 110, rating: '16A gG' },
  { id: 'f7', label: 'Kapı Motor Sig.', labelEn: 'F7 - Door Motor', type: 'fuse', x: 505, y: 100, w: 30, h: 110, rating: '10A gG' },
  { id: 'spd1', label: 'Parafudr', labelEn: 'SPD1', type: 'surge', x: 560, y: 95, w: 60, h: 115, rating: 'Type 2' },
  // Motor control
  { id: 'km1', label: 'Ana Kontaktör', labelEn: 'KM1 - Main', type: 'contactor', x: 70, y: 310, w: 85, h: 120, componentId: 'main-contactor', status: 'off', rating: 'LC1-D50 (Ağır)' },
  { id: 'km2', label: 'Yukarı Kontaktör', labelEn: 'KM2 - Up', type: 'contactor', x: 170, y: 310, w: 75, h: 120, componentId: 'main-contactor', status: 'off', rating: 'LC1-D40' },
  { id: 'km3', label: 'Aşağı Kontaktör', labelEn: 'KM3 - Down', type: 'contactor', x: 260, y: 310, w: 75, h: 120, componentId: 'main-contactor', status: 'off', rating: 'LC1-D40' },
  { id: 'km4', label: 'Fren Kontaktörü 1', labelEn: 'KM4 - Brake 1', type: 'contactor', x: 350, y: 310, w: 65, h: 120, componentId: 'brake', status: 'off', rating: 'LC1-D12' },
  { id: 'km5', label: 'Fren Kontaktörü 2', labelEn: 'KM5 - Brake 2', type: 'contactor', x: 425, y: 310, w: 65, h: 120, componentId: 'brake', status: 'off', rating: 'LC1-D12' },
  { id: 'ol1', label: 'Ağır Hiz. Termik', labelEn: 'OL1 - Heavy Thermal', type: 'relay', x: 505, y: 310, w: 65, h: 120, rating: '30-50A (LR9)' },
  { id: 'vfd', label: 'VVVF Sürücü', labelEn: 'VFD - Drive', type: 'drive', x: 585, y: 285, w: 100, h: 160, componentId: 'vvvf-drive', status: 'on', rating: '18.5kW' },
  // Koruma
  { id: 'd1', label: 'Fren Diyot 1', labelEn: 'D1 - Brake Diode 1', type: 'diode-block', x: 505, y: 440, w: 28, h: 30 },
  { id: 'd2', label: 'Fren Diyot 2', labelEn: 'D2 - Brake Diode 2', type: 'diode-block', x: 540, y: 440, w: 28, h: 30 },
  // Motor thermistor protection
  { id: 'ptc1', label: 'Termistör Koruma', labelEn: 'PTC1 - Thermistor Relay', type: 'thermistor-relay', x: 580, y: 440, w: 45, h: 80, rating: 'LT3SA00M' },
  // Control — dynamic board
  makeControllerItem(boardId),
  // KBK expansion
  { id: 'kbk2', label: 'KBK2', labelEn: 'KBK2 - I/O Expansion', type: 'kbk-card', x: 245, y: 510, w: 100, h: 55, componentId: 'control-board',
    terminalNumbers: ['190', 'BC', 'G2', 'G', 'F', 'D', 'C', 'B', 'A', 'O2', 'I3', '32', '31', 'S1B', 'S1A'] },
  { id: 'kbk3', label: 'KBK3', labelEn: 'KBK3 - I/O Expansion', type: 'kbk-card', x: 355, y: 510, w: 100, h: 55, componentId: 'control-board',
    terminalNumbers: ['X16', 'X15', 'X14', 'X13', 'X12', 'X11', 'X10', 'X9', 'X8', 'X7', 'X6', 'X5', 'X4', 'X3', 'S2A', 'S2B'] },
  // Timer relays
  { id: 'tmr1', label: 'Kapı Zaman Rölesi', labelEn: 'TMR1 - Door Timer', type: 'timer-relay', x: 470, y: 510, w: 45, h: 80, rating: '0-60s' },
  // Safety
  { id: 'k1', label: 'Emniyet Rölesi', labelEn: 'K1 - Safety', type: 'relay', x: 525, y: 515, w: 45, h: 75, rating: 'PNOZ X3' },
  { id: 'k7', label: 'Yük Hücresi Rölesi', labelEn: 'K7 - Load Cell', type: 'relay', x: 580, y: 515, w: 45, h: 75, rating: 'Aşırı Yük' },
  { id: 'k8', label: 'Işık Perdesi Rölesi', labelEn: 'K8 - Light Curtain', type: 'relay', x: 635, y: 515, w: 45, h: 75, rating: '24VDC' },
  // Auxiliary relays
  { id: 'kr1', label: 'Ara Röle 1 (Fren)', labelEn: 'KR1 - Aux Brake', type: 'relay', x: 525, y: 600, w: 40, h: 60, rating: 'Finder 55.32' },
  { id: 'kr2', label: 'Ara Röle 2 (Kapı)', labelEn: 'KR2 - Aux Door', type: 'relay', x: 570, y: 600, w: 40, h: 60, rating: 'Finder 55.32' },
  { id: 'kr3', label: 'Ara Röle 3 (Yük)', labelEn: 'KR3 - Aux Load', type: 'relay', x: 615, y: 600, w: 40, h: 60, rating: 'Finder 55.32' },
  // Terminal bars
  { id: 'tb1', label: 'Klemens Barası (Güç)', labelEn: 'TB1 - Power Terminals', type: 'terminal', x: 50, y: 660, w: 330, h: 45,
    terminalNumbers: ['100', '1000', '100', '140', '135', '130', '120', '119', '118', '115', '113', '112', '111', '110', '2', '1', 'MP', '1F', 'T2', 'T1', '2001', '2000', '810', '840', 'LC'],
    terminalColors: ['#cc3333', '#cc3333', '#cc3333', '#eab308', '#eab308', '#eab308', '#eab308', '#eab308', '#eab308', '#eab308', '#888', '#888', '#888', '#888', '#6ba5d4', '#6ba5d4', '#c4956a', '#c4956a', '#888', '#888', '#6ba5d4', '#888', '#888', '#22aa44', '#eab308']
  },
  { id: 'tb2', label: 'Klemens Barası (Sinyal)', labelEn: 'TB2 - Signal Terminals', type: 'terminal', x: 400, y: 660, w: 240, h: 45,
    terminalNumbers: ['XKC', '81B', '61A', '80A', '80B', '60B', 'LCR', '400'],
    terminalColors: ['#22aa44', '#6ba5d4', '#6ba5d4', '#888', '#888', '#c4956a', '#eab308', '#c4956a']
  },
  // Field
  { id: 'speed-ctrl', label: 'Hız Kontrol', labelEn: 'Speed Controller', type: 'speed-ctrl', x: 70, y: 740, w: 140, h: 110, componentId: 'vvvf-drive', status: 'on', rating: '0-50Hz' },
  { id: 'car-top', label: 'Kabin Üstü Kumanda', labelEn: 'Car Top', type: 'car-top', x: 230, y: 740, w: 150, h: 110, componentId: 'cabin', status: 'on', rating: 'EN 81-20' },
  { id: 'door-card', label: 'Kapı Motor Kontrol', labelEn: 'Door Motor Ctrl', type: 'door-card', x: 400, y: 740, w: 140, h: 110, componentId: 'door-operator', status: 'on', rating: 'Dikey Kayar' },
  // Encoder card
  { id: 'enc1', label: 'Encoder Kartı', labelEn: 'ENC1 - Encoder Interface', type: 'encoder-card', x: 560, y: 740, w: 100, h: 80, rating: 'HTL 24V' },
  // UPS
  { id: 'ups1', label: 'Kesintisiz Güç', labelEn: 'UPS - Backup Power', type: 'ups', x: 560, y: 830, w: 100, h: 85, rating: '24V DC / 12Ah' },
  // Infrastructure
  ...makeInfrastructure(),
];

const freightWireRoutes: WireRoute[] = [
  ...mrlWireRoutes.slice(0, 8),
  { id: 'w-f4-plc', from: 'f4', to: 'plc1', signal: 'Kumanda', signalEn: 'Control', description: 'PLC kumanda beslemesi.', color: 'hsl(var(--copper))', type: 'control', voltage: '230V AC', points: [[305, 220], [305, 260], [50, 260], [50, 530], [80, 530]] },
  { id: 'w-tr1-k1', from: 'tr1', to: 'k1', signal: '24V DC', signalEn: '24V DC', description: '24V kumanda.', color: 'hsl(var(--safety-green))', type: 'control', voltage: '24V DC', points: [[390, 220], [390, 260], [40, 260], [40, 560], [525, 560]] },
  { id: 'w-k1-plc', from: 'k1', to: 'plc1', signal: 'Emniyet Zinciri', signalEn: 'Safety Chain', description: 'Güvenlik durumu.', color: 'hsl(var(--safety-green))', type: 'safety', voltage: '24V DC', points: [[545, 580], [200, 580], [190, 570]] },
  { id: 'w-plc-vfd', from: 'plc1', to: 'vfd', signal: 'Hız Referansı', signalEn: 'Speed Ref', description: 'Sürücüye hız referansı.', color: 'hsl(var(--accent))', type: 'signal', voltage: '0-10V', points: [[190, 530], [680, 530], [680, 400], [650, 400]] },
  { id: 'w-plc-tb1', from: 'plc1', to: 'tb1', signal: 'Saha I/O', signalEn: 'Field I/O', description: 'Saha sinyalleri.', color: 'hsl(var(--accent))', type: 'signal', voltage: '24V DC', points: [[190, 560], [60, 560], [60, 680]] },
];

// ═══════════════════════════════════════
// CONFIG GETTER
// ═══════════════════════════════════════
export interface PanelConfig {
  items: PanelItem[];
  wires: WireRoute[];
  title: string;
  subtitle: string;
}

export const getPanelConfig = (type: ElevatorTypeId, boardId: ControllerBoardId = 'arl-200s'): PanelConfig => {
  const board = controllerBoards.find(b => b.id === boardId) || controllerBoards[0];
  const boardLabel = `${board.brand} ${board.name}`;
  const arcodeNote = isIntegratedDrive(boardId) ? ' (Entegre Sürücü)' : '';

  switch (type) {
    case 'mrl-gearless':
      return { items: filterArcodeVfd(mrlPanelItems(boardId), boardId), wires: filterArcodeWires(mrlWireRoutes, boardId), title: 'MRL Dişlisiz Kumanda Panosu', subtitle: `PMSM Motor + VVVF${arcodeNote} • ${boardLabel}` };
    case 'machine-room-geared':
      return { items: filterArcodeVfd(gearedPanelItems(boardId), boardId), wires: filterArcodeWires(gearedWireRoutes, boardId), title: 'Makine Daireli Dişlili Pano', subtitle: `Asenkron Motor + Redüktör${arcodeNote} • ${boardLabel}` };
    case 'hydraulic':
      return { items: filterArcodeVfd(hydraulicPanelItems(boardId), boardId), wires: filterArcodeWires(hydraulicWireRoutes, boardId), title: 'Hidrolik Asansör Kumanda Panosu', subtitle: `Pompa Motoru + Yumuşak Yol Verici${arcodeNote} • ${boardLabel}` };
    case 'freight':
      return { items: filterArcodeVfd(freightPanelItems(boardId), boardId), wires: filterArcodeWires(freightWireRoutes, boardId), title: 'Monşarj Yük Asansörü Panosu', subtitle: `Ağır Hizmet Motor + Çift Fren${arcodeNote} • ${boardLabel}` };
  }
};
