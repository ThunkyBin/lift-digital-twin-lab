import { useElevatorStore } from '@/store/elevatorStore';
import { motion } from 'framer-motion';

const LogicalFlowView = () => {
  const { elevatorStatus, animationState, ioSignals, safetyChain, selectComponent } = useElevatorStore();
  
  const chainOk = elevatorStatus.safetyChainOk;
  const getSignal = (id: string) => ioSignals.find(s => s.id === id);

  const StateBlock = ({ label, value, color, onClick }: { label: string; value: string; color: string; onClick?: () => void }) => (
    <div onClick={onClick} className={`p-2 rounded border cursor-pointer transition-colors hover:border-primary`}
      style={{ borderColor: color + '60', backgroundColor: color + '10' }}>
      <div className="text-[9px] font-mono text-muted-foreground">{label}</div>
      <div className="text-[11px] font-mono font-bold" style={{ color }}>{value}</div>
    </div>
  );

  const FlowArrow = ({ active }: { active: boolean }) => (
    <div className="flex items-center justify-center py-1">
      <motion.div
        className="w-0.5 h-4 rounded"
        style={{ backgroundColor: active ? '#48bb78' : 'hsl(var(--border))' }}
        animate={active ? { opacity: [0.5, 1, 0.5] } : {}}
        transition={{ duration: 1, repeat: Infinity }}
      />
      <svg width="8" height="8" className="absolute" style={{ marginTop: 12 }}>
        <polygon points="0,0 8,0 4,6" fill={active ? '#48bb78' : 'hsl(var(--border))'} />
      </svg>
    </div>
  );

  return (
    <div className="w-full h-full bg-background p-4 overflow-auto scrollbar-industrial">
      <div className="text-xs font-mono text-muted-foreground mb-4 text-center">
        MANTIKSAL AKIŞ GÖRÜNÜMÜe — Sensör → Kart → Kontaktör → Motor → Hareket
      </div>

      <div className="grid grid-cols-5 gap-3 max-w-5xl mx-auto">
        {/* Column 1: Inputs / Sensors */}
        <div className="space-y-2">
          <div className="text-[10px] font-mono font-bold text-accent text-center mb-2 pb-1 border-b border-border">
            GİRİŞLER
          </div>
          {ioSignals.filter(s => s.type === 'input').map(sig => (
            <div key={sig.id}
              onClick={() => sig.componentId && selectComponent(sig.componentId)}
              className="p-1.5 rounded border border-border/50 bg-card cursor-pointer hover:border-primary/50 transition-colors">
              <div className="text-[8px] font-mono text-muted-foreground truncate">{sig.name}</div>
              <div className="flex items-center gap-1 mt-0.5">
                {sig.category === 'digital' ? (
                  <>
                    <div className={`w-2 h-2 rounded-full ${sig.value ? 'bg-safety-green' : 'bg-safety-red'}`} />
                    <span className={`text-[9px] font-mono font-bold ${sig.value ? 'text-safety-green' : 'text-safety-red'}`}>
                      {sig.value ? 'ON' : 'OFF'}
                    </span>
                  </>
                ) : (
                  <span className="text-[10px] font-mono font-bold text-foreground">
                    {typeof sig.value === 'number' ? sig.value.toFixed(1) : sig.value} {sig.unit}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Column 2: Safety Chain Decision */}
        <div className="space-y-2">
          <div className="text-[10px] font-mono font-bold text-safety-red text-center mb-2 pb-1 border-b border-border">
            EMNİYET KARARI
          </div>
          <div className={`p-3 rounded-lg border-2 text-center ${chainOk ? 'border-safety-green bg-safety-green/5' : 'border-safety-red bg-safety-red/5'}`}>
            <div className="text-[9px] font-mono text-muted-foreground">Emniyet Zinciri</div>
            <div className={`text-sm font-mono font-bold ${chainOk ? 'text-safety-green' : 'text-safety-red'}`}>
              {chainOk ? '✓ GEÇİRİYOR' : '✗ KESİK'}
            </div>
          </div>
          
          <div className="space-y-1">
            {safetyChain.map(link => (
              <div key={link.id} className="flex items-center gap-1 px-1">
                <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${link.isActive ? 'bg-safety-green' : 'bg-safety-red'}`} />
                <span className="text-[7px] font-mono text-muted-foreground truncate">{link.name}</span>
              </div>
            ))}
          </div>

          <div className={`p-2 rounded border text-center ${elevatorStatus.doorState === 'closed' ? 'border-safety-green/50' : 'border-safety-yellow/50'}`}>
            <div className="text-[8px] font-mono text-muted-foreground">Kapı Durumu</div>
            <div className={`text-[10px] font-mono font-bold ${elevatorStatus.doorState === 'closed' ? 'text-safety-green' : 'text-safety-yellow'}`}>
              {elevatorStatus.doorState === 'closed' ? 'KAPALI ✓' : elevatorStatus.doorState === 'open' ? 'AÇIK ✗' : 'GEÇİŞTE...'}
            </div>
          </div>
        </div>

        {/* Column 3: Control Logic */}
        <div className="space-y-2">
          <div className="text-[10px] font-mono font-bold text-purple-400 text-center mb-2 pb-1 border-b border-border">
            KONTROL MANTIĞI
          </div>
          
          <StateBlock
            label="Kumanda Kartı"
            value={elevatorStatus.direction === 'idle' ? 'BEKLEMEDE' : elevatorStatus.direction === 'up' ? 'YUKARI KOMUTU' : 'AŞAĞI KOMUTU'}
            color={elevatorStatus.direction === 'idle' ? '#718096' : '#4299e1'}
            onClick={() => selectComponent('control-board')}
          />
          
          <FlowArrow active={animationState.contactorPulled} />
          
          <StateBlock
            label="Ana Kontaktör (KM1)"
            value={animationState.contactorPulled ? 'ÇEKMİŞ' : 'DÜŞÜK'}
            color={animationState.contactorPulled ? '#48bb78' : '#718096'}
            onClick={() => selectComponent('main-contactor')}
          />
          
          <FlowArrow active={animationState.contactorPulled} />

          <StateBlock
            label="Fren Kontaktörü (KM2)"
            value={animationState.brakeOpen ? 'ÇEKMİŞ' : 'DÜŞÜK'}
            color={animationState.brakeOpen ? '#48bb78' : '#718096'}
            onClick={() => selectComponent('brake-contactor')}
          />
          
          <FlowArrow active={animationState.brakeOpen} />

          <StateBlock
            label="VVVF Sürücü"
            value={`${Number(ioSignals.find(s => s.id === 'ao-drive-freq')?.value || 0).toFixed(0)} Hz`}
            color={animationState.isMoving ? '#4299e1' : '#718096'}
            onClick={() => selectComponent('vvvf-drive')}
          />
        </div>

        {/* Column 4: Actuators */}
        <div className="space-y-2">
          <div className="text-[10px] font-mono font-bold text-primary text-center mb-2 pb-1 border-b border-border">
            ÇIKIŞLAR / EYLEM
          </div>
          
          <StateBlock
            label="Fren"
            value={animationState.brakeOpen ? 'AÇIK (Serbest)' : 'KAPALI (Tutuyor)'}
            color={animationState.brakeOpen ? '#48bb78' : '#e53e3e'}
            onClick={() => selectComponent('brake')}
          />
          
          <StateBlock
            label="Motor"
            value={animationState.isMoving ? `${Number(ioSignals.find(s => s.id === 'ai-motor-current')?.value || 0).toFixed(1)}A` : 'DURGUN'}
            color={animationState.isMoving ? '#4299e1' : '#718096'}
            onClick={() => selectComponent('motor')}
          />
          
          <StateBlock
            label="Kapı Operatörü"
            value={elevatorStatus.doorState.toUpperCase()}
            color={elevatorStatus.doorState === 'closed' ? '#48bb78' : '#d69e2e'}
            onClick={() => selectComponent('door-operator')}
          />
        </div>

        {/* Column 5: Outputs / Results */}
        <div className="space-y-2">
          <div className="text-[10px] font-mono font-bold text-safety-green text-center mb-2 pb-1 border-b border-border">
            ÇIKIŞLAR
          </div>
          {ioSignals.filter(s => s.type === 'output').map(sig => (
            <div key={sig.id}
              onClick={() => sig.componentId && selectComponent(sig.componentId)}
              className="p-1.5 rounded border border-border/50 bg-card cursor-pointer hover:border-primary/50 transition-colors">
              <div className="text-[8px] font-mono text-muted-foreground truncate">{sig.name}</div>
              <div className="flex items-center gap-1 mt-0.5">
                {sig.category === 'digital' ? (
                  <>
                    <div className={`w-2 h-2 rounded-full ${sig.value ? 'bg-safety-green' : 'bg-muted'}`} />
                    <span className={`text-[9px] font-mono font-bold ${sig.value ? 'text-safety-green' : 'text-muted-foreground'}`}>
                      {sig.value ? 'ON' : 'OFF'}
                    </span>
                  </>
                ) : (
                  <span className="text-[10px] font-mono font-bold text-foreground">
                    {typeof sig.value === 'number' ? sig.value.toFixed(1) : sig.value} {sig.unit}
                  </span>
                )}
              </div>
            </div>
          ))}
          
          {/* System Result */}
          <div className={`p-3 rounded-lg border-2 text-center mt-2 ${animationState.isMoving ? 'border-primary bg-primary/5' : 'border-border'}`}>
            <div className="text-[9px] font-mono text-muted-foreground">SİSTEM SONUCU</div>
            <div className={`text-xs font-mono font-bold ${animationState.isMoving ? 'text-primary' : 'text-muted-foreground'}`}>
              {animationState.isMoving ? '▲ HAREKET HALİNDE' : elevatorStatus.doorState === 'open' ? '◼ KAPI AÇIK' : '◼ BEKLEMEDE'}
            </div>
            <div className="text-[9px] font-mono text-muted-foreground mt-1">
              Kat: {elevatorStatus.floor} | Hız: {elevatorStatus.speed.toFixed(2)} m/s
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LogicalFlowView;
