import { useElevatorStore } from '@/store/elevatorStore';
import { faultScenarios } from '@/data/elevatorComponents';
import { motion } from 'framer-motion';
import AnimatedWire from './AnimatedWire';
import { handleSchematicClick } from './SchematicMultimeter';

interface SchematicProps {
  onWireClick?: (wireId: string) => void;
}

const GearedSchematic = ({ onWireClick }: SchematicProps) => {
  const { safetyChain, elevatorStatus, selectComponent, hoverComponent, ioSignals, animationState, activeFaultId, multimeter, setProbe, measureReading } = useElevatorStore();
  const chainOk = elevatorStatus.safetyChainOk;
  const activeFault = faultScenarios.find(f => f.id === activeFaultId);
  const affected = activeFault?.affectedComponents || [];
  const isAffected = (id: string) => affected.includes(id);
  const getVal = (id: string) => ioSignals.find(s => s.id === id)?.value;
  const isFlowing = animationState.isMoving && chainOk;

  const onClick = (id: string) => handleSchematicClick(id, multimeter, setProbe, measureReading, selectComponent);
  const hp = (id: string) => ({ onMouseEnter: () => hoverComponent(id), onMouseLeave: () => hoverComponent(null) });

  const FaultPulse = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => (
    <motion.rect x={x} y={y} width={w} height={h} rx={3} fill="#e53e3e" opacity={0.12}
      animate={{ opacity: [0.06, 0.2, 0.06] }} transition={{ duration: 1.2, repeat: Infinity }} />
  );

  const blockStroke = (id: string, def: string) => isAffected(id) ? '#e53e3e' : def;

  return (
    <svg viewBox="0 0 800 600" className="w-full h-full" style={{ minHeight: 500 }}>
      <defs>
        <pattern id="grid-g" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="hsl(var(--border))" strokeWidth="0.3" />
        </pattern>
        <filter id="fault-glow-g">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feFlood floodColor="#e53e3e" floodOpacity="0.4" result="color" />
          <feComposite in="color" in2="blur" operator="in" result="shadow" />
          <feMerge><feMergeNode in="shadow" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <rect width="800" height="600" fill="url(#grid-g)" />

      <text x="400" y="25" textAnchor="middle" fill="hsl(var(--foreground))" fontSize="13" fontFamily="JetBrains Mono" fontWeight="bold">
        MAKİNE DAİRELİ DİŞLİLİ — YILDIZ-ÜÇGEN KALKIŞ DEVRESİ
      </text>
      <text x="400" y="40" textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="9" fontFamily="JetBrains Mono">
        Asenkron Motor + Solucan Dişli Redüktör — Y/Δ Kontaktör Şeması
      </text>

      {/* Animated Wires */}
      <AnimatedWire points={[[75,72],[75,95]]} color="#e53e3e" isActive={isFlowing} direction={1} dotCount={2} duration={1.5} />
      <AnimatedWire points={[[95,72],[95,95]]} color="#e53e3e" isActive={isFlowing} direction={1} dotCount={2} duration={1.5} />
      <AnimatedWire points={[[115,72],[115,95]]} color="#e53e3e" isActive={isFlowing} direction={1} dotCount={2} duration={1.5} />
      <AnimatedWire points={[[92,123],[92,140]]} color="hsl(var(--muted-foreground))" isActive={isFlowing} direction={1} dotCount={2} duration={1} />
      <AnimatedWire points={[[92,165],[92,180]]} color="hsl(var(--muted-foreground))" isActive={isFlowing} direction={1} dotCount={2} duration={1} />
      <AnimatedWire points={[[90,400],[90,425]]} color="hsl(var(--primary))" isActive={isFlowing} direction={1} dotCount={2} duration={1.2} />
      <AnimatedWire points={[[120,400],[120,425]]} color="hsl(var(--primary))" isActive={isFlowing} direction={1} dotCount={2} duration={1.2} />
      <AnimatedWire points={[[150,400],[150,425]]} color="hsl(var(--primary))" isActive={isFlowing} direction={1} dotCount={2} duration={1.2} />
      <AnimatedWire points={[[130,445],[172,450]]} color="#d69e2e" isActive={isFlowing} direction={1} dotCount={2} duration={1.5} />

      {/* Clickable Wire Hit Areas */}
      {onWireClick && (
        <>
          <rect x={65} y={65} width={60} height={32} fill="transparent" className="cursor-pointer hover:fill-primary/5" onClick={() => onWireClick('w-power-main')} />
          <rect x={80} y={126} width={25} height={16} fill="transparent" className="cursor-pointer hover:fill-primary/5" onClick={() => onWireClick('w-drive-input')} />
          <rect x={80} y={168} width={25} height={14} fill="transparent" className="cursor-pointer hover:fill-primary/5" onClick={() => onWireClick('w-drive-input')} />
          <rect x={78} y={402} width={85} height={25} fill="transparent" className="cursor-pointer hover:fill-primary/5" onClick={() => onWireClick('w-motor')} />
          <rect x={120} y={440} width={55} height={18} fill="transparent" className="cursor-pointer hover:fill-primary/5" onClick={() => onWireClick('w-encoder')} />
          <rect x={573} y={80} width={14} height={safetyChain.length * 38} fill="transparent" className="cursor-pointer hover:fill-primary/5" onClick={() => onWireClick('w-safety-chain')} />
        </>
      )}

      {/* 3-Phase */}
      <text x="55" y="65" fill="hsl(var(--muted-foreground))" fontSize="9" fontFamily="JetBrains Mono">3~ 400V</text>
      {['R', 'S', 'T'].map((p, i) => (
        <text key={p} x={75 + i * 20} y={69} textAnchor="middle" fill="#e53e3e" fontSize="8" fontFamily="JetBrains Mono">{p}</text>
      ))}

      <g onClick={() => onClick('main-switch')} {...hp('main-switch')} className="cursor-pointer">
        <rect x={50} y={95} width={85} height={28} rx={3} fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth={1.5} />
        <text x={92} y={112} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono">ANA ŞALTER Q1</text>
      </g>

      <g onClick={() => onClick('main-switch')} {...hp('main-switch')} className="cursor-pointer">
        <rect x={50} y={140} width={85} height={25} rx={2} fill="hsl(var(--card))" stroke="#d69e2e" strokeWidth={1} />
        <text x={92} y={156} textAnchor="middle" fill="#d69e2e" fontSize="7" fontFamily="JetBrains Mono">TERMİK LRD (F1)</text>
      </g>

      <rect x={155} y={95} width={90} height={28} rx={3} fill="hsl(var(--card))" stroke="#9f7aea" strokeWidth={1} />
      <text x={200} y={112} textAnchor="middle" fill="#9f7aea" fontSize="7" fontFamily="JetBrains Mono">FAZ KORUMA (K0)</text>

      {/* Star-Delta Block */}
      <rect x={25} y={180} width={260} height={220} rx={4} fill="hsl(var(--card))" stroke="hsl(var(--primary))" strokeWidth={2} />
      <text x={155} y={198} textAnchor="middle" fill="hsl(var(--primary))" fontSize="11" fontFamily="JetBrains Mono" fontWeight="bold">Y / Δ KONTAKTÖR GRUBU</text>

      <g onClick={() => onClick('main-contactor')} {...hp('main-contactor')} className="cursor-pointer"
        filter={isAffected('main-contactor') ? 'url(#fault-glow-g)' : undefined}>
        <rect x={40} y={210} width={100} height={35} rx={3} fill="hsl(var(--muted))"
          stroke={blockStroke('main-contactor', getVal('do-main-contactor') ? '#48bb78' : 'hsl(var(--border))')} strokeWidth={1.5} />
        {isAffected('main-contactor') && <FaultPulse x={40} y={210} w={100} h={35} />}
        <text x={90} y={225} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono">ANA KM1</text>
        <text x={90} y={238} textAnchor="middle" fill={getVal('do-main-contactor') ? '#48bb78' : 'hsl(var(--muted-foreground))'} fontSize="7" fontFamily="JetBrains Mono">
          {getVal('do-main-contactor') ? '● ÇEKİLİ' : '○ DÜŞÜK'}
        </text>
      </g>

      <rect x={40} y={255} width={100} height={35} rx={3} fill="hsl(var(--muted))" stroke="#d69e2e" strokeWidth={1.5} />
      <text x={90} y={270} textAnchor="middle" fill="#d69e2e" fontSize="8" fontFamily="JetBrains Mono">YILDIZ KM2</text>
      <text x={90} y={283} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">
        {animationState.isMoving ? '● KALKIŞ' : '○ DÜŞÜK'}
      </text>

      <rect x={160} y={255} width={110} height={35} rx={3} fill="hsl(var(--muted))" stroke="#48bb78" strokeWidth={1.5} />
      <text x={215} y={270} textAnchor="middle" fill="#48bb78" fontSize="8" fontFamily="JetBrains Mono">ÜÇGEN KM3</text>
      <text x={215} y={283} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">
        {animationState.isMoving ? '● TAM HIZ' : '○ DÜŞÜK'}
      </text>

      <rect x={40} y={300} width={100} height={30} rx={3} fill="hsl(var(--muted))" stroke="hsl(var(--border))" strokeWidth={1} />
      <text x={90} y={318} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="7" fontFamily="JetBrains Mono">YUKARI KM4</text>

      <rect x={160} y={300} width={110} height={30} rx={3} fill="hsl(var(--muted))" stroke="hsl(var(--border))" strokeWidth={1} />
      <text x={215} y={318} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="7" fontFamily="JetBrains Mono">AŞAĞI KM5</text>

      <rect x={40} y={340} width={230} height={25} rx={2} fill="hsl(var(--muted))" stroke="#9f7aea" strokeWidth={1} />
      <text x={155} y={356} textAnchor="middle" fill="#9f7aea" fontSize="7" fontFamily="JetBrains Mono">ZAMAN RÖLESİ T1 — Y→Δ geçiş: 3-5 sn</text>

      <text x={155} y={385} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">
        ⚠ KM2-KM3 mekanik kilit (interlock) — aynı anda çekilemez
      </text>

      {['U', 'V', 'W'].map((p, i) => (
        <text key={p} x={90 + i * 30} y={420} textAnchor="middle" fill="hsl(var(--primary))" fontSize="7" fontFamily="JetBrains Mono">{p}</text>
      ))}

      <g onClick={() => onClick('motor')} {...hp('motor')} className="cursor-pointer">
        <rect x={50} y={425} width={80} height={40} rx={3} fill="hsl(var(--card))" stroke="#d69e2e" strokeWidth={1.5} />
        <text x={90} y={442} textAnchor="middle" fill="#d69e2e" fontSize="8" fontFamily="JetBrains Mono">REDÜKTÖR</text>
        <text x={90} y={455} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="6" fontFamily="JetBrains Mono">Solucan Dişli</text>
      </g>

      <g onClick={() => onClick('motor')} {...hp('motor')} className="cursor-pointer"
        filter={isAffected('motor') ? 'url(#fault-glow-g)' : undefined}>
        <circle cx={200} cy={450} r={28} fill="hsl(var(--card))"
          stroke={blockStroke('motor', 'hsl(var(--primary))')} strokeWidth={2} />
        <text x={200} y={445} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="10" fontFamily="JetBrains Mono" fontWeight="bold">ASM</text>
        <text x={200} y={458} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">3~ Asenkron</text>
        {animationState.isMoving && (
          <motion.circle cx={200} cy={450} r={32} fill="none" stroke="hsl(var(--primary))" strokeWidth="1"
            animate={{ r: [32, 37, 32], opacity: [0.5, 0, 0.5] }} transition={{ duration: 1, repeat: Infinity }} />
        )}
      </g>

      <g onClick={() => onClick('brake')} {...hp('brake')} className="cursor-pointer">
        <rect x={155} y={490} width={90} height={28} rx={3} fill="hsl(var(--card))"
          stroke={animationState.brakeOpen ? '#48bb78' : '#e53e3e'} strokeWidth={1.5} />
        <text x={200} y={507} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono">FREN</text>
        <text x={200} y={515} textAnchor="middle" fill={animationState.brakeOpen ? '#48bb78' : '#e53e3e'} fontSize="6" fontFamily="JetBrains Mono">
          {animationState.brakeOpen ? 'AÇIK' : 'KAPALI'}
        </text>
      </g>

      {/* Safety Chain */}
      <text x={580} y={65} textAnchor="middle" fill="hsl(var(--destructive))" fontSize="10" fontFamily="JetBrains Mono" fontWeight="bold">EMNİYET ZİNCİRİ</text>
      <AnimatedWire
        points={safetyChain.map((_, i) => [580, 80 + i * 38 + 14] as [number, number])}
        color={chainOk ? '#48bb78' : '#e53e3e'} isActive={chainOk} direction={1} dotCount={4} duration={3}
      />
      {safetyChain.map((link, i) => {
        const y = 80 + i * 38;
        const isFaulted = isAffected(link.componentId);
        return (
          <g key={link.id} onClick={() => onClick(link.componentId)} {...hp(link.componentId)} className="cursor-pointer"
            filter={isFaulted ? 'url(#fault-glow-g)' : undefined}>
            <rect x={510} y={y} width={140} height={28} rx={2}
              fill={isFaulted ? 'rgba(229,62,62,0.15)' : link.isActive ? 'rgba(72,187,120,0.08)' : 'rgba(229,62,62,0.08)'}
              stroke={isFaulted ? '#e53e3e' : link.isActive ? '#48bb78' : '#e53e3e'} strokeWidth={isFaulted ? 2 : 1} />
            {isFaulted && <FaultPulse x={510} y={y} w={140} h={28} />}
            <text x={538} y={y + 12} fill={isFaulted ? '#e53e3e' : 'hsl(var(--foreground))'} fontSize="7" fontFamily="JetBrains Mono">{link.name}</text>
            <text x={538} y={y + 22} fill={link.isActive ? '#48bb78' : '#e53e3e'} fontSize="6" fontFamily="JetBrains Mono">
              {isFaulted ? '⚠ ARIZA' : link.isActive ? '● KAPALI' : '○ AÇIK'}
            </text>
          </g>
        );
      })}

      {/* Status */}
      <rect x={490} y={480} width={170} height={100} rx={4} fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth={1} />
      <text x={575} y={498} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="9" fontFamily="JetBrains Mono" fontWeight="bold">DURUM</text>
      <text x={505} y={515} fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">
        Emniyet: <tspan fill={chainOk ? '#48bb78' : '#e53e3e'}>{chainOk ? 'OK' : 'HATA'}</tspan>
      </text>
      <text x={505} y={530} fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">
        Motor: <tspan fill="hsl(var(--foreground))">{Number(getVal('ai-motor-current') || 0).toFixed(1)}A</tspan> | <tspan fill="hsl(var(--foreground))">{Number(getVal('ai-motor-temp') || 0).toFixed(0)}°C</tspan>
      </text>
      <text x={505} y={545} fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">
        Kat: <tspan fill="hsl(var(--foreground))">{elevatorStatus.floor}</tspan> | Kapı: <tspan fill="hsl(var(--foreground))">{elevatorStatus.doorState}</tspan>
      </text>
      <text x={505} y={560} fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">
        Hız: <tspan fill="hsl(var(--foreground))">{Number(getVal('ai-speed') || 0).toFixed(2)} m/s</tspan>
      </text>

      {multimeter.isActive && (
        <text x={400} y={590} textAnchor="middle" fill="hsl(var(--primary))" fontSize="8" fontFamily="JetBrains Mono" fontWeight="bold">
          ⚡ MULTİMETRE AKTİF — Ölçüm yapmak için bileşenlere tıklayın
        </text>
      )}
    </svg>
  );
};

export default GearedSchematic;
