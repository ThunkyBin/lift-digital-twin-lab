/**
 * Oscilloscope Panel — visualizes elevator signals as waveforms
 * Shows normal vs fault comparison for active fault scenarios
 */
import { useRef, useEffect, useCallback, useState } from 'react';
import { useElevatorStore } from '@/store/elevatorStore';
import { Activity, Zap, ToggleLeft, ToggleRight, ChevronDown } from 'lucide-react';

type Channel = {
  id: string;
  label: string;
  color: string;
  unit: string;
  normalGen: (t: number, freq: number) => number;
  faultGen?: (t: number, freq: number, faultId: string) => number;
  vDiv: number; // volts per division
};

const CHANNELS: Channel[] = [
  {
    id: 'mains',
    label: 'Şebeke (L1)',
    color: '#eab308',
    unit: 'V',
    vDiv: 100,
    normalGen: (t, f) => Math.sin(t * f * Math.PI * 2) * 310, // 220V RMS = 310V peak
    faultGen: (t, f, faultId) => {
      if (faultId === 'fault-phase-error') return 0; // missing phase
      if (faultId === 'fault-surge-damage') return Math.sin(t * f * Math.PI * 2) * 310 + (Math.random() > 0.95 ? 400 * (Math.random() - 0.5) : 0);
      return Math.sin(t * f * Math.PI * 2) * 310;
    },
  },
  {
    id: 'motor-current',
    label: 'Motor Akımı',
    color: '#22c55e',
    unit: 'A',
    vDiv: 5,
    normalGen: (t, f) => Math.sin(t * f * Math.PI * 2) * 12,
    faultGen: (t, f, faultId) => {
      if (faultId === 'fault-motor-bearing') return Math.sin(t * f * Math.PI * 2) * 12 + Math.sin(t * 7 * Math.PI * 2) * 4;
      if (faultId === 'fault-vvvf-overcurrent') return Math.sin(t * f * Math.PI * 2) * 25;
      if (faultId === 'fault-brake-not-opening') return Math.sin(t * f * Math.PI * 2) * 30 * (1 - Math.exp(-t * 2));
      return Math.sin(t * f * Math.PI * 2) * 12;
    },
  },
  {
    id: 'vvvf-output',
    label: 'VVVF Çıkış',
    color: '#3b82f6',
    unit: 'V',
    vDiv: 100,
    normalGen: (t, f) => {
      // PWM approximation
      const carrier = Math.sin(t * 4000 * Math.PI * 2);
      const modulator = Math.sin(t * f * Math.PI * 2);
      return (carrier > modulator ? 1 : -1) * 310;
    },
    faultGen: (t, f, faultId) => {
      if (faultId === 'fault-vvvf-e-stop') return 0;
      if (faultId === 'fault-control-board-dead') return 0;
      const carrier = Math.sin(t * 4000 * Math.PI * 2);
      const modulator = Math.sin(t * f * Math.PI * 2);
      return (carrier > modulator ? 1 : -1) * 310;
    },
  },
  {
    id: 'encoder',
    label: 'Enkoder A',
    color: '#a855f7',
    unit: 'V',
    vDiv: 2,
    normalGen: (t, f) => (Math.sin(t * f * 50 * Math.PI * 2) > 0 ? 5 : 0), // square wave
    faultGen: (t, f, faultId) => {
      if (faultId === 'fault-encoder-error') return Math.random() > 0.7 ? 5 : 0; // noisy
      return (Math.sin(t * f * 50 * Math.PI * 2) > 0 ? 5 : 0);
    },
  },
  {
    id: 'safety-chain',
    label: 'Emniyet Zinciri',
    color: '#ef4444',
    unit: 'V',
    vDiv: 10,
    normalGen: () => 24, // constant 24V DC
    faultGen: (t, _f, faultId) => {
      if (['fault-door-lock-open', 'fault-governor-triggered', 'fault-pit-stop', 'fault-safety-gear-activated'].includes(faultId)) return 0;
      if (faultId === 'fault-grounding-lost') return 24 + Math.sin(t * 100 * Math.PI * 2) * 3; // noise
      return 24;
    },
  },
];

const TIMEBASES = [
  { label: '1ms', value: 0.001 },
  { label: '2ms', value: 0.002 },
  { label: '5ms', value: 0.005 },
  { label: '10ms', value: 0.01 },
  { label: '20ms', value: 0.02 },
  { label: '50ms', value: 0.05 },
];

const OscilloscopePanel = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const activeFaultId = useElevatorStore(s => s.activeFaultId);
  const isMoving = useElevatorStore(s => s.animationState.isMoving);

  const [activeChannels, setActiveChannels] = useState<string[]>(['mains', 'motor-current']);
  const [timebaseIdx, setTimebaseIdx] = useState(3); // 10ms default
  const [showComparison, setShowComparison] = useState(true);
  const [frozen, setFrozen] = useState(false);
  const [showChannelMenu, setShowChannelMenu] = useState(false);

  const timebase = TIMEBASES[timebaseIdx].value;
  const freq = isMoving ? 50 : 0.5; // 50Hz when running, very slow idle

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || frozen) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const now = performance.now() / 1000;

    // Background
    ctx.fillStyle = '#0a0f0a';
    ctx.fillRect(0, 0, w, h);

    // Grid
    const gridDivX = 10;
    const gridDivY = 8;
    ctx.strokeStyle = '#1a2a1a';
    ctx.lineWidth = 1;

    for (let i = 0; i <= gridDivX; i++) {
      const x = (i / gridDivX) * w;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let i = 0; i <= gridDivY; i++) {
      const y = (i / gridDivY) * h;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Center lines (brighter)
    ctx.strokeStyle = '#2a4a2a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w / 2, 0);
    ctx.lineTo(w / 2, h);
    ctx.stroke();

    // Draw dotted sub-grid
    ctx.strokeStyle = '#152015';
    ctx.setLineDash([1, 4]);
    for (let i = 0; i < gridDivX * 5; i++) {
      const x = (i / (gridDivX * 5)) * w;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    const channelHeight = h / Math.max(activeChannels.length, 1);

    activeChannels.forEach((chId, chIdx) => {
      const channel = CHANNELS.find(c => c.id === chId);
      if (!channel) return;

      const centerY = channelHeight * chIdx + channelHeight / 2;
      const scale = channelHeight / (channel.vDiv * gridDivY / activeChannels.length * 2);

      // Normal signal
      ctx.strokeStyle = channel.color;
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = activeFaultId && showComparison ? 0.3 : 1;
      ctx.beginPath();
      for (let x = 0; x < w; x++) {
        const t = now + (x / w) * timebase * gridDivX;
        const val = channel.normalGen(t, freq);
        const y = centerY - val * scale;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Fault signal (overlay)
      if (activeFaultId && channel.faultGen) {
        ctx.strokeStyle = channel.color;
        ctx.lineWidth = 2;
        ctx.shadowColor = channel.color;
        ctx.shadowBlur = 4;
        ctx.beginPath();
        for (let x = 0; x < w; x++) {
          const t = now + (x / w) * timebase * gridDivX;
          const val = channel.faultGen(t, freq, activeFaultId);
          const y = centerY - val * scale;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // Channel label
      ctx.font = '10px monospace';
      ctx.fillStyle = channel.color;
      ctx.fillText(`CH${chIdx + 1}: ${channel.label}`, 8, channelHeight * chIdx + 14);
      ctx.fillText(`${channel.vDiv}${channel.unit}/div`, 8, channelHeight * chIdx + 26);
    });

    // Timebase label
    ctx.font = '10px monospace';
    ctx.fillStyle = '#4a6a4a';
    ctx.fillText(`T: ${TIMEBASES[timebaseIdx].label}/div`, w - 80, h - 8);

    // Trigger indicator
    ctx.fillStyle = '#eab308';
    ctx.fillText(frozen ? '⏸ HOLD' : '▶ RUN', w - 80, 14);

    // Fault indicator
    if (activeFaultId) {
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('⚠ FAULT', w / 2 - 25, 14);
    }

    animRef.current = requestAnimationFrame(draw);
  }, [activeChannels, timebase, timebaseIdx, freq, activeFaultId, showComparison, frozen]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeObserver = new ResizeObserver(() => {
      canvas.width = canvas.clientWidth * window.devicePixelRatio;
      canvas.height = canvas.clientHeight * window.devicePixelRatio;
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    });
    resizeObserver.observe(canvas);
    return () => resizeObserver.disconnect();
  }, []);

  useEffect(() => {
    if (!frozen) {
      animRef.current = requestAnimationFrame(draw);
    }
    return () => cancelAnimationFrame(animRef.current);
  }, [draw, frozen]);

  const toggleChannel = (id: string) => {
    setActiveChannels(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Toolbar */}
      <div className="flex items-center gap-1.5 px-2 py-1.5 border-b border-border bg-card">
        <Activity className="w-3.5 h-3.5 text-primary" />
        <span className="text-[11px] font-mono font-semibold text-foreground">OSİLOSKOP</span>

        <div className="w-px h-4 bg-border mx-1" />

        {/* Channel selector */}
        <div className="relative">
          <button
            onClick={() => setShowChannelMenu(!showChannelMenu)}
            className="flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono bg-secondary rounded hover:bg-secondary/80"
          >
            Kanallar <ChevronDown className="w-3 h-3" />
          </button>
          {showChannelMenu && (
            <div className="absolute top-full left-0 mt-1 bg-card border border-border rounded-md shadow-lg z-50 p-1 min-w-[160px]">
              {CHANNELS.map(ch => (
                <button
                  key={ch.id}
                  onClick={() => toggleChannel(ch.id)}
                  className="flex items-center gap-2 w-full px-2 py-1 text-[10px] font-mono rounded hover:bg-secondary"
                >
                  <div
                    className="w-2.5 h-2.5 rounded-sm border"
                    style={{
                      backgroundColor: activeChannels.includes(ch.id) ? ch.color : 'transparent',
                      borderColor: ch.color,
                    }}
                  />
                  <span className="text-foreground">{ch.label}</span>
                  <span className="text-muted-foreground ml-auto">{ch.unit}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Timebase */}
        <div className="flex items-center gap-1">
          <span className="text-[9px] font-mono text-muted-foreground">T/div:</span>
          <button
            onClick={() => setTimebaseIdx(Math.max(0, timebaseIdx - 1))}
            className="px-1.5 py-0.5 text-[10px] font-mono bg-secondary rounded hover:bg-secondary/80"
          >
            ◀
          </button>
          <span className="text-[10px] font-mono text-foreground w-8 text-center">{TIMEBASES[timebaseIdx].label}</span>
          <button
            onClick={() => setTimebaseIdx(Math.min(TIMEBASES.length - 1, timebaseIdx + 1))}
            className="px-1.5 py-0.5 text-[10px] font-mono bg-secondary rounded hover:bg-secondary/80"
          >
            ▶
          </button>
        </div>

        <div className="w-px h-4 bg-border mx-1" />

        {/* Freeze */}
        <button
          onClick={() => setFrozen(!frozen)}
          className={`flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono rounded ${
            frozen ? 'bg-destructive/20 text-destructive' : 'bg-secondary hover:bg-secondary/80'
          }`}
        >
          {frozen ? <ToggleRight className="w-3 h-3" /> : <ToggleLeft className="w-3 h-3" />}
          {frozen ? 'HOLD' : 'RUN'}
        </button>

        {/* Comparison toggle */}
        {activeFaultId && (
          <button
            onClick={() => setShowComparison(!showComparison)}
            className={`flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono rounded ${
              showComparison ? 'bg-primary/20 text-primary' : 'bg-secondary hover:bg-secondary/80'
            }`}
          >
            <Zap className="w-3 h-3" />
            {showComparison ? 'N/F' : 'FAULT'}
          </button>
        )}
      </div>

      {/* Canvas */}
      <div className="flex-1 relative" onClick={() => setShowChannelMenu(false)}>
        <canvas
          ref={canvasRef}
          className="w-full h-full"
          style={{ imageRendering: 'auto' }}
        />
        {/* Channel indicators on right */}
        <div className="absolute right-2 top-2 flex flex-col gap-1">
          {activeChannels.map((chId, i) => {
            const ch = CHANNELS.find(c => c.id === chId);
            if (!ch) return null;
            return (
              <div key={chId} className="flex items-center gap-1 text-[9px] font-mono px-1.5 py-0.5 rounded bg-black/60 backdrop-blur-sm">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: ch.color }} />
                <span style={{ color: ch.color }}>CH{i + 1}</span>
              </div>
            );
          })}
        </div>

        {/* Measurement overlay */}
        {activeFaultId && (
          <div className="absolute left-2 bottom-2 text-[9px] font-mono px-2 py-1 rounded bg-destructive/20 text-destructive border border-destructive/30">
            ⚠ Arıza sinyali aktif — karşılaştırma için N/F düğmesini kullanın
          </div>
        )}
      </div>
    </div>
  );
};

export default OscilloscopePanel;
