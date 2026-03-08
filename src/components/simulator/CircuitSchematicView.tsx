import { useElevatorStore } from '@/store/elevatorStore';
import { motion } from 'framer-motion';

const CircuitSchematicView = () => {
  const { safetyChain, elevatorStatus, selectedComponentId, selectComponent, ioSignals, animationState } = useElevatorStore();
  const chainOk = elevatorStatus.safetyChainOk;

  const getSignalValue = (id: string) => {
    const sig = ioSignals.find(s => s.id === id);
    return sig?.value;
  };

  return (
    <div className="w-full h-full bg-background p-4 overflow-auto scrollbar-industrial">
      <svg viewBox="0 0 800 600" className="w-full h-full" style={{ minHeight: 500 }}>
        {/* Background grid */}
        <defs>
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="hsl(var(--border))" strokeWidth="0.3" />
          </pattern>
          <marker id="arrowhead" markerWidth="6" markerHeight="4" refX="6" refY="2" orient="auto">
            <polygon points="0 0, 6 2, 0 4" fill="hsl(var(--primary))" />
          </marker>
        </defs>
        <rect width="800" height="600" fill="url(#grid)" />

        {/* Title */}
        <text x="400" y="25" textAnchor="middle" fill="hsl(var(--foreground))" fontSize="14" fontFamily="JetBrains Mono">
          ASANSÖR ANA GÜÇ VE EMNİYET DEVRESİ ŞEMATİĞİ
        </text>

        {/* === POWER SUPPLY SECTION === */}
        <text x="60" y="55" fill="hsl(var(--muted-foreground))" fontSize="9" fontFamily="JetBrains Mono">3~ 400V BESLEME</text>
        
        {/* Three phase lines */}
        {['L1', 'L2', 'L3'].map((phase, i) => (
          <g key={phase}>
            <line x1={80 + i * 25} y1={65} x2={80 + i * 25} y2={95} stroke={chainOk ? '#e53e3e' : 'hsl(var(--circuit-inactive))'} strokeWidth="2" />
            <text x={80 + i * 25} y={62} textAnchor="middle" fill="#e53e3e" fontSize="8" fontFamily="JetBrains Mono">{phase}</text>
          </g>
        ))}

        {/* Main Switch */}
        <g 
          onClick={() => selectComponent('main-switch')} 
          className="cursor-pointer"
          opacity={selectedComponentId === 'main-switch' ? 1 : 0.85}
        >
          <rect x={55} y={95} width={95} height={35} rx={3} fill="hsl(var(--card))" stroke={selectedComponentId === 'main-switch' ? 'hsl(var(--primary))' : 'hsl(var(--border))'} strokeWidth={selectedComponentId === 'main-switch' ? 2 : 1} />
          <text x={102} y={108} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono">ANA ŞALTER</text>
          <text x={102} y={120} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">Q1</text>
          {/* Switch symbol */}
          <line x1={80} y1={95} x2={80} y2={100} stroke={chainOk ? '#48bb78' : '#e53e3e'} strokeWidth="2" />
          <line x1={80} y1={125} x2={80} y2={130} stroke={chainOk ? '#48bb78' : '#e53e3e'} strokeWidth="2" />
        </g>

        {/* Safety chain - vertical strip */}
        <g>
          <text x={350} y={55} textAnchor="middle" fill="hsl(var(--safety-red))" fontSize="10" fontFamily="JetBrains Mono" fontWeight="bold">EMNİYET ZİNCİRİ</text>
          
          {safetyChain.map((link, i) => {
            const y = 70 + i * 42;
            const isActive = link.isActive;
            return (
              <g key={link.id} onClick={() => selectComponent(link.componentId)} className="cursor-pointer">
                <rect x={280} y={y} width={140} height={32} rx={2}
                  fill={isActive ? 'hsla(var(--safety-green), 0.1)' : 'hsla(var(--safety-red), 0.15)'}
                  stroke={isActive ? 'hsl(var(--safety-green))' : 'hsl(var(--safety-red))'}
                  strokeWidth={1}
                />
                {/* NC contact symbol */}
                <circle cx={295} cy={y + 16} r={4} fill="none" stroke={isActive ? '#48bb78' : '#e53e3e'} strokeWidth="1.5" />
                <line x1={291} y1={y + 12} x2={299} y2={y + 20} stroke={isActive ? '#48bb78' : '#e53e3e'} strokeWidth={isActive ? 0 : 1.5} />
                
                <text x={310} y={y + 14} fill="hsl(var(--foreground))" fontSize="7" fontFamily="JetBrains Mono">{link.name}</text>
                <text x={310} y={y + 24} fill={isActive ? '#48bb78' : '#e53e3e'} fontSize="7" fontFamily="JetBrains Mono">
                  {isActive ? '● KAPALI' : '○ AÇIK'}
                </text>
                
                {/* Chain connection line */}
                {i < safetyChain.length - 1 && (
                  <line x1={350} y1={y + 32} x2={350} y2={y + 42} 
                    stroke={isActive ? '#48bb78' : '#e53e3e'} strokeWidth="1.5" 
                    strokeDasharray={isActive ? 'none' : '3,3'} />
                )}
              </g>
            );
          })}
        </g>

        {/* Motor Drive Section */}
        <g>
          <text x={620} y={55} textAnchor="middle" fill="hsl(var(--accent))" fontSize="10" fontFamily="JetBrains Mono" fontWeight="bold">MOTOR SÜRME</text>
          
          {/* Main Contactor */}
          <g onClick={() => selectComponent('main-contactor')} className="cursor-pointer">
            <rect x={560} y={70} width={120} height={45} rx={3}
              fill="hsl(var(--card))"
              stroke={getSignalValue('do-main-contactor') ? 'hsl(var(--primary))' : 'hsl(var(--border))'}
              strokeWidth={getSignalValue('do-main-contactor') ? 2 : 1}
            />
            <text x={620} y={86} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono">ANA KONTAKTÖR</text>
            <text x={620} y={98} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">KM1</text>
            {getSignalValue('do-main-contactor') && (
              <motion.rect x={562} y={72} width={116} height={41} rx={2} fill="hsl(var(--primary))" opacity={0.15}
                animate={{ opacity: [0.1, 0.25, 0.1] }} transition={{ duration: 1, repeat: Infinity }} />
            )}
          </g>

          {/* VVVF Drive */}
          <g onClick={() => selectComponent('vvvf-drive')} className="cursor-pointer">
            <rect x={560} y={130} width={120} height={55} rx={3}
              fill="hsl(var(--card))"
              stroke={selectedComponentId === 'vvvf-drive' ? 'hsl(var(--primary))' : 'hsl(var(--border))'}
              strokeWidth={selectedComponentId === 'vvvf-drive' ? 2 : 1}
            />
            <text x={620} y={148} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono">VVVF SÜRÜCÜ</text>
            <text x={620} y={160} textAnchor="middle" fill="hsl(var(--accent))" fontSize="7" fontFamily="JetBrains Mono">
              {Number(getSignalValue('ao-drive-freq') || 0).toFixed(0)} Hz
            </text>
            <text x={620} y={172} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">
              {Number(getSignalValue('ao-drive-voltage') || 0).toFixed(0)} V
            </text>
          </g>

          {/* Motor */}
          <g onClick={() => selectComponent('motor')} className="cursor-pointer">
            <circle cx={620} cy={220} r={25} fill="hsl(var(--card))"
              stroke={selectedComponentId === 'motor' ? 'hsl(var(--primary))' : 'hsl(var(--border))'}
              strokeWidth={selectedComponentId === 'motor' ? 2 : 1} />
            <text x={620} y={218} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="10" fontFamily="JetBrains Mono">M</text>
            <text x={620} y={228} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">3~</text>
            {animationState.isMoving && (
              <motion.circle cx={620} cy={220} r={27} fill="none" stroke="hsl(var(--primary))" strokeWidth="1"
                animate={{ r: [27, 32, 27], opacity: [0.5, 0, 0.5] }} transition={{ duration: 1, repeat: Infinity }} />
            )}
          </g>

          {/* Brake */}
          <g onClick={() => selectComponent('brake')} className="cursor-pointer">
            <rect x={670} y={205} width={80} height={30} rx={3}
              fill="hsl(var(--card))"
              stroke={animationState.brakeOpen ? '#48bb78' : '#e53e3e'}
              strokeWidth={1.5}
            />
            <text x={710} y={218} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono">FREN</text>
            <text x={710} y={228} textAnchor="middle" fill={animationState.brakeOpen ? '#48bb78' : '#e53e3e'} fontSize="7" fontFamily="JetBrains Mono">
              {animationState.brakeOpen ? 'AÇIK' : 'KAPALI'}
            </text>
          </g>

          {/* Connection lines */}
          <line x1={620} y1={115} x2={620} y2={130} stroke="hsl(var(--primary))" strokeWidth="1.5" />
          <line x1={620} y1={185} x2={620} y2={195} stroke="hsl(var(--accent))" strokeWidth="1.5" />
        </g>

        {/* Door Circuit Section */}
        <g>
          <text x={120} y={180} textAnchor="middle" fill="#48bb78" fontSize="10" fontFamily="JetBrains Mono" fontWeight="bold">KAPI DEVRESİ</text>
          
          <g onClick={() => selectComponent('door-operator')} className="cursor-pointer">
            <rect x={55} y={195} width={130} height={40} rx={3}
              fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth={1} />
            <text x={120} y={212} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono">KAPI OPERATÖRÜ</text>
            <text x={120} y={224} textAnchor="middle" fill="#48bb78" fontSize="7" fontFamily="JetBrains Mono">
              {elevatorStatus.doorState === 'open' ? 'AÇIK' : elevatorStatus.doorState === 'closed' ? 'KAPALI' : elevatorStatus.doorState === 'opening' ? 'AÇILIYOR' : 'KAPANIYOR'}
            </text>
          </g>

          <g onClick={() => selectComponent('photocell')} className="cursor-pointer">
            <rect x={55} y={245} width={130} height={35} rx={3}
              fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth={1} />
            <text x={120} y={260} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono">FOTOSEL</text>
            <text x={120} y={272} textAnchor="middle" fill={getSignalValue('di-photocell') ? '#e53e3e' : '#48bb78'} fontSize="7" fontFamily="JetBrains Mono">
              {getSignalValue('di-photocell') ? '● ENGELLİ' : '○ SERBEST'}
            </text>
          </g>

          <g onClick={() => selectComponent('door-lock')} className="cursor-pointer">
            <rect x={55} y={290} width={130} height={35} rx={3}
              fill="hsl(var(--card))"
              stroke={getSignalValue('di-door-lock') ? '#48bb78' : '#e53e3e'}
              strokeWidth={1.5} />
            <text x={120} y={305} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono">KAPI KİLİDİ</text>
            <text x={120} y={317} textAnchor="middle" fill={getSignalValue('di-door-lock') ? '#48bb78' : '#e53e3e'} fontSize="7" fontFamily="JetBrains Mono">
              {getSignalValue('di-door-lock') ? '● KİLİTLİ' : '○ AÇIK'}
            </text>
          </g>
        </g>

        {/* Control Board Section */}
        <g>
          <text x={120} y={370} textAnchor="middle" fill="#9f7aea" fontSize="10" fontFamily="JetBrains Mono" fontWeight="bold">KUMANDA</text>
          
          <g onClick={() => selectComponent('control-board')} className="cursor-pointer">
            <rect x={40} y={385} width={160} height={55} rx={3}
              fill="hsl(var(--card))"
              stroke={selectedComponentId === 'control-board' ? 'hsl(var(--primary))' : '#9f7aea'}
              strokeWidth={1.5} />
            <text x={120} y={402} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono">KUMANDA KARTI</text>
            <text x={120} y={415} textAnchor="middle" fill="#9f7aea" fontSize="7" fontFamily="JetBrains Mono">MAIN CPU</text>
            <text x={120} y={428} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">
              Kat: {elevatorStatus.floor} | {elevatorStatus.direction === 'idle' ? 'BEKLEMEDE' : elevatorStatus.direction === 'up' ? 'YUKARI' : 'AŞAĞI'}
            </text>
          </g>

          {/* Floor Sensors */}
          <g onClick={() => selectComponent('floor-sensors')} className="cursor-pointer">
            <rect x={40} y={455} width={160} height={35} rx={3}
              fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth={1} />
            <text x={120} y={472} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono">KAT SENSÖRLERİ</text>
            <text x={120} y={483} textAnchor="middle" fill={getSignalValue('di-floor-sensor') ? '#48bb78' : '#e53e3e'} fontSize="7" fontFamily="JetBrains Mono">
              {getSignalValue('di-floor-sensor') ? '● ALGILANIYOR' : '○ ALGILANMIYOR'}
            </text>
          </g>
        </g>

        {/* Encoder feedback */}
        <g onClick={() => selectComponent('encoder')} className="cursor-pointer">
          <rect x={560} y={260} width={120} height={35} rx={3}
            fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth={1} />
          <text x={620} y={275} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono">ENKODER</text>
          <text x={620} y={287} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="7" fontFamily="JetBrains Mono">
            {Number(getSignalValue('ai-speed') || 0).toFixed(1)} m/s
          </text>
        </g>

        {/* Rescue Device */}
        <g onClick={() => selectComponent('rescue-device')} className="cursor-pointer">
          <rect x={560} y={310} width={120} height={35} rx={3}
            fill="hsl(var(--card))" stroke="#d69e2e" strokeWidth={1} />
          <text x={620} y={325} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="8" fontFamily="JetBrains Mono">KURTARICI (ARD)</text>
          <text x={620} y={337} textAnchor="middle" fill="#d69e2e" fontSize="7" fontFamily="JetBrains Mono">HAZIR</text>
        </g>

        {/* Status Summary */}
        <rect x={500} y={480} width={280} height={100} rx={4} fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth={1} />
        <text x={640} y={498} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="9" fontFamily="JetBrains Mono" fontWeight="bold">SİSTEM DURUMU</text>
        <text x={515} y={515} fill="hsl(var(--muted-foreground))" fontSize="8" fontFamily="JetBrains Mono">
          Emniyet: <tspan fill={chainOk ? '#48bb78' : '#e53e3e'}>{chainOk ? 'OK' : 'HATA'}</tspan>
        </text>
        <text x={515} y={530} fill="hsl(var(--muted-foreground))" fontSize="8" fontFamily="JetBrains Mono">
          Motor: <tspan fill="hsl(var(--foreground))">{Number(getSignalValue('ai-motor-current') || 0).toFixed(1)}A</tspan> | Sıcaklık: <tspan fill="hsl(var(--foreground))">{Number(getSignalValue('ai-motor-temp') || 0).toFixed(0)}°C</tspan>
        </text>
        <text x={515} y={545} fill="hsl(var(--muted-foreground))" fontSize="8" fontFamily="JetBrains Mono">
          Hız: <tspan fill="hsl(var(--foreground))">{Number(getSignalValue('ai-speed') || 0).toFixed(2)} m/s</tspan> | Yük: <tspan fill="hsl(var(--foreground))">{Number(getSignalValue('ai-load') || 0).toFixed(0)} kg</tspan>
        </text>
        <text x={515} y={560} fill="hsl(var(--muted-foreground))" fontSize="8" fontFamily="JetBrains Mono">
          Kapı: <tspan fill="hsl(var(--foreground))">{elevatorStatus.doorState}</tspan> | Kat: <tspan fill="hsl(var(--foreground))">{elevatorStatus.floor}</tspan>
        </text>
      </svg>
    </div>
  );
};

export default CircuitSchematicView;
