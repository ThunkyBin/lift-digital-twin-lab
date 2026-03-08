import { useElevatorStore } from '@/store/elevatorStore';
import { faultScenarios } from '@/data/elevatorComponents';
import { motion } from 'framer-motion';
import AnimatedWire from './AnimatedWire';
import { handleSchematicClick, getTerminalForComponent } from './SchematicMultimeter';

interface SchematicProps {
  onWireClick?: (wireId: string) => void;
}

const MRLSchematic = ({ onWireClick }: SchematicProps) => {
  const { safetyChain, elevatorStatus, selectComponent, hoverComponent, ioSignals, animationState, activeFaultId, multimeter, setProbe, measureReading } = useElevatorStore();
  const chainOk = elevatorStatus.safetyChainOk;
  const activeFault = faultScenarios.find(f => f.id === activeFaultId);
  const affected = activeFault?.affectedComponents || [];
  const isAffected = (id: string) => affected.includes(id);
  const getVal = (id: string) => ioSignals.find(s => s.id === id)?.value;
  const isFlowing = animationState.isMoving && chainOk;

  const onClick = (id: string) => handleSchematicClick(id, multimeter, setProbe, measureReading, selectComponent);
  const onHover = (id: string | null) => hoverComponent(id);
  const hp = (id: string) => ({ onMouseEnter: () => onHover(id), onMouseLeave: () => onHover(null) });

  const FaultPulse = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => (
    <motion.rect x={x} y={y} width={w} height={h} rx={3} fill="#e53e3e" opacity={0.12}
      animate={{ opacity: [0.06, 0.2, 0.06] }} transition={{ duration: 1.2, repeat: Infinity }} />
  );

  const blockStroke = (id: string, def: string) => isAffected(id) ? '#e53e3e' : def;

  const ProbeMarker = ({ x, y, componentId }: { x: number; y: number; componentId: string }) => {
    if (!multimeter.isActive) return null;
    const terminal = getTerminalForComponent(componentId);
    if (!terminal) return null;
    const isProbeA = multimeter.probeA === terminal.terminalId;
    const isProbeB = multimeter.probeB === terminal.terminalId;
    if (!isProbeA && !isProbeB) return null;
    return (
      <g>
        <circle cx={x} cy={y} r={6} fill={isProbeA ? '#e53e3e' : '#333'} opacity={0.9} />
        <text x={x} y={y + 3} textAnchor="middle" fill="white" fontSize="7" fontWeight="bold">{isProbeA ? 'A' : 'B'}</text>
      </g>
    );
  };

  return (
    <svg viewBox="0 0 800 600" className="w-full h-full" style={{ minHeight: 500 }}>
      <defs>
        <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="hsl(var(--border))" strokeWidth="0.3" />
        </pattern>
        <filter id="fault-glow">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feFlood floodColor="#e53e3e" floodOpacity="0.4" result="color" />
          <feComposite in="color" in2="blur" operator="in" result="shadow" />
          <feMerge><feMergeNode in="shadow" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <rect width="800" height="600" fill="url(#grid)" />

      <text x="400" y="25" textAnchor="middle" fill="hsl(var(--foreground))" fontSize="13" fontFamily="JetBrains Mono" fontWeight="bold">
        MRL DİŞLİSİZ — VVVF SÜRÜCÜ DEVRESİ
      </text>
      <text x="400" y="40" textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="9" fontFamily="JetBrains Mono">
        PMSM Motor + Frekans Dönüştürücü Kontrol Şeması
      </text>

      {/* === Animated Wires === */}
      <AnimatedWire points={[[80,72],[80,95]]} color="#e53e3e" isActive={isFlowing} direction={1} dotCount={2} duration={1.5} />
      <AnimatedWire points={[[100,72],[100,95]]} color="#e53e3e" isActive={isFlowing} direction={1} dotCount={2} duration={1.5} />
      <AnimatedWire points={[[120,72],[120,95]]} color="#e53e3e" isActive={isFlowing} direction={1} dotCount={2} duration={1.5} />
      <AnimatedWire points={[[97,125],[97,145]]} color="hsl(var(--primary))" isActive={isFlowing} direction={1} dotCount={2} duration={1} />
      <AnimatedWire points={[[90,315],[90,345]]} color="hsl(var(--primary))" isActive={isFlowing} direction={1} dotCount={2} duration={1.2} />
      <AnimatedWire points={[[120,315],[120,345]]} color="hsl(var(--primary))" isActive={isFlowing} direction={1} dotCount={2} duration={1.2} />
      <AnimatedWire points={[[150,315],[150,345]]} color="hsl(var(--primary))" isActive={isFlowing} direction={1} dotCount={2} duration={1.2} />
      <AnimatedWire points={[[148,375],[195,375]]} color="#48bb78" isActive={isFlowing} direction={1} dotCount={2} duration={1.5} />
      <AnimatedWire points={[[275,370],[275,300],[250,300]]} color="#48bb78" isActive={isFlowing} direction={-1} dotCount={3} duration={2} />

      {/* === Clickable Wire Hit Areas === */}
      {onWireClick && (
        <>
          {/* Power main → breaker */}
          <rect x={70} y={65} width={60} height={32} fill="transparent" className="cursor-pointer hover:fill-primary/5" onClick={() => onWireClick('w-power-main')} />
          {/* Breaker → drive */}
          <rect x={85} y={128} width={25} height={20} fill="transparent" className="cursor-pointer hover:fill-primary/5" onClick={() => onWireClick('w-drive-input')} />
          {/* Drive → motor */}
          <rect x={78} y={318} width={85} height={30} fill="transparent" className="cursor-pointer hover:fill-primary/5" onClick={() => onWireClick('w-motor')} />
          {/* Motor → encoder */}
          <rect x={148} y={365} width={50} height={20} fill="transparent" className="cursor-pointer hover:fill-primary/5" onClick={() => onWireClick('w-encoder')} />
          {/* Encoder feedback */}
          <rect x={268} y={295} width={20} height={80} fill="transparent" className="cursor-pointer hover:fill-primary/5" onClick={() => onWireClick('w-encoder')} />
        </>
      )}


      <text x="60" y="65" fill="hsl(var(--muted-foreground))" fontSize="9" fontFamily="JetBrains Mono">3~ 400V</text>
      {['L1', 'L2', 'L3'].map((p, i) => (
        <text key={p} x={80 + i * 20} y={69} textAnchor="middle" fill="#e53e3e" fontSize="8" fontFamily="JetBrains Mono">{p}</text>
      ))}

      {/* Main Breaker */}
      <g onClick={() => onClick('main-switch')} {...hp('main-switch')} className="cursor-pointer">
        <rect x={55} y={95} width={85} height={30} rx={3} fill="hsl(var(--card))"
          stroke={blockStroke('main-switch', 'hsl(var(--border))')} strokeWidth={1.5} />
        <text x={97} y={113} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono">ANA ŞALTER Q1</text>
        <ProbeMarker x={55} y={95} componentId="main-switch" />
      </g>

      {/* VVVF Drive Block */}
      <g onClick={() => onClick('vvvf-drive')} {...hp('vvvf-drive')} className="cursor-pointer"
        filter={isAffected('vvvf-drive') ? 'url(#fault-glow)' : undefined}>
        <rect x={30} y={145} width={220} height={170} rx={4} fill="hsl(var(--card))"
          stroke={blockStroke('vvvf-drive', 'hsl(var(--primary))')} strokeWidth={2} />
        {isAffected('vvvf-drive') && <FaultPulse x={30} y={145} w={220} h={170} />}
        <text x={140} y={165} textAnchor="middle" fill="hsl(var(--primary))" fontSize="11" fontFamily="JetBrains Mono" fontWeight="bold">VVVF SÜRÜCÜ</text>
        <text x={140} y={178} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="8" fontFamily="JetBrains Mono">Yaskawa L1000A / ABB ACS355</text>
        <rect x={45} y={190} width={60} height={30} rx={2} fill="hsl(var(--muted))" stroke="hsl(var(--border))" strokeWidth={1} />
        <text x={75} y={208} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="7" fontFamily="JetBrains Mono">DOĞRULTUCU</text>
        <AnimatedWire points={[[105,205],[125,205]]} color="#d69e2e" isActive={isFlowing} direction={1} dotCount={1} duration={0.8} />
        <rect x={125} y={190} width={50} height={30} rx={2} fill="hsl(var(--muted))" stroke="#d69e2e" strokeWidth={1} />
        <text x={150} y={203} textAnchor="middle" fill="#d69e2e" fontSize="7" fontFamily="JetBrains Mono">DC BUS</text>
        <text x={150} y={214} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="6" fontFamily="JetBrains Mono">540V DC</text>
        <AnimatedWire points={[[175,205],[195,205]]} color="#d69e2e" isActive={isFlowing} direction={1} dotCount={1} duration={0.8} />
        <rect x={125} y={230} width={110} height={30} rx={2} fill="hsl(var(--muted))" stroke="hsl(var(--border))" strokeWidth={1} />
        <text x={180} y={248} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="7" fontFamily="JetBrains Mono">İNVERTER (IGBT)</text>
        <text x={140} y={280} textAnchor="middle" fill={isAffected('vvvf-drive') ? '#e53e3e' : 'hsl(var(--accent))'} fontSize="8" fontFamily="JetBrains Mono">
          {isAffected('vvvf-drive') ? '⚠ SÜRÜCÜ HATASI' : `f = ${Number(getVal('ao-drive-freq') || 0).toFixed(0)} Hz | U = ${Number(getVal('ao-drive-voltage') || 0).toFixed(0)} V`}
        </text>
        <text x={140} y={295} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">U/V/W çıkış → PMSM Motor</text>
        <ProbeMarker x={30} y={145} componentId="vvvf-drive" />
      </g>

      {['U', 'V', 'W'].map((p, i) => (
        <text key={p} x={90 + i * 30} y={340} textAnchor="middle" fill="hsl(var(--primary))" fontSize="7" fontFamily="JetBrains Mono">{p}</text>
      ))}

      {/* PMSM Motor */}
      <g onClick={() => onClick('motor')} {...hp('motor')} className="cursor-pointer"
        filter={isAffected('motor') ? 'url(#fault-glow)' : undefined}>
        <circle cx={120} cy={375} r={28} fill="hsl(var(--card))"
          stroke={blockStroke('motor', 'hsl(var(--primary))')} strokeWidth={2} />
        {isAffected('motor') && (
          <motion.circle cx={120} cy={375} r={30} fill="#e53e3e" opacity={0.12}
            animate={{ opacity: [0.06, 0.2, 0.06] }} transition={{ duration: 1.2, repeat: Infinity }} />
        )}
        <text x={120} y={370} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="10" fontFamily="JetBrains Mono" fontWeight="bold">PMSM</text>
        <text x={120} y={383} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">
          {isAffected('motor') ? '⚠ ARIZA' : `${Number(getVal('ai-motor-current') || 0).toFixed(1)}A`}
        </text>
        {animationState.isMoving && !isAffected('motor') && (
          <motion.circle cx={120} cy={375} r={32} fill="none" stroke="hsl(var(--primary))" strokeWidth="1"
            animate={{ r: [32, 37, 32], opacity: [0.5, 0, 0.5] }} transition={{ duration: 1, repeat: Infinity }} />
        )}
        <ProbeMarker x={148} y={360} componentId="motor" />
      </g>

      {/* Encoder */}
      <g onClick={() => onClick('encoder')} {...hp('encoder')} className="cursor-pointer">
        <rect x={195} y={360} width={80} height={30} rx={3} fill="hsl(var(--card))" stroke="#48bb78" strokeWidth={1} />
        <text x={235} y={375} textAnchor="middle" fill="#48bb78" fontSize="7" fontFamily="JetBrains Mono">ENKODER</text>
        <text x={235} y={385} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="6" fontFamily="JetBrains Mono">
          {Number(getVal('ai-speed') || 0).toFixed(2)} m/s
        </text>
        <text x={285} y={335} fill="#48bb78" fontSize="6" fontFamily="JetBrains Mono" transform="rotate(-90,285,335)">GERİ BESLEME</text>
        <ProbeMarker x={195} y={360} componentId="encoder" />
      </g>

      {/* Brake */}
      <g onClick={() => onClick('brake')} {...hp('brake')} className="cursor-pointer">
        <rect x={50} y={415} width={140} height={30} rx={3} fill="hsl(var(--card))"
          stroke={isAffected('brake') ? '#e53e3e' : animationState.brakeOpen ? '#48bb78' : '#e53e3e'} strokeWidth={1.5} />
        {isAffected('brake') && <FaultPulse x={50} y={415} w={140} h={30} />}
        <text x={120} y={430} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono">ÇİFT DİSKLİ FREN</text>
        <text x={120} y={440} textAnchor="middle" fill={animationState.brakeOpen ? '#48bb78' : '#e53e3e'} fontSize="7" fontFamily="JetBrains Mono">
          {isAffected('brake') ? '⚠ ARIZA' : animationState.brakeOpen ? 'AÇIK' : 'KAPALI'}
        </text>
        <ProbeMarker x={50} y={415} componentId="brake" />
      </g>

      {/* Brake wire clickable */}
      {onWireClick && (
        <rect x={110} y={400} width={20} height={18} fill="transparent" className="cursor-pointer hover:fill-primary/5" onClick={() => onWireClick('w-brake')} />
      )}

      {/* Safety Chain */}
      <text x={550} y={65} textAnchor="middle" fill="hsl(var(--destructive))" fontSize="10" fontFamily="JetBrains Mono" fontWeight="bold">EMNİYET ZİNCİRİ</text>
      <AnimatedWire
        points={safetyChain.map((_, i) => [550, 80 + i * 38 + 14] as [number, number])}
        color={chainOk ? '#48bb78' : '#e53e3e'} isActive={chainOk} direction={1} dotCount={4} duration={3}
      />
      {/* Safety chain wire clickable */}
      {onWireClick && (
        <rect x={543} y={80} width={14} height={safetyChain.length * 38} fill="transparent" className="cursor-pointer hover:fill-primary/5" onClick={() => onWireClick('w-safety-chain')} />
      )}
      {safetyChain.map((link, i) => {
        const y = 80 + i * 38;
        const isFaulted = isAffected(link.componentId);
        return (
          <g key={link.id} onClick={() => onClick(link.componentId)} {...hp(link.componentId)} className="cursor-pointer"
            filter={isFaulted ? 'url(#fault-glow)' : undefined}>
            <rect x={480} y={y} width={140} height={28} rx={2}
              fill={isFaulted ? 'rgba(229,62,62,0.15)' : link.isActive ? 'rgba(72,187,120,0.08)' : 'rgba(229,62,62,0.08)'}
              stroke={isFaulted ? '#e53e3e' : link.isActive ? '#48bb78' : '#e53e3e'} strokeWidth={isFaulted ? 2 : 1} />
            {isFaulted && <FaultPulse x={480} y={y} w={140} h={28} />}
            <circle cx={495} cy={y + 14} r={3.5} fill="none" stroke={link.isActive ? '#48bb78' : '#e53e3e'} strokeWidth="1.5" />
            <text x={508} y={y + 12} fill={isFaulted ? '#e53e3e' : 'hsl(var(--foreground))'} fontSize="7" fontFamily="JetBrains Mono">{link.name}</text>
            <text x={508} y={y + 22} fill={link.isActive ? '#48bb78' : '#e53e3e'} fontSize="6" fontFamily="JetBrains Mono">
              {isFaulted ? '⚠ ARIZA' : link.isActive ? '● KAPALI' : '○ AÇIK'}
            </text>
          </g>
        );
      })}

      {/* ARD */}
      <g onClick={() => onClick('rescue-device')} {...hp('rescue-device')} className="cursor-pointer">
        <rect x={480} y={480} width={140} height={35} rx={3} fill="hsl(var(--card))" stroke="#d69e2e" strokeWidth={1} />
        <text x={550} y={495} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono">ARD (Kurtarıcı)</text>
        <text x={550} y={507} textAnchor="middle" fill="#d69e2e" fontSize="7" fontFamily="JetBrains Mono">OTOMATİK KURTARMA</text>
      </g>

      {/* Status Box */}
      <rect x={320} y={460} width={140} height={120} rx={4} fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth={1} />
      <text x={390} y={478} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="9" fontFamily="JetBrains Mono" fontWeight="bold">DURUM</text>
      <text x={335} y={495} fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">
        Emniyet: <tspan fill={chainOk ? '#48bb78' : '#e53e3e'}>{chainOk ? 'OK' : 'HATA'}</tspan>
      </text>
      <text x={335} y={510} fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">
        Motor: <tspan fill="hsl(var(--foreground))">{Number(getVal('ai-motor-current') || 0).toFixed(1)}A</tspan>
      </text>
      <text x={335} y={525} fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">
        Hız: <tspan fill="hsl(var(--foreground))">{Number(getVal('ai-speed') || 0).toFixed(2)} m/s</tspan>
      </text>
      <text x={335} y={540} fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">
        Kat: <tspan fill="hsl(var(--foreground))">{elevatorStatus.floor}</tspan> | Kapı: <tspan fill="hsl(var(--foreground))">{elevatorStatus.doorState}</tspan>
      </text>
      <text x={335} y={555} fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">
        Sıcaklık: <tspan fill="hsl(var(--foreground))">{Number(getVal('ai-motor-temp') || 0).toFixed(0)}°C</tspan>
      </text>

      {multimeter.isActive && (
        <text x={400} y={590} textAnchor="middle" fill="hsl(var(--primary))" fontSize="8" fontFamily="JetBrains Mono" fontWeight="bold">
          ⚡ MULTİMETRE AKTİF — Ölçüm yapmak için bileşenlere tıklayın
        </text>
      )}
    </svg>
  );
};

export default MRLSchematic;
