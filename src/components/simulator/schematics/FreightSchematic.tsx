import { useElevatorStore } from '@/store/elevatorStore';
import { faultScenarios } from '@/data/elevatorComponents';
import { motion } from 'framer-motion';
import AnimatedWire from './AnimatedWire';
import { handleSchematicClick } from './SchematicMultimeter';

interface SchematicProps {
  onWireClick?: (wireId: string) => void;
}

const FreightSchematic = ({ onWireClick }: SchematicProps) => {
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
        <pattern id="grid-f" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="hsl(var(--border))" strokeWidth="0.3" />
        </pattern>
        <filter id="fault-glow-f">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feFlood floodColor="#e53e3e" floodOpacity="0.4" result="color" />
          <feComposite in="color" in2="blur" operator="in" result="shadow" />
          <feMerge><feMergeNode in="shadow" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <rect width="800" height="600" fill="url(#grid-f)" />

      <text x="400" y="25" textAnchor="middle" fill="hsl(var(--foreground))" fontSize="13" fontFamily="JetBrains Mono" fontWeight="bold">
        MONŞARJ (YÜK ASANSÖRÜ) — AĞIR HİZMET GÜÇ DEVRESİ
      </text>
      <text x="400" y="40" textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="9" fontFamily="JetBrains Mono">
        Dişlili Redüktör + VVVF Sürücü + Çift Fren + Yük Hücresi Şeması
      </text>

      {/* Animated Wires */}
      <AnimatedWire points={[[75,72],[75,95]]} color="#e53e3e" isActive={isFlowing} direction={1} dotCount={2} duration={1.5} />
      <AnimatedWire points={[[95,72],[95,95]]} color="#e53e3e" isActive={isFlowing} direction={1} dotCount={2} duration={1.5} />
      <AnimatedWire points={[[115,72],[115,95]]} color="#e53e3e" isActive={isFlowing} direction={1} dotCount={2} duration={1.5} />
      <AnimatedWire points={[[92,125],[92,145]]} color="hsl(var(--muted-foreground))" isActive={isFlowing} direction={1} dotCount={2} duration={1} />
      <AnimatedWire points={[[92,173],[92,190]]} color="hsl(var(--muted-foreground))" isActive={isFlowing} direction={1} dotCount={2} duration={1} />
      <AnimatedWire points={[[130,317],[130,345]]} color="hsl(var(--primary))" isActive={isFlowing} direction={1} dotCount={2} duration={1.2} />
      <AnimatedWire points={[[120,390],[150,395]]} color="#d69e2e" isActive={isFlowing} direction={1} dotCount={2} duration={1.5} />

      {/* Clickable Wire Hit Areas */}
      {onWireClick && (
        <>
          <rect x={65} y={65} width={60} height={32} fill="transparent" className="cursor-pointer hover:fill-primary/5" onClick={() => onWireClick('w-power-main')} />
          <rect x={80} y={128} width={25} height={19} fill="transparent" className="cursor-pointer hover:fill-primary/5" onClick={() => onWireClick('w-drive-input')} />
          <rect x={80} y={176} width={25} height={16} fill="transparent" className="cursor-pointer hover:fill-primary/5" onClick={() => onWireClick('w-drive-input')} />
          <rect x={118} y={320} width={25} height={28} fill="transparent" className="cursor-pointer hover:fill-primary/5" onClick={() => onWireClick('w-motor')} />
          <rect x={110} y={385} width={45} height={18} fill="transparent" className="cursor-pointer hover:fill-primary/5" onClick={() => onWireClick('w-brake')} />
          <rect x={633} y={85} width={14} height={safetyChain.length * 36} fill="transparent" className="cursor-pointer hover:fill-primary/5" onClick={() => onWireClick('w-safety-chain')} />
        </>
      )}

      {/* Power Supply */}
      <text x="55" y="65" fill="hsl(var(--muted-foreground))" fontSize="9" fontFamily="JetBrains Mono">3~ 400V</text>
      {['R', 'S', 'T'].map((p, i) => (
        <text key={p} x={75 + i * 20} y={69} textAnchor="middle" fill="#e53e3e" fontSize="8" fontFamily="JetBrains Mono">{p}</text>
      ))}

      <rect x={45} y={95} width={95} height={30} rx={3} fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth={2} />
      <text x={92} y={110} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono">ANA ŞALTER Q1</text>
      <text x={92} y={120} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="6" fontFamily="JetBrains Mono">100A</text>

      <rect x={45} y={145} width={95} height={28} rx={2} fill="hsl(var(--card))" stroke="#d69e2e" strokeWidth={1.5} />
      <text x={92} y={162} textAnchor="middle" fill="#d69e2e" fontSize="7" fontFamily="JetBrains Mono">AĞIR TERMİK LR9</text>

      <rect x={160} y={95} width={90} height={28} rx={3} fill="hsl(var(--card))" stroke="#9f7aea" strokeWidth={1} />
      <text x={205} y={112} textAnchor="middle" fill="#9f7aea" fontSize="7" fontFamily="JetBrains Mono">FAZ KORUMA</text>

      <g onClick={() => onClick('vvvf-drive')} {...hp('vvvf-drive')} className="cursor-pointer">
        <rect x={30} y={190} width={200} height={80} rx={4} fill="hsl(var(--card))"
          stroke={blockStroke('vvvf-drive', 'hsl(var(--primary))')} strokeWidth={2} />
        <text x={130} y={210} textAnchor="middle" fill="hsl(var(--primary))" fontSize="10" fontFamily="JetBrains Mono" fontWeight="bold">VVVF SÜRÜCÜ</text>
        <text x={130} y={225} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">Yaskawa A1000 (Ağır Hizmet)</text>
        <text x={130} y={240} textAnchor="middle" fill="hsl(var(--accent))" fontSize="8" fontFamily="JetBrains Mono">
          f = {Number(getVal('ao-drive-freq') || 0).toFixed(0)} Hz | U = {Number(getVal('ao-drive-voltage') || 0).toFixed(0)} V
        </text>
        <text x={130} y={260} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="6" fontFamily="JetBrains Mono">Yüksek akım kapasitesi — 10.000 kg yük</text>
      </g>

      <g onClick={() => onClick('main-contactor')} {...hp('main-contactor')} className="cursor-pointer">
        <rect x={50} y={285} width={160} height={32} rx={3} fill="hsl(var(--card))"
          stroke={blockStroke('main-contactor', getVal('do-main-contactor') ? '#48bb78' : 'hsl(var(--border))')} strokeWidth={2} />
        <text x={130} y={300} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono">ANA KONTAKTÖR LC1-D50</text>
        <text x={130} y={312} textAnchor="middle" fill={getVal('do-main-contactor') ? '#48bb78' : 'hsl(var(--muted-foreground))'} fontSize="7" fontFamily="JetBrains Mono">
          {getVal('do-main-contactor') ? '● ÇEKİLİ' : '○ DÜŞÜK'}
        </text>
      </g>

      <rect x={30} y={345} width={200} height={90} rx={4} fill="hsl(var(--card))" stroke="hsl(25 85% 55%)" strokeWidth={2} />
      <text x={130} y={362} textAnchor="middle" fill="hsl(25 85% 55%)" fontSize="9" fontFamily="JetBrains Mono" fontWeight="bold">MOTOR + REDÜKTÖR</text>

      <rect x={40} y={370} width={80} height={35} rx={3} fill="hsl(var(--muted))" stroke="#d69e2e" strokeWidth={1.5} />
      <text x={80} y={387} textAnchor="middle" fill="#d69e2e" fontSize="7" fontFamily="JetBrains Mono">REDÜKTÖR</text>
      <text x={80} y={398} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="6" fontFamily="JetBrains Mono">Ağır Hizmet</text>

      <g onClick={() => onClick('motor')} {...hp('motor')} className="cursor-pointer"
        filter={isAffected('motor') ? 'url(#fault-glow-f)' : undefined}>
        <circle cx={175} cy={395} r={25} fill="hsl(var(--card))"
          stroke={blockStroke('motor', 'hsl(var(--primary))')} strokeWidth={2} />
        <text x={175} y={392} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="9" fontFamily="JetBrains Mono" fontWeight="bold">M</text>
        <text x={175} y={403} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="6" fontFamily="JetBrains Mono">
          {Number(getVal('ai-motor-current') || 0).toFixed(1)}A
        </text>
        {animationState.isMoving && (
          <motion.circle cx={175} cy={395} r={28} fill="none" stroke="hsl(var(--primary))" strokeWidth="1"
            animate={{ r: [28, 33, 28], opacity: [0.5, 0, 0.5] }} transition={{ duration: 1, repeat: Infinity }} />
        )}
      </g>

      <text x={130} y={455} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono" fontWeight="bold">ÇİFT FREN SİSTEMİ</text>
      <g onClick={() => onClick('brake')} {...hp('brake')} className="cursor-pointer">
        <rect x={30} y={462} width={90} height={30} rx={3} fill="hsl(var(--card))"
          stroke={animationState.brakeOpen ? '#48bb78' : '#e53e3e'} strokeWidth={1.5} />
        <text x={75} y={477} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="7" fontFamily="JetBrains Mono">FREN 1</text>
        <text x={75} y={488} textAnchor="middle" fill={animationState.brakeOpen ? '#48bb78' : '#e53e3e'} fontSize="6" fontFamily="JetBrains Mono">
          {animationState.brakeOpen ? 'AÇIK' : 'KAPALI'}
        </text>
      </g>
      <g onClick={() => onClick('brake')} {...hp('brake')} className="cursor-pointer">
        <rect x={140} y={462} width={90} height={30} rx={3} fill="hsl(var(--card))"
          stroke={animationState.brakeOpen ? '#48bb78' : '#e53e3e'} strokeWidth={1.5} />
        <text x={185} y={477} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="7" fontFamily="JetBrains Mono">FREN 2</text>
        <text x={185} y={488} textAnchor="middle" fill={animationState.brakeOpen ? '#48bb78' : '#e53e3e'} fontSize="6" fontFamily="JetBrains Mono">
          {animationState.brakeOpen ? 'AÇIK' : 'KAPALI'}
        </text>
      </g>

      {/* Load & Safety */}
      <text x={450} y={70} textAnchor="middle" fill="hsl(25 85% 55%)" fontSize="10" fontFamily="JetBrains Mono" fontWeight="bold">YÜK & GÜVENLİK</text>

      <rect x={380} y={85} width={140} height={45} rx={3} fill="hsl(var(--card))" stroke="hsl(25 85% 55%)" strokeWidth={1.5} />
      <text x={450} y={102} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono">YÜK HÜCRESİ</text>
      <text x={450} y={117} textAnchor="middle" fill="hsl(25 85% 55%)" fontSize="9" fontFamily="JetBrains Mono" fontWeight="bold">
        {Number(getVal('ai-load') || 0).toFixed(0)} kg / 10.000 kg
      </text>
      <text x={450} y={127} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="6" fontFamily="JetBrains Mono">Platformlu hassas ölçüm</text>

      <rect x={380} y={140} width={140} height={35} rx={3} fill="hsl(var(--card))" stroke="#d69e2e" strokeWidth={1} />
      <text x={450} y={155} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono">IŞIK PERDESİ</text>
      <text x={450} y={167} textAnchor="middle" fill="#48bb78" fontSize="7" fontFamily="JetBrains Mono">● SERBEST</text>

      <rect x={380} y={185} width={140} height={35} rx={3} fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth={1} />
      <text x={450} y={200} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono">KAPI MOTORU</text>
      <text x={450} y={212} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">Dikey Kayar (Guillotine)</text>

      <rect x={380} y={230} width={140} height={32} rx={3} fill="hsl(var(--card))" stroke="#9f7aea" strokeWidth={1} />
      <text x={450} y={247} textAnchor="middle" fill="#9f7aea" fontSize="7" fontFamily="JetBrains Mono">MANUEL HAREKET ŞALTERİ</text>
      <text x={450} y={257} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="6" fontFamily="JetBrains Mono">Bakım modu</text>

      {/* Safety Chain */}
      <text x={640} y={70} textAnchor="middle" fill="hsl(var(--destructive))" fontSize="10" fontFamily="JetBrains Mono" fontWeight="bold">EMNİYET ZİNCİRİ</text>
      <AnimatedWire
        points={safetyChain.map((_, i) => [640, 85 + i * 36 + 13] as [number, number])}
        color={chainOk ? '#48bb78' : '#e53e3e'} isActive={chainOk} direction={1} dotCount={4} duration={3}
      />
      {safetyChain.map((link, i) => {
        const y = 85 + i * 36;
        const isFaulted = isAffected(link.componentId);
        return (
          <g key={link.id} onClick={() => onClick(link.componentId)} {...hp(link.componentId)} className="cursor-pointer">
            <rect x={570} y={y} width={140} height={27} rx={2}
              fill={isFaulted ? 'rgba(229,62,62,0.15)' : link.isActive ? 'rgba(72,187,120,0.08)' : 'rgba(229,62,62,0.08)'}
              stroke={isFaulted ? '#e53e3e' : link.isActive ? '#48bb78' : '#e53e3e'} strokeWidth={1} />
            <text x={598} y={y + 11} fill="hsl(var(--foreground))" fontSize="6" fontFamily="JetBrains Mono">{link.name}</text>
            <text x={598} y={y + 21} fill={link.isActive ? '#48bb78' : '#e53e3e'} fontSize="6" fontFamily="JetBrains Mono">
              {isFaulted ? '⚠ ARIZA' : link.isActive ? '● OK' : '○ AÇIK'}
            </text>
          </g>
        );
      })}

      {/* Status */}
      <rect x={370} y={480} width={230} height={105} rx={4} fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth={1} />
      <text x={485} y={498} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="9" fontFamily="JetBrains Mono" fontWeight="bold">SİSTEM DURUMU</text>
      <text x={385} y={515} fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">
        Emniyet: <tspan fill={chainOk ? '#48bb78' : '#e53e3e'}>{chainOk ? 'OK' : 'HATA'}</tspan>
      </text>
      <text x={385} y={530} fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">
        Motor: <tspan fill="hsl(var(--foreground))">{Number(getVal('ai-motor-current') || 0).toFixed(1)}A</tspan> | Sıcaklık: <tspan fill="hsl(var(--foreground))">{Number(getVal('ai-motor-temp') || 0).toFixed(0)}°C</tspan>
      </text>
      <text x={385} y={545} fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">
        Yük: <tspan fill="hsl(25 85% 55%)">{Number(getVal('ai-load') || 0).toFixed(0)} kg</tspan> | Hız: <tspan fill="hsl(var(--foreground))">{Number(getVal('ai-speed') || 0).toFixed(2)} m/s</tspan>
      </text>
      <text x={385} y={560} fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">
        Kat: <tspan fill="hsl(var(--foreground))">{elevatorStatus.floor}</tspan> | Kapı: <tspan fill="hsl(var(--foreground))">{elevatorStatus.doorState}</tspan>
      </text>
      <text x={385} y={575} fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">
        Çift Fren: <tspan fill={animationState.brakeOpen ? '#48bb78' : '#e53e3e'}>{animationState.brakeOpen ? 'AÇIK' : 'KAPALI'}</tspan>
      </text>

      {multimeter.isActive && (
        <text x={400} y={590} textAnchor="middle" fill="hsl(var(--primary))" fontSize="8" fontFamily="JetBrains Mono" fontWeight="bold">
          ⚡ MULTİMETRE AKTİF — Ölçüm yapmak için bileşenlere tıklayın
        </text>
      )}
    </svg>
  );
};

export default FreightSchematic;
