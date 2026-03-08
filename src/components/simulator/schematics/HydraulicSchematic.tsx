import { useElevatorStore } from '@/store/elevatorStore';
import { faultScenarios } from '@/data/elevatorComponents';
import { motion } from 'framer-motion';
import AnimatedWire from './AnimatedWire';
import { handleSchematicClick } from './SchematicMultimeter';

interface SchematicProps {
  onWireClick?: (wireId: string) => void;
}

const HydraulicSchematic = ({ onWireClick }: SchematicProps) => {
  const { safetyChain, elevatorStatus, selectComponent, hoverComponent, ioSignals, animationState, activeFaultId, multimeter, setProbe, measureReading } = useElevatorStore();
  const chainOk = elevatorStatus.safetyChainOk;
  const activeFault = faultScenarios.find(f => f.id === activeFaultId);
  const affected = activeFault?.affectedComponents || [];
  const isAffected = (id: string) => affected.includes(id);
  const getVal = (id: string) => ioSignals.find(s => s.id === id)?.value;
  const isFlowing = animationState.isMoving && chainOk;

  const onClick = (id: string) => handleSchematicClick(id, multimeter, setProbe, measureReading, selectComponent);
  const hp = (id: string) => ({ onMouseEnter: () => hoverComponent(id), onMouseLeave: () => hoverComponent(null) });

  const blockStroke = (id: string, def: string) => isAffected(id) ? '#e53e3e' : def;

  return (
    <svg viewBox="0 0 800 600" className="w-full h-full" style={{ minHeight: 500 }}>
      <defs>
        <pattern id="grid-h" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="hsl(var(--border))" strokeWidth="0.3" />
        </pattern>
        <filter id="fault-glow-h">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feFlood floodColor="#e53e3e" floodOpacity="0.4" result="color" />
          <feComposite in="color" in2="blur" operator="in" result="shadow" />
          <feMerge><feMergeNode in="shadow" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <rect width="800" height="600" fill="url(#grid-h)" />

      <text x="400" y="25" textAnchor="middle" fill="hsl(var(--foreground))" fontSize="13" fontFamily="JetBrains Mono" fontWeight="bold">
        HİDROLİK ASANSÖR — VALF KONTROL DEVRESİ
      </text>
      <text x="400" y="40" textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="9" fontFamily="JetBrains Mono">
        Pompa + Oransal Valf + Piston Hidrolik Şeması
      </text>

      {/* Animated Wires */}
      <AnimatedWire points={[[75,72],[75,95]]} color="#e53e3e" isActive={isFlowing} direction={1} dotCount={2} duration={1.5} />
      <AnimatedWire points={[[95,72],[95,95]]} color="#e53e3e" isActive={isFlowing} direction={1} dotCount={2} duration={1.5} />
      <AnimatedWire points={[[115,72],[115,95]]} color="#e53e3e" isActive={isFlowing} direction={1} dotCount={2} duration={1.5} />
      <AnimatedWire points={[[92,123],[92,140]]} color="hsl(var(--muted-foreground))" isActive={isFlowing} direction={1} dotCount={2} duration={1} />
      <AnimatedWire points={[[92,175],[92,195]]} color="hsl(var(--muted-foreground))" isActive={isFlowing} direction={1} dotCount={2} duration={1} />
      <AnimatedWire points={[[92,227],[92,245]]} color="hsl(var(--muted-foreground))" isActive={isFlowing} direction={1} dotCount={2} duration={1} />
      <AnimatedWire points={[[120,275],[160,275],[160,430],[220,430]]} color="hsl(142 70% 45%)" isActive={isFlowing} direction={1} dotCount={4} duration={3} />
      <AnimatedWire points={[[120,260],[160,260],[160,180],[280,180]]} color="hsl(142 70% 45%)" isActive={isFlowing} direction={1} dotCount={4} duration={2.5} strokeWidth={3} />
      <AnimatedWire points={[[390,150],[430,150],[430,350]]} color="hsl(142 70% 45%)" isActive={isFlowing} direction={1} dotCount={3} duration={2} strokeWidth={3} />

      {/* Clickable Wire Hit Areas */}
      {onWireClick && (
        <>
          <rect x={65} y={65} width={60} height={32} fill="transparent" className="cursor-pointer hover:fill-primary/5" onClick={() => onWireClick('w-power-main')} />
          <rect x={80} y={126} width={25} height={16} fill="transparent" className="cursor-pointer hover:fill-primary/5" onClick={() => onWireClick('w-drive-input')} />
          <rect x={80} y={178} width={25} height={19} fill="transparent" className="cursor-pointer hover:fill-primary/5" onClick={() => onWireClick('w-drive-input')} />
          <rect x={80} y={230} width={25} height={17} fill="transparent" className="cursor-pointer hover:fill-primary/5" onClick={() => onWireClick('w-motor')} />
          <rect x={120} y={255} width={45} height={25} fill="transparent" className="cursor-pointer hover:fill-primary/5" onClick={() => onWireClick('w-control-bus')} />
          <rect x={155} y={270} width={12} height={165} fill="transparent" className="cursor-pointer hover:fill-primary/5" onClick={() => onWireClick('w-control-bus')} />
          <rect x={673} y={80} width={14} height={safetyChain.slice(0,8).length * 35} fill="transparent" className="cursor-pointer hover:fill-primary/5" onClick={() => onWireClick('w-safety-chain')} />
        </>
      )}

      {/* Power Supply */}
      <text x="55" y="65" fill="hsl(var(--muted-foreground))" fontSize="9" fontFamily="JetBrains Mono">3~ 400V</text>
      {['R', 'S', 'T'].map((p, i) => (
        <text key={p} x={75 + i * 20} y={69} textAnchor="middle" fill="#e53e3e" fontSize="8" fontFamily="JetBrains Mono">{p}</text>
      ))}

      <rect x={50} y={95} width={85} height={28} rx={3} fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth={1.5} />
      <text x={92} y={112} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono">ANA ŞALTER Q1</text>

      <g onClick={() => onClick('vvvf-drive')} {...hp('vvvf-drive')} className="cursor-pointer">
        <rect x={45} y={140} width={95} height={35} rx={3} fill="hsl(var(--card))" stroke="#9f7aea" strokeWidth={1.5} />
        <text x={92} y={157} textAnchor="middle" fill="#9f7aea" fontSize="8" fontFamily="JetBrains Mono">SOFT STARTER</text>
        <text x={92} y={168} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="6" fontFamily="JetBrains Mono">Siemens 3RW</text>
      </g>

      <g onClick={() => onClick('main-contactor')} {...hp('main-contactor')} className="cursor-pointer">
        <rect x={45} y={195} width={95} height={32} rx={3} fill="hsl(var(--card))"
          stroke={blockStroke('main-contactor', getVal('do-main-contactor') ? '#48bb78' : 'hsl(var(--border))')} strokeWidth={1.5} />
        <text x={92} y={210} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono">POMPA KM1</text>
        <text x={92} y={222} textAnchor="middle" fill={getVal('do-main-contactor') ? '#48bb78' : 'hsl(var(--muted-foreground))'} fontSize="7" fontFamily="JetBrains Mono">
          {getVal('do-main-contactor') ? '● ÇALIŞIYOR' : '○ DURDU'}
        </text>
      </g>

      <g onClick={() => onClick('motor')} {...hp('motor')} className="cursor-pointer"
        filter={isAffected('motor') ? 'url(#fault-glow-h)' : undefined}>
        <circle cx={92} cy={275} r={28} fill="hsl(var(--card))"
          stroke={blockStroke('motor', 'hsl(var(--primary))')} strokeWidth={2} />
        <text x={92} y={270} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="9" fontFamily="JetBrains Mono" fontWeight="bold">POMPA</text>
        <text x={92} y={282} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="9" fontFamily="JetBrains Mono">M</text>
        <text x={92} y={295} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="6" fontFamily="JetBrains Mono">
          {Number(getVal('ai-motor-current') || 0).toFixed(1)}A
        </text>
        {animationState.isMoving && (
          <motion.circle cx={92} cy={275} r={32} fill="none" stroke="hsl(var(--primary))" strokeWidth="1"
            animate={{ r: [32, 37, 32], opacity: [0.5, 0, 0.5] }} transition={{ duration: 1, repeat: Infinity }} />
        )}
      </g>

      {/* Hydraulic Circuit */}
      <rect x={200} y={60} width={310} height={460} rx={4} fill="hsl(var(--card))" stroke="hsl(142 70% 45%)" strokeWidth={2} />
      <text x={355} y={82} textAnchor="middle" fill="hsl(142 70% 45%)" fontSize="11" fontFamily="JetBrains Mono" fontWeight="bold">HİDROLİK DEVRE</text>

      <rect x={220} y={400} width={120} height={60} rx={4} fill="hsl(var(--muted))" stroke="hsl(var(--border))" strokeWidth={1.5} />
      <text x={280} y={425} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono">YAĞ TANKI</text>
      <text x={280} y={440} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">Seviye: OK</text>
      <text x={280} y={453} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">
        Sıcaklık: {Number(getVal('ai-motor-temp') || 35).toFixed(0)}°C
      </text>

      <circle cx={210} cy={180} r={12} fill="hsl(var(--card))" stroke="#d69e2e" strokeWidth={1.5} />
      <text x={210} y={178} textAnchor="middle" fill="#d69e2e" fontSize="6" fontFamily="JetBrains Mono">P</text>
      <text x={210} y={188} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="5" fontFamily="JetBrains Mono">
        {Number(getVal('ao-drive-voltage') || 0).toFixed(0)} bar
      </text>

      <g onClick={() => onClick('vvvf-drive')} {...hp('vvvf-drive')} className="cursor-pointer">
        <rect x={260} y={100} width={130} height={100} rx={4} fill="hsl(var(--muted))" stroke="hsl(142 70% 45%)" strokeWidth={2} />
        <text x={325} y={120} textAnchor="middle" fill="hsl(142 70% 45%)" fontSize="9" fontFamily="JetBrains Mono" fontWeight="bold">VALF BLOĞU</text>
        <text x={325} y={135} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">Bucher / GMV</text>
        <rect x={270} y={145} width={50} height={20} rx={2} fill="hsl(var(--card))" stroke="#48bb78" strokeWidth={1} />
        <text x={295} y={158} textAnchor="middle" fill="#48bb78" fontSize="6" fontFamily="JetBrains Mono">YUKARI</text>
        <rect x={330} y={145} width={50} height={20} rx={2} fill="hsl(var(--card))" stroke="#e53e3e" strokeWidth={1} />
        <text x={355} y={158} textAnchor="middle" fill="#e53e3e" fontSize="6" fontFamily="JetBrains Mono">AŞAĞI</text>
        <text x={325} y={190} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="6" fontFamily="JetBrains Mono">Oransal kontrol</text>
      </g>

      <g onClick={() => onClick('motor')} {...hp('motor')} className="cursor-pointer">
        <rect x={415} y={220} width={30} height={200} rx={2} fill="hsl(var(--muted))" stroke="hsl(var(--border))" strokeWidth={1.5} />
        <rect x={420} y={220} width={20} height={80} rx={1} fill="hsl(142 70% 45% / 0.3)" stroke="hsl(142 70% 45%)" strokeWidth={1} />
        <text x={430} y={360} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="7" fontFamily="JetBrains Mono" transform="rotate(-90,430,360)">PİSTON</text>
        <line x1={430} y1={220} x2={430} y2={140} stroke="hsl(var(--foreground))" strokeWidth="3" />
        <text x={455} y={145} fill="hsl(var(--muted-foreground))" fontSize="6" fontFamily="JetBrains Mono">↑ KABİN</text>
      </g>

      <rect x={220} y={310} width={100} height={28} rx={3} fill="hsl(var(--card))" stroke="#e53e3e" strokeWidth={1} />
      <text x={270} y={325} textAnchor="middle" fill="#e53e3e" fontSize="7" fontFamily="JetBrains Mono">PATLAMA VALFİ</text>
      <text x={270} y={335} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="6" fontFamily="JetBrains Mono">Rupture valve</text>

      <rect x={220} y={345} width={100} height={28} rx={3} fill="hsl(var(--card))" stroke="#d69e2e" strokeWidth={1} />
      <text x={270} y={360} textAnchor="middle" fill="#d69e2e" fontSize="7" fontFamily="JetBrains Mono">MANUEL İNİŞ</text>
      <text x={270} y={370} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="6" fontFamily="JetBrains Mono">Elektrik kesintisi</text>

      <rect x={350} y={380} width={100} height={28} rx={3} fill="hsl(var(--card))" stroke="#d69e2e" strokeWidth={1} />
      <text x={400} y={395} textAnchor="middle" fill="#d69e2e" fontSize="7" fontFamily="JetBrains Mono">BASINÇ ŞALTERİ</text>
      <text x={400} y={405} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="6" fontFamily="JetBrains Mono">Max: 60 bar</text>

      <rect x={350} y={420} width={100} height={45} rx={3} fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth={1} />
      <text x={400} y={435} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="7" fontFamily="JetBrains Mono">SENSÖRLER</text>
      <text x={400} y={447} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="6" fontFamily="JetBrains Mono">
        Yağ Sıcaklık: {Number(getVal('ai-motor-temp') || 35).toFixed(0)}°C
      </text>
      <text x={400} y={457} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="6" fontFamily="JetBrains Mono">Yağ Seviye: OK</text>

      {/* Safety Chain */}
      <text x={680} y={65} textAnchor="middle" fill="hsl(var(--destructive))" fontSize="10" fontFamily="JetBrains Mono" fontWeight="bold">EMNİYET</text>
      <AnimatedWire
        points={safetyChain.slice(0, 8).map((_, i) => [680, 80 + i * 35 + 13] as [number, number])}
        color={chainOk ? '#48bb78' : '#e53e3e'} isActive={chainOk} direction={1} dotCount={3} duration={3}
      />
      {safetyChain.slice(0, 8).map((link, i) => {
        const y = 80 + i * 35;
        const isFaulted = isAffected(link.componentId);
        return (
          <g key={link.id} onClick={() => onClick(link.componentId)} {...hp(link.componentId)} className="cursor-pointer">
            <rect x={610} y={y} width={140} height={26} rx={2}
              fill={isFaulted ? 'rgba(229,62,62,0.15)' : link.isActive ? 'rgba(72,187,120,0.08)' : 'rgba(229,62,62,0.08)'}
              stroke={isFaulted ? '#e53e3e' : link.isActive ? '#48bb78' : '#e53e3e'} strokeWidth={1} />
            <text x={638} y={y + 11} fill="hsl(var(--foreground))" fontSize="6" fontFamily="JetBrains Mono">{link.name}</text>
            <text x={638} y={y + 20} fill={link.isActive ? '#48bb78' : '#e53e3e'} fontSize="6" fontFamily="JetBrains Mono">
              {link.isActive ? '● OK' : '○ AÇIK'}
            </text>
          </g>
        );
      })}

      {/* Status */}
      <rect x={580} y={480} width={200} height={100} rx={4} fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth={1} />
      <text x={680} y={498} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="9" fontFamily="JetBrains Mono" fontWeight="bold">DURUM</text>
      <text x={595} y={515} fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">
        Emniyet: <tspan fill={chainOk ? '#48bb78' : '#e53e3e'}>{chainOk ? 'OK' : 'HATA'}</tspan>
      </text>
      <text x={595} y={530} fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">
        Basınç: <tspan fill="hsl(var(--foreground))">{Number(getVal('ao-drive-voltage') || 0).toFixed(0)} bar</tspan>
      </text>
      <text x={595} y={545} fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">
        Pompa: <tspan fill="hsl(var(--foreground))">{Number(getVal('ai-motor-current') || 0).toFixed(1)}A</tspan>
      </text>
      <text x={595} y={560} fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">
        Kat: <tspan fill="hsl(var(--foreground))">{elevatorStatus.floor}</tspan> | Hız: <tspan fill="hsl(var(--foreground))">{Number(getVal('ai-speed') || 0).toFixed(2)} m/s</tspan>
      </text>

      {multimeter.isActive && (
        <text x={400} y={590} textAnchor="middle" fill="hsl(var(--primary))" fontSize="8" fontFamily="JetBrains Mono" fontWeight="bold">
          ⚡ MULTİMETRE AKTİF — Ölçüm yapmak için bileşenlere tıklayın
        </text>
      )}
    </svg>
  );
};

export default HydraulicSchematic;
