import { controllerBoards, type ControllerBoardId } from '@/store/elevatorStore';
import { useElevatorStore } from '@/store/elevatorStore';
import { X, Check, Minus, Filter } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';

const priceRanges: Record<ControllerBoardId, string> = {
  'arl-200s': '₺8.000 – ₺12.000',
  'arl-300': '₺14.000 – ₺20.000',
  'arcode': '₺22.000 – ₺35.000',
  'step-220': '₺5.000 – ₺8.000',
  'dmg-frig': '₺12.000 – ₺18.000',
  'generic-plc': '₺6.000 – ₺25.000',
  'otis-gecb': '€8.000 – €15.000',
  'kone-lcecpu': '€10.000 – €18.000',
  'schindler-miconic': '€9.000 – €16.000',
  'tk-mc2': '€7.000 – €14.000',
  'relay-classic': '₺2.000 – ₺5.000',
};

const segments: Record<ControllerBoardId, string> = {
  'arl-200s': 'Orta Segment',
  'arl-300': 'Üst Segment',
  'arcode': 'Premium',
  'step-220': 'Ekonomik',
  'dmg-frig': 'Üst Segment',
  'generic-plc': 'Özel Proje',
  'otis-gecb': 'Global Premium',
  'kone-lcecpu': 'Global Premium',
  'schindler-miconic': 'Global Premium',
  'tk-mc2': 'Global Üst',
  'relay-classic': 'Eski Tip / Basit',
};

interface Props {
  onClose: () => void;
}

const ControllerComparisonTable = ({ onClose }: Props) => {
  const controllerBoard = useElevatorStore(s => s.controllerBoard);
  const setControllerBoard = useElevatorStore(s => s.setControllerBoard);
  const [selectedIds, setSelectedIds] = useState<Set<ControllerBoardId>>(new Set());
  const [filterActive, setFilterActive] = useState(false);

  const allBoards = controllerBoards;
  const boards = filterActive && selectedIds.size >= 2
    ? allBoards.filter(b => selectedIds.has(b.id))
    : allBoards;

  const toggleBoardFilter = (id: ControllerBoardId) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else if (next.size < 3) next.add(id);
      return next;
    });
  };

  const YesNo = ({ val }: { val: boolean }) =>
    val ? <Check className="w-3.5 h-3.5 text-primary mx-auto" /> : <Minus className="w-3.5 h-3.5 text-muted-foreground/40 mx-auto" />;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      className="industrial-panel p-4 overflow-x-auto"
    >
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-bold text-foreground font-mono">KUMANDA KARTI KARŞILAŞTIRMA</h2>
        <div className="flex items-center gap-1">
          {/* Filter toggle */}
          <button
            onClick={() => setFilterActive(!filterActive)}
            className={`flex items-center gap-1 px-2 py-1 rounded text-[9px] font-mono transition-colors ${
              filterActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground bg-secondary'
            }`}
          >
            <Filter className="w-3 h-3" />
            FİLTRE {filterActive && selectedIds.size >= 2 ? `(${selectedIds.size})` : ''}
          </button>
          <button onClick={onClose} className="w-7 h-7 rounded bg-secondary flex items-center justify-center hover:bg-destructive/20 transition-colors">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Filter chips */}
      {filterActive && (
        <div className="flex flex-wrap gap-1 mb-3">
          <span className="text-[8px] font-mono text-muted-foreground py-1">2-3 kart seçin:</span>
          {allBoards.map(b => (
            <button
              key={b.id}
              onClick={() => toggleBoardFilter(b.id)}
              className={`px-2 py-0.5 rounded text-[9px] font-mono transition-colors ${
                selectedIds.has(b.id)
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-muted-foreground hover:text-foreground'
              }`}
            >
              {b.name}
            </button>
          ))}
        </div>
      )}

      <div className="min-w-[700px]">
        <table className="w-full text-[10px] font-mono border-collapse">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-2 px-2 text-muted-foreground font-normal w-[120px]">ÖZELLİK</th>
              {boards.map(b => (
                <th
                  key={b.id}
                  className={`py-2 px-1.5 text-center cursor-pointer transition-colors ${
                    b.id === controllerBoard
                      ? 'text-primary bg-primary/5'
                      : 'text-foreground hover:bg-secondary/50'
                  }`}
                  onClick={() => setControllerBoard(b.id)}
                >
                  <div className="text-[9px] text-muted-foreground">{b.brand}</div>
                  <div className="font-bold text-[11px]">{b.name}</div>
                  {b.id === controllerBoard && (
                    <div className="w-full h-0.5 bg-primary rounded-full mt-1" />
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* Segment */}
            <tr className="border-b border-border/50">
              <td className="py-1.5 px-2 text-muted-foreground">Segment</td>
              {boards.map(b => (
                <td key={b.id} className={`py-1.5 px-1.5 text-center ${b.id === controllerBoard ? 'bg-primary/5' : ''}`}>
                  <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${
                    segments[b.id] === 'Premium' ? 'bg-primary/20 text-primary' :
                    segments[b.id] === 'Üst Segment' ? 'bg-accent/20 text-accent-foreground' :
                    segments[b.id] === 'Ekonomik' ? 'bg-secondary text-muted-foreground' :
                    'bg-secondary text-foreground'
                  }`}>
                    {segments[b.id]}
                  </span>
                </td>
              ))}
            </tr>
            {/* Price */}
            <tr className="border-b border-border/50">
              <td className="py-1.5 px-2 text-muted-foreground">Fiyat Aralığı</td>
              {boards.map(b => (
                <td key={b.id} className={`py-1.5 px-1.5 text-center text-foreground ${b.id === controllerBoard ? 'bg-primary/5' : ''}`}>
                  {priceRanges[b.id]}
                </td>
              ))}
            </tr>
            {/* I/O */}
            <tr className="border-b border-border/50 bg-secondary/20">
              <td className="py-1.5 px-2 text-muted-foreground font-bold" colSpan={7}>GİRİŞ / ÇIKIŞ</td>
            </tr>
            <tr className="border-b border-border/50">
              <td className="py-1.5 px-2 text-muted-foreground">Dijital Giriş</td>
              {boards.map(b => (
                <td key={b.id} className={`py-1.5 px-1.5 text-center font-bold text-foreground ${b.id === controllerBoard ? 'bg-primary/5' : ''}`}>
                  {b.techSpecs?.digitalInputs ?? '-'}
                </td>
              ))}
            </tr>
            <tr className="border-b border-border/50">
              <td className="py-1.5 px-2 text-muted-foreground">Dijital Çıkış</td>
              {boards.map(b => (
                <td key={b.id} className={`py-1.5 px-1.5 text-center font-bold text-foreground ${b.id === controllerBoard ? 'bg-primary/5' : ''}`}>
                  {b.techSpecs?.digitalOutputs ?? '-'}
                </td>
              ))}
            </tr>
            <tr className="border-b border-border/50">
              <td className="py-1.5 px-2 text-muted-foreground">Analog I/O</td>
              {boards.map(b => (
                <td key={b.id} className={`py-1.5 px-1.5 text-center text-foreground ${b.id === controllerBoard ? 'bg-primary/5' : ''}`}>
                  {b.techSpecs ? `${b.techSpecs.analogInputs}AI / ${b.techSpecs.analogOutputs}AO` : '-'}
                </td>
              ))}
            </tr>
            {/* Capacity */}
            <tr className="border-b border-border/50 bg-secondary/20">
              <td className="py-1.5 px-2 text-muted-foreground font-bold" colSpan={7}>KAPASİTE</td>
            </tr>
            <tr className="border-b border-border/50">
              <td className="py-1.5 px-2 text-muted-foreground">Max Kat Sayısı</td>
              {boards.map(b => (
                <td key={b.id} className={`py-1.5 px-1.5 text-center font-bold text-foreground ${b.id === controllerBoard ? 'bg-primary/5' : ''}`}>
                  {b.techSpecs?.maxFloors ?? '-'}
                </td>
              ))}
            </tr>
            <tr className="border-b border-border/50">
              <td className="py-1.5 px-2 text-muted-foreground">Firmware</td>
              {boards.map(b => (
                <td key={b.id} className={`py-1.5 px-1.5 text-center text-foreground ${b.id === controllerBoard ? 'bg-primary/5' : ''}`}>
                  {b.techSpecs?.firmware ?? '-'}
                </td>
              ))}
            </tr>
            <tr className="border-b border-border/50">
              <td className="py-1.5 px-2 text-muted-foreground">Hafıza</td>
              {boards.map(b => (
                <td key={b.id} className={`py-1.5 px-1.5 text-center text-[9px] text-foreground ${b.id === controllerBoard ? 'bg-primary/5' : ''}`}>
                  {b.techSpecs?.memory ?? '-'}
                </td>
              ))}
            </tr>
            {/* Features */}
            <tr className="border-b border-border/50 bg-secondary/20">
              <td className="py-1.5 px-2 text-muted-foreground font-bold" colSpan={7}>ÖZELLİKLER</td>
            </tr>
            <tr className="border-b border-border/50">
              <td className="py-1.5 px-2 text-muted-foreground">LCD Ekran</td>
              {boards.map(b => (
                <td key={b.id} className={`py-1.5 px-1.5 text-center text-foreground ${b.id === controllerBoard ? 'bg-primary/5' : ''}`}>
                  {b.lcdLines > 0 ? `${b.lcdLines} satır` : <Minus className="w-3 h-3 text-muted-foreground/40 mx-auto" />}
                </td>
              ))}
            </tr>
            <tr className="border-b border-border/50">
              <td className="py-1.5 px-2 text-muted-foreground">7-Segment</td>
              {boards.map(b => (
                <td key={b.id} className={`py-1.5 px-1.5 text-center ${b.id === controllerBoard ? 'bg-primary/5' : ''}`}>
                  <YesNo val={b.hasSevenSegment} />
                </td>
              ))}
            </tr>
            <tr className="border-b border-border/50">
              <td className="py-1.5 px-2 text-muted-foreground">CAN Bus</td>
              {boards.map(b => (
                <td key={b.id} className={`py-1.5 px-1.5 text-center ${b.id === controllerBoard ? 'bg-primary/5' : ''}`}>
                  <YesNo val={b.techSpecs?.communication.some(c => c.toLowerCase().includes('can')) ?? false} />
                </td>
              ))}
            </tr>
            <tr className="border-b border-border/50">
              <td className="py-1.5 px-2 text-muted-foreground">USB Port</td>
              {boards.map(b => (
                <td key={b.id} className={`py-1.5 px-1.5 text-center ${b.id === controllerBoard ? 'bg-primary/5' : ''}`}>
                  <YesNo val={b.bottomTerminals.includes('USB') || b.techSpecs?.communication.some(c => c.toLowerCase().includes('usb')) || false} />
                </td>
              ))}
            </tr>
            <tr className="border-b border-border/50">
              <td className="py-1.5 px-2 text-muted-foreground">Entegre Sürücü</td>
              {boards.map(b => (
                <td key={b.id} className={`py-1.5 px-1.5 text-center ${b.id === controllerBoard ? 'bg-primary/5' : ''}`}>
                  <YesNo val={!!b.driveSpecs?.integratedDrive} />
                </td>
              ))}
            </tr>
            <tr className="border-b border-border/50">
              <td className="py-1.5 px-2 text-muted-foreground">STO (SIL 3)</td>
              {boards.map(b => (
                <td key={b.id} className={`py-1.5 px-1.5 text-center ${b.id === controllerBoard ? 'bg-primary/5' : ''}`}>
                  <YesNo val={b.leds.includes('STO1') || b.techSpecs?.certifications.some(c => c.includes('SIL 3')) || false} />
                </td>
              ))}
            </tr>
            <tr className="border-b border-border/50">
              <td className="py-1.5 px-2 text-muted-foreground">Genişletme Kartı</td>
              {boards.map(b => (
                <td key={b.id} className={`py-1.5 px-1.5 text-center text-foreground ${b.id === controllerBoard ? 'bg-primary/5' : ''}`}>
                  {b.flatCables.length > 0 ? `${b.flatCables.length} slot` : <Minus className="w-3 h-3 text-muted-foreground/40 mx-auto" />}
                </td>
              ))}
            </tr>
            {/* Communication */}
            <tr className="border-b border-border/50 bg-secondary/20">
              <td className="py-1.5 px-2 text-muted-foreground font-bold" colSpan={7}>HABERLEŞME</td>
            </tr>
            {boards[0].techSpecs && (
              <tr className="border-b border-border/50">
                <td className="py-1.5 px-2 text-muted-foreground">Protokoller</td>
                {boards.map(b => (
                  <td key={b.id} className={`py-1.5 px-1.5 text-center text-[8px] leading-tight text-muted-foreground ${b.id === controllerBoard ? 'bg-primary/5' : ''}`}>
                    {b.techSpecs?.communication.map((c, i) => (
                      <div key={i}>{c.split(' (')[0]}</div>
                    ))}
                  </td>
                ))}
              </tr>
            )}
            {/* Dimensions */}
            <tr className="border-b border-border/50 bg-secondary/20">
              <td className="py-1.5 px-2 text-muted-foreground font-bold" colSpan={7}>FİZİKSEL</td>
            </tr>
            <tr className="border-b border-border/50">
              <td className="py-1.5 px-2 text-muted-foreground">Boyut</td>
              {boards.map(b => (
                <td key={b.id} className={`py-1.5 px-1.5 text-center text-[9px] text-foreground ${b.id === controllerBoard ? 'bg-primary/5' : ''}`}>
                  {b.techSpecs?.dimensions ?? '-'}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-1.5 px-2 text-muted-foreground">Besleme</td>
              {boards.map(b => (
                <td key={b.id} className={`py-1.5 px-1.5 text-center text-[9px] text-foreground ${b.id === controllerBoard ? 'bg-primary/5' : ''}`}>
                  {b.techSpecs?.powerSupply ?? '-'}
                </td>
              ))}
            </tr>
          </tbody>
        </table>

        {/* Select button row */}
        <div className="flex gap-1 mt-3 pt-3 border-t border-border">
          {boards.map(b => (
            <button
              key={b.id}
              onClick={() => setControllerBoard(b.id)}
              className={`flex-1 py-1.5 rounded text-[9px] font-mono font-bold transition-colors ${
                b.id === controllerBoard
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80'
              }`}
            >
              {b.id === controllerBoard ? '● SEÇİLİ' : 'SEÇ'}
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default ControllerComparisonTable;
