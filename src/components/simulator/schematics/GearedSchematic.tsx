import { useElevatorStore } from '@/store/elevatorStore';
import { faultScenarios } from '@/data/elevatorComponents';
import { motion } from 'framer-motion';

const GearedSchematic = () => {
  const { safetyChain, elevatorStatus, selectedComponentId, selectComponent, ioSignals, animationState, activeFaultId } = useElevatorStore();
  const chainOk = elevatorStatus.safetyChainOk;
  const activeFault = faultScenarios.find(f => f.id === activeFaultId);
  const affected = activeFault?.affectedComponents || [];
  const isAffected = (id: string) => affected.includes(id);
  const getVal = (id: string) => ioSignals.find(s => s.id === id)?.value;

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

      {/* === 3-Phase Supply === */}
      <text x="55" y="65" fill="hsl(var(--muted-foreground))" fontSize="9" fontFamily="JetBrains Mono">3~ 400V</text>
      {['R', 'S', 'T'].map((p, i) => (
        <g key={p}>
          <line x1={75 + i * 20} y1={72} x2={75 + i * 20} y2={95} stroke="#e53e3e" strokeWidth="2" />
          <text x={75 + i * 20} y={69} textAnchor="middle" fill="#e53e3e" fontSize="8" fontFamily="JetBrains Mono">{p}</text>
        </g>
      ))}

      {/* Main Breaker Q1 */}
      <g onClick={() => selectComponent('main-switch')} className="cursor-pointer">
        <rect x={50} y={95} width={85} height={28} rx={3} fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth={1.5} />
        <text x={92} y={112} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono">ANA ŞALTER Q1</text>
      </g>
      <line x1={92} y1={123} x2={92} y2={140} stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" />

      {/* Thermal Overload */}
      <g onClick={() => selectComponent('main-switch')} className="cursor-pointer">
        <rect x={50} y={140} width={85} height={25} rx={2} fill="hsl(var(--card))" stroke="#d69e2e" strokeWidth={1} />
        <text x={92} y={156} textAnchor="middle" fill="#d69e2e" fontSize="7" fontFamily="JetBrains Mono">TERMİK LRD (F1)</text>
      </g>
      <line x1={92} y1={165} x2={92} y2={180} stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" />

      {/* Phase protection */}
      <rect x={155} y={95} width={90} height={28} rx={3} fill="hsl(var(--card))" stroke="#9f7aea" strokeWidth={1} />
      <text x={200} y={112} textAnchor="middle" fill="#9f7aea" fontSize="7" fontFamily="JetBrains Mono">FAZ KORUMA (K0)</text>

      {/* === STAR-DELTA CONTACTOR BLOCK === */}
      <rect x={25} y={180} width={260} height={220} rx={4} fill="hsl(var(--card))" stroke="hsl(var(--primary))" strokeWidth={2} />
      <text x={155} y={198} textAnchor="middle" fill="hsl(var(--primary))" fontSize="11" fontFamily="JetBrains Mono" fontWeight="bold">
        Y / Δ KONTAKTÖR GRUBU
      </text>

      {/* Main contactor KM1 */}
      <g onClick={() => selectComponent('main-contactor')} className="cursor-pointer"
        filter={isAffected('main-contactor') ? 'url(#fault-glow-g)' : undefined}>
        <rect x={40} y={210} width={100} height={35} rx={3} fill="hsl(var(--muted))"
          stroke={blockStroke('main-contactor', getVal('do-main-contactor') ? '#48bb78' : 'hsl(var(--border))')} strokeWidth={1.5} />
        {isAffected('main-contactor') && <FaultPulse x={40} y={210} w={100} h={35} />}
        <text x={90} y={225} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono">ANA KM1</text>
        <text x={90} y={238} textAnchor="middle" fill={getVal('do-main-contactor') ? '#48bb78' : 'hsl(var(--muted-foreground))'} fontSize="7" fontFamily="JetBrains Mono">
          {getVal('do-main-contactor') ? '● ÇEKİLİ' : '○ DÜŞÜK'}
        </text>
      </g>

      {/* Star contactor KM2 */}
      <rect x={40} y={255} width={100} height={35} rx={3} fill="hsl(var(--muted))" stroke="#d69e2e" strokeWidth={1.5} />
      <text x={90} y={270} textAnchor="middle" fill="#d69e2e" fontSize="8" fontFamily="JetBrains Mono">YILDIZ KM2</text>
      <text x={90} y={283} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">
        {animationState.isMoving ? '● KALKIŞ' : '○ DÜŞÜK'}
      </text>

      {/* Delta contactor KM3 */}
      <rect x={160} y={255} width={110} height={35} rx={3} fill="hsl(var(--muted))" stroke="#48bb78" strokeWidth={1.5} />
      <text x={215} y={270} textAnchor="middle" fill="#48bb78" fontSize="8" fontFamily="JetBrains Mono">ÜÇGEN KM3</text>
      <text x={215} y={283} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">
        {animationState.isMoving ? '● TAM HIZ' : '○ DÜŞÜK'}
      </text>

      {/* Direction contactors */}
      <rect x={40} y={300} width={100} height={30} rx={3} fill="hsl(var(--muted))" stroke="hsl(var(--border))" strokeWidth={1} />
      <text x={90} y={318} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="7" fontFamily="JetBrains Mono">YUKARI KM4</text>

      <rect x={160} y={300} width={110} height={30} rx={3} fill="hsl(var(--muted))" stroke="hsl(var(--border))" strokeWidth={1} />
      <text x={215} y={318} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="7" fontFamily="JetBrains Mono">AŞAĞI KM5</text>

      {/* Timer relay */}
      <rect x={40} y={340} width={230} height={25} rx={2} fill="hsl(var(--muted))" stroke="#9f7aea" strokeWidth={1} />
      <text x={155} y={356} textAnchor="middle" fill="#9f7aea" fontSize="7" fontFamily="JetBrains Mono">
        ZAMAN RÖLESİ T1 — Y→Δ geçiş: 3-5 sn
      </text>

      {/* Interlock note */}
      <text x={155} y={385} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">
        ⚠ KM2-KM3 mekanik kilit (interlock) — aynı anda çekilemez
      </text>

      {/* === Motor with Gear Reducer === */}
      {['U', 'V', 'W'].map((p, i) => (
        <g key={p}>
          <line x1={90 + i * 30} y1={400} x2={90 + i * 30} y2={425} stroke="hsl(var(--primary))" strokeWidth="1.5" />
          <text x={90 + i * 30} y={420} textAnchor="middle" fill="hsl(var(--primary))" fontSize="7" fontFamily="JetBrains Mono">{p}</text>
        </g>
      ))}

      {/* Gear reducer */}
      <g onClick={() => selectComponent('motor')} className="cursor-pointer">
        <rect x={50} y={425} width={80} height={40} rx={3} fill="hsl(var(--card))" stroke="#d69e2e" strokeWidth={1.5} />
        <text x={90} y={442} textAnchor="middle" fill="#d69e2e" fontSize="8" fontFamily="JetBrains Mono">REDÜKTÖR</text>
        <text x={90} y={455} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="6" fontFamily="JetBrains Mono">Solucan Dişli</text>
      </g>

      {/* Async motor */}
      <g onClick={() => selectComponent('motor')} className="cursor-pointer"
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

      {/* Connection line reducer → motor */}
      <line x1={130} y1={445} x2={172} y2={450} stroke="#d69e2e" strokeWidth="2" />

      {/* Brake */}
      <g onClick={() => selectComponent('brake')} className="cursor-pointer">
        <rect x={155} y={490} width={90} height={28} rx={3} fill="hsl(var(--card))"
          stroke={animationState.brakeOpen ? '#48bb78' : '#e53e3e'} strokeWidth={1.5} />
        <text x={200} y={507} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono">FREN</text>
        <text x={200} y={515} textAnchor="middle" fill={animationState.brakeOpen ? '#48bb78' : '#e53e3e'} fontSize="6" fontFamily="JetBrains Mono">
          {animationState.brakeOpen ? 'AÇIK' : 'KAPALI'}
        </text>
      </g>

      {/* === Safety Chain (Right) === */}
      <text x={580} y={65} textAnchor="middle" fill="hsl(var(--destructive))" fontSize="10" fontFamily="JetBrains Mono" fontWeight="bold">EMNİYET ZİNCİRİ</text>
      {safetyChain.map((link, i) => {
        const y = 80 + i * 38;
        const isFaulted = isAffected(link.componentId);
        return (
          <g key={link.id} onClick={() => selectComponent(link.componentId)} className="cursor-pointer"
            filter={isFaulted ? 'url(#fault-glow-g)' : undefined}>
            <rect x={510} y={y} width={140} height={28} rx={2}
              fill={isFaulted ? 'rgba(229,62,62,0.15)' : link.isActive ? 'rgba(72,187,120,0.08)' : 'rgba(229,62,62,0.08)'}
              stroke={isFaulted ? '#e53e3e' : link.isActive ? '#48bb78' : '#e53e3e'} strokeWidth={isFaulted ? 2 : 1} />
            {isFaulted && <FaultPulse x={510} y={y} w={140} h={28} />}
            <text x={538} y={y + 12} fill={isFaulted ? '#e53e3e' : 'hsl(var(--foreground))'} fontSize="7" fontFamily="JetBrains Mono">{link.name}</text>
            <text x={538} y={y + 22} fill={link.isActive ? '#48bb78' : '#e53e3e'} fontSize="6" fontFamily="JetBrains Mono">
              {isFaulted ? '⚠ ARIZA' : link.isActive ? '● KAPALI' : '○ AÇIK'}
            </text>
            {i < safetyChain.length - 1 && (
              <line x1={580} y1={y + 28} x2={580} y2={y + 38} stroke={link.isActive ? '#48bb78' : '#e53e3e'} strokeWidth="1" strokeDasharray={link.isActive ? 'none' : '3,3'} />
            )}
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
    </svg>
  );
};

export default GearedSchematic;
