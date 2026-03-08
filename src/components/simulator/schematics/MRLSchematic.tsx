import { useElevatorStore } from '@/store/elevatorStore';
import { faultScenarios } from '@/data/elevatorComponents';
import { motion } from 'framer-motion';

const MRLSchematic = () => {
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

      {/* Title */}
      <text x="400" y="25" textAnchor="middle" fill="hsl(var(--foreground))" fontSize="13" fontFamily="JetBrains Mono" fontWeight="bold">
        MRL DİŞLİSİZ — VVVF SÜRÜCÜ DEVRESİ
      </text>
      <text x="400" y="40" textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="9" fontFamily="JetBrains Mono">
        PMSM Motor + Frekans Dönüştürücü Kontrol Şeması
      </text>

      {/* === 3-Phase Supply === */}
      <text x="60" y="65" fill="hsl(var(--muted-foreground))" fontSize="9" fontFamily="JetBrains Mono">3~ 400V</text>
      {['L1', 'L2', 'L3'].map((p, i) => (
        <g key={p}>
          <line x1={80 + i * 20} y1={72} x2={80 + i * 20} y2={95} stroke="#e53e3e" strokeWidth="2" />
          <text x={80 + i * 20} y={69} textAnchor="middle" fill="#e53e3e" fontSize="8" fontFamily="JetBrains Mono">{p}</text>
        </g>
      ))}

      {/* Main Breaker */}
      <g onClick={() => selectComponent('main-switch')} className="cursor-pointer">
        <rect x={55} y={95} width={85} height={30} rx={3} fill="hsl(var(--card))"
          stroke={blockStroke('main-switch', 'hsl(var(--border))')} strokeWidth={1.5} />
        <text x={97} y={113} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono">ANA ŞALTER Q1</text>
      </g>

      {/* Line down from breaker */}
      <line x1={97} y1={125} x2={97} y2={145} stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" />

      {/* === VVVF Drive Block (Main Feature) === */}
      <g onClick={() => selectComponent('vvvf-drive')} className="cursor-pointer"
        filter={isAffected('vvvf-drive') ? 'url(#fault-glow)' : undefined}>
        <rect x={30} y={145} width={220} height={170} rx={4} fill="hsl(var(--card))"
          stroke={blockStroke('vvvf-drive', 'hsl(var(--primary))')} strokeWidth={2} />
        {isAffected('vvvf-drive') && <FaultPulse x={30} y={145} w={220} h={170} />}
        
        <text x={140} y={165} textAnchor="middle" fill="hsl(var(--primary))" fontSize="11" fontFamily="JetBrains Mono" fontWeight="bold">VVVF SÜRÜCÜ</text>
        <text x={140} y={178} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="8" fontFamily="JetBrains Mono">Yaskawa L1000A / ABB ACS355</text>

        {/* Rectifier */}
        <rect x={45} y={190} width={60} height={30} rx={2} fill="hsl(var(--muted))" stroke="hsl(var(--border))" strokeWidth={1} />
        <text x={75} y={208} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="7" fontFamily="JetBrains Mono">DOĞRULTUCU</text>
        
        {/* DC Bus */}
        <line x1={105} y1={205} x2={125} y2={205} stroke="#d69e2e" strokeWidth="2" />
        <rect x={125} y={190} width={50} height={30} rx={2} fill="hsl(var(--muted))" stroke="#d69e2e" strokeWidth={1} />
        <text x={150} y={203} textAnchor="middle" fill="#d69e2e" fontSize="7" fontFamily="JetBrains Mono">DC BUS</text>
        <text x={150} y={214} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="6" fontFamily="JetBrains Mono">540V DC</text>
        
        {/* Inverter */}
        <line x1={175} y1={205} x2={195} y2={205} stroke="#d69e2e" strokeWidth="2" />
        <rect x={125} y={230} width={110} height={30} rx={2} fill="hsl(var(--muted))" stroke="hsl(var(--border))" strokeWidth={1} />
        <text x={180} y={248} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="7" fontFamily="JetBrains Mono">İNVERTER (IGBT)</text>

        {/* Drive output info */}
        <text x={140} y={280} textAnchor="middle" fill={isAffected('vvvf-drive') ? '#e53e3e' : 'hsl(var(--accent))'} fontSize="8" fontFamily="JetBrains Mono">
          {isAffected('vvvf-drive') ? '⚠ SÜRÜCÜ HATASI' : `f = ${Number(getVal('ao-drive-freq') || 0).toFixed(0)} Hz | U = ${Number(getVal('ao-drive-voltage') || 0).toFixed(0)} V`}
        </text>
        <text x={140} y={295} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">
          U/V/W çıkış → PMSM Motor
        </text>
      </g>

      {/* Line from VVVF to Motor */}
      {['U', 'V', 'W'].map((p, i) => (
        <g key={p}>
          <line x1={90 + i * 30} y1={315} x2={90 + i * 30} y2={345} stroke="hsl(var(--primary))" strokeWidth="1.5" />
          <text x={90 + i * 30} y={340} textAnchor="middle" fill="hsl(var(--primary))" fontSize="7" fontFamily="JetBrains Mono">{p}</text>
        </g>
      ))}

      {/* PMSM Motor */}
      <g onClick={() => selectComponent('motor')} className="cursor-pointer"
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
      </g>

      {/* Encoder feedback line */}
      <g onClick={() => selectComponent('encoder')} className="cursor-pointer">
        <line x1={148} y1={375} x2={195} y2={375} stroke="#48bb78" strokeWidth="1" strokeDasharray="4,2" />
        <rect x={195} y={360} width={80} height={30} rx={3} fill="hsl(var(--card))" stroke="#48bb78" strokeWidth={1} />
        <text x={235} y={375} textAnchor="middle" fill="#48bb78" fontSize="7" fontFamily="JetBrains Mono">ENKODER</text>
        <text x={235} y={385} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="6" fontFamily="JetBrains Mono">
          {Number(getVal('ai-speed') || 0).toFixed(2)} m/s
        </text>
        {/* Feedback arrow back to VVVF */}
        <line x1={275} y1={370} x2={275} y2={300} stroke="#48bb78" strokeWidth="1" strokeDasharray="3,3" />
        <line x1={275} y1={300} x2={250} y2={300} stroke="#48bb78" strokeWidth="1" strokeDasharray="3,3" />
        <text x={285} y={335} fill="#48bb78" fontSize="6" fontFamily="JetBrains Mono" transform="rotate(-90,285,335)">GERİ BESLEME</text>
      </g>

      {/* Brake */}
      <g onClick={() => selectComponent('brake')} className="cursor-pointer">
        <rect x={50} y={415} width={140} height={30} rx={3} fill="hsl(var(--card))"
          stroke={isAffected('brake') ? '#e53e3e' : animationState.brakeOpen ? '#48bb78' : '#e53e3e'} strokeWidth={1.5} />
        {isAffected('brake') && <FaultPulse x={50} y={415} w={140} h={30} />}
        <text x={120} y={430} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono">ÇİFT DİSKLİ FREN</text>
        <text x={120} y={440} textAnchor="middle" fill={animationState.brakeOpen ? '#48bb78' : '#e53e3e'} fontSize="7" fontFamily="JetBrains Mono">
          {isAffected('brake') ? '⚠ ARIZA' : animationState.brakeOpen ? 'AÇIK' : 'KAPALI'}
        </text>
      </g>

      {/* === Safety Chain (Right) === */}
      <text x={550} y={65} textAnchor="middle" fill="hsl(var(--destructive))" fontSize="10" fontFamily="JetBrains Mono" fontWeight="bold">EMNİYET ZİNCİRİ</text>
      {safetyChain.map((link, i) => {
        const y = 80 + i * 38;
        const isFaulted = isAffected(link.componentId);
        return (
          <g key={link.id} onClick={() => selectComponent(link.componentId)} className="cursor-pointer"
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
            {i < safetyChain.length - 1 && (
              <line x1={550} y1={y + 28} x2={550} y2={y + 38} stroke={link.isActive ? '#48bb78' : '#e53e3e'} strokeWidth="1" strokeDasharray={link.isActive ? 'none' : '3,3'} />
            )}
          </g>
        );
      })}

      {/* === ARD (Rescue) === */}
      <g onClick={() => selectComponent('rescue-device')} className="cursor-pointer">
        <rect x={480} y={480} width={140} height={35} rx={3} fill="hsl(var(--card))" stroke="#d69e2e" strokeWidth={1} />
        <text x={550} y={495} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono">ARD (Kurtarıcı)</text>
        <text x={550} y={507} textAnchor="middle" fill="#d69e2e" fontSize="7" fontFamily="JetBrains Mono">OTOMATİK KURTARMA</text>
      </g>

      {/* === Status Box === */}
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
    </svg>
  );
};

export default MRLSchematic;
