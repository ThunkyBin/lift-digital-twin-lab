import { useElevatorStore } from '@/store/elevatorStore';
import { Shield, CheckCircle, XCircle } from 'lucide-react';

const SafetyChainPanel = () => {
  const { safetyChain, toggleSafetyChainLink, elevatorStatus } = useElevatorStore();

  return (
    <div className="industrial-panel p-3">
      <div className="flex items-center gap-2 mb-3">
        <Shield className="w-4 h-4 text-primary" />
        <h3 className="text-xs font-bold text-foreground">Emniyet Zinciri (Safety Chain)</h3>
        <div className={`ml-auto flex items-center gap-1 safety-badge ${
          elevatorStatus.safetyChainOk ? 'bg-safety-green/10 text-safety-green' : 'bg-safety-red/10 text-safety-red'
        }`}>
          {elevatorStatus.safetyChainOk ? (
            <><CheckCircle className="w-3 h-3" /> OK</>
          ) : (
            <><XCircle className="w-3 h-3" /> AÇIK</>
          )}
        </div>
      </div>

      <div className="space-y-0.5">
        {safetyChain.map((link, i) => (
          <div key={link.id} className="flex items-center gap-2">
            {/* Connection line */}
            {i > 0 && (
              <div className={`w-px h-2 ml-[9px] -mt-2 ${
                safetyChain[i-1].isActive ? 'bg-safety-green' : 'bg-safety-red'
              }`} />
            )}
            <button
              onClick={() => toggleSafetyChainLink(link.id)}
              className={`flex items-center gap-2 w-full px-2 py-1.5 rounded text-[11px] transition-all ${
                link.isActive
                  ? 'bg-safety-green/5 hover:bg-safety-green/10'
                  : 'bg-safety-red/10 hover:bg-safety-red/15 border border-safety-red/30'
              }`}
            >
              <div className={`w-[18px] h-[18px] rounded flex items-center justify-center flex-shrink-0 ${
                link.isActive ? 'bg-safety-green/20' : 'bg-safety-red/20'
              }`}>
                {link.isActive ? (
                  <CheckCircle className="w-3 h-3 text-safety-green" />
                ) : (
                  <XCircle className="w-3 h-3 text-safety-red" />
                )}
              </div>
              <div className="flex-1 text-left">
                <div className={`font-medium ${link.isActive ? 'text-foreground' : 'text-safety-red'}`}>
                  {link.name}
                </div>
                <div className="text-[9px] text-muted-foreground">{link.type} • {link.description}</div>
              </div>
            </button>
          </div>
        ))}
      </div>

      <p className="text-[10px] text-muted-foreground mt-3 italic">
        Tıklayarak kontakları açıp kapatabilirsiniz. Herhangi bir kontak açıksa sistem hareket edemez.
      </p>
    </div>
  );
};

export default SafetyChainPanel;
