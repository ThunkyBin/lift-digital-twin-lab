/**
 * Oscilloscope Panel — visualizes elevator signals as waveforms
 * Shows normal vs fault comparison for active fault scenarios
 * Includes measurement cursors for time, frequency, and amplitude
 */
import { useRef, useEffect, useCallback, useState } from 'react';
import { useElevatorStore } from '@/store/elevatorStore';
import { Activity, Zap, ToggleLeft, ToggleRight, ChevronDown, Crosshair } from 'lucide-react';

type Channel = {
  id: string;
  label: string;
  color: string;
  unit: string;
  normalGen: (t: number, freq: number) => number;
  faultGen?: (t: number, freq: number, faultId: string) => number;
  vDiv: number;
};

const CHANNELS: Channel[] = [
  {
    id: 'mains', label: 'Şebeke (L1)', color: '#eab308', unit: 'V', vDiv: 100,
    normalGen: (t, f) => Math.sin(t * f * Math.PI * 2) * 310,
    faultGen: (t, f, faultId) => {
      if (faultId === 'fault-phase-error') return 0;
      if (faultId === 'fault-surge-damage') return Math.sin(t * f * Math.PI * 2) * 310 + (Math.random() > 0.95 ? 400 * (Math.random() - 0.5) : 0);
      return Math.sin(t * f * Math.PI * 2) * 310;
    },
  },
  {
    id: 'motor-current', label: 'Motor Akımı', color: '#22c55e', unit: 'A', vDiv: 5,
    normalGen: (t, f) => Math.sin(t * f * Math.PI * 2) * 12,
    faultGen: (t, f, faultId) => {
      if (faultId === 'fault-motor-bearing') return Math.sin(t * f * Math.PI * 2) * 12 + Math.sin(t * 7 * Math.PI * 2) * 4;
      if (faultId === 'fault-vvvf-overcurrent') return Math.sin(t * f * Math.PI * 2) * 25;
      if (faultId === 'fault-brake-not-opening') return Math.sin(t * f * Math.PI * 2) * 30 * (1 - Math.exp(-t * 2));
      return Math.sin(t * f * Math.PI * 2) * 12;
    },
  },
  {
    id: 'vvvf-output', label: 'VVVF Çıkış', color: '#3b82f6', unit: 'V', vDiv: 100,
    normalGen: (t, f) => {
      const carrier = Math.sin(t * 4000 * Math.PI * 2);
      const modulator = Math.sin(t * f * Math.PI * 2);
      return (carrier > modulator ? 1 : -1) * 310;
    },
    faultGen: (t, f, faultId) => {
      if (faultId === 'fault-vvvf-e-stop' || faultId === 'fault-control-board-dead') return 0;
      const carrier = Math.sin(t * 4000 * Math.PI * 2);
      const modulator = Math.sin(t * f * Math.PI * 2);
      return (carrier > modulator ? 1 : -1) * 310;
    },
  },
  {
    id: 'encoder', label: 'Enkoder A', color: '#a855f7', unit: 'V', vDiv: 2,
    normalGen: (t, f) => (Math.sin(t * f * 50 * Math.PI * 2) > 0 ? 5 : 0),
    faultGen: (t, f, faultId) => {
      if (faultId === 'fault-encoder-error') return Math.random() > 0.7 ? 5 : 0;
      return (Math.sin(t * f * 50 * Math.PI * 2) > 0 ? 5 : 0);
    },
  },
  {
    id: 'safety-chain', label: 'Emniyet Zinciri', color: '#ef4444', unit: 'V', vDiv: 10,
    normalGen: () => 24,
    faultGen: (t, _f, faultId) => {
      if (['fault-door-lock-open', 'fault-governor-triggered', 'fault-pit-stop', 'fault-safety-gear-activated'].includes(faultId)) return 0;
      if (faultId === 'fault-grounding-lost') return 24 + Math.sin(t * 100 * Math.PI * 2) * 3;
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

type CursorMode = 'off' | 'time' | 'voltage';

interface CursorState {
  mode: CursorMode;
  // Positions as fraction 0-1 of canvas
  c1: number;
  c2: number;
  dragging: 'c1' | 'c2' | null;
}

const OscilloscopePanel = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const frozenFrameRef = useRef<ImageData | null>(null);
  const activeFaultId = useElevatorStore(s => s.activeFaultId);
  const isMoving = useElevatorStore(s => s.animationState.isMoving);

  const [activeChannels, setActiveChannels] = useState<string[]>(['mains', 'motor-current']);
  const [timebaseIdx, setTimebaseIdx] = useState(3);
  const [showComparison, setShowComparison] = useState(true);
  const [frozen, setFrozen] = useState(false);
  const [showChannelMenu, setShowChannelMenu] = useState(false);
  const [cursor, setCursor] = useState<CursorState>({ mode: 'off', c1: 0.3, c2: 0.7, dragging: null });

  const timebase = TIMEBASES[timebaseIdx].value;
  const freq = isMoving ? 50 : 0.5;
  const gridDivX = 10;
  const gridDivY = 8;

  // Get canvas-relative pixel dimensions (CSS pixels, not device)
  const getCanvasCSSSize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return { w: 1, h: 1 };
    return { w: canvas.clientWidth, h: canvas.clientHeight };
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (frozen && frozenFrameRef.current) {
      // Redraw frozen frame + cursors only
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.putImageData(frozenFrameRef.current, 0, 0);
      drawCursors(ctx, canvas.width / window.devicePixelRatio, canvas.height / window.devicePixelRatio);
      return;
    }
    if (frozen) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio;
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;
    const now = performance.now() / 1000;

    // Background
    ctx.fillStyle = '#0a0f0a';
    ctx.fillRect(0, 0, w, h);

    // Grid
    ctx.strokeStyle = '#1a2a1a';
    ctx.lineWidth = 1;
    for (let i = 0; i <= gridDivX; i++) {
      const x = (i / gridDivX) * w;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let i = 0; i <= gridDivY; i++) {
      const y = (i / gridDivY) * h;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    // Center lines
    ctx.strokeStyle = '#2a4a2a';
    ctx.beginPath(); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h); ctx.stroke();

    // Sub-grid
    ctx.strokeStyle = '#152015';
    ctx.setLineDash([1, 4]);
    for (let i = 0; i < gridDivX * 5; i++) {
      const x = (i / (gridDivX * 5)) * w;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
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
        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Fault signal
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
          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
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

    ctx.fillStyle = '#eab308';
    ctx.fillText(frozen ? '⏸ HOLD' : '▶ RUN', w - 80, 14);

    if (activeFaultId) {
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('⚠ FAULT', w / 2 - 25, 14);
    }

    // Draw cursors
    drawCursors(ctx, w, h);

    animRef.current = requestAnimationFrame(draw);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeChannels, timebase, timebaseIdx, freq, activeFaultId, showComparison, frozen, cursor]);

  const drawCursors = useCallback((ctx: CanvasRenderingContext2D, w: number, h: number) => {
    if (cursor.mode === 'off') return;

    const isTime = cursor.mode === 'time';
    const color1 = '#ff6b6b';
    const color2 = '#6bcfff';

    if (isTime) {
      // Vertical cursor lines
      const x1 = cursor.c1 * w;
      const x2 = cursor.c2 * w;

      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1;

      ctx.strokeStyle = color1;
      ctx.beginPath(); ctx.moveTo(x1, 0); ctx.lineTo(x1, h); ctx.stroke();
      ctx.strokeStyle = color2;
      ctx.beginPath(); ctx.moveTo(x2, 0); ctx.lineTo(x2, h); ctx.stroke();
      ctx.setLineDash([]);

      // Cursor handles
      drawCursorHandle(ctx, x1, 0, color1, 'C1');
      drawCursorHandle(ctx, x2, 0, color2, 'C2');

      // Measurements
      const totalTime = timebase * gridDivX;
      const dt = Math.abs(cursor.c2 - cursor.c1) * totalTime;
      const freqVal = dt > 0 ? 1 / dt : Infinity;

      const measX = Math.min(x1, x2) + Math.abs(x2 - x1) / 2;

      // Delta arrow
      ctx.strokeStyle = '#ffffff44';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x1, h - 30); ctx.lineTo(x2, h - 30); ctx.stroke();
      // Arrow heads
      const dir = x2 > x1 ? 1 : -1;
      ctx.beginPath(); ctx.moveTo(x1 + dir * 6, h - 34); ctx.lineTo(x1, h - 30); ctx.lineTo(x1 + dir * 6, h - 26); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x2 - dir * 6, h - 34); ctx.lineTo(x2, h - 30); ctx.lineTo(x2 - dir * 6, h - 26); ctx.stroke();

      // Measurement box
      drawMeasurementBox(ctx, measX, h - 55, [
        `Δt = ${formatTime(dt)}`,
        `f = ${freqVal > 1e6 ? '∞' : formatFreq(freqVal)}`,
      ]);
    } else {
      // Horizontal cursor lines (voltage)
      const y1 = cursor.c1 * h;
      const y2 = cursor.c2 * h;

      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1;

      ctx.strokeStyle = color1;
      ctx.beginPath(); ctx.moveTo(0, y1); ctx.lineTo(w, y1); ctx.stroke();
      ctx.strokeStyle = color2;
      ctx.beginPath(); ctx.moveTo(0, y2); ctx.lineTo(w, y2); ctx.stroke();
      ctx.setLineDash([]);

      // Cursor handles
      drawCursorHandle(ctx, 0, y1, color1, 'C1');
      drawCursorHandle(ctx, 0, y2, color2, 'C2');

      // Calculate voltage delta based on first active channel
      const ch = CHANNELS.find(c => c.id === activeChannels[0]);
      if (ch) {
        const channelHeight = h / Math.max(activeChannels.length, 1);
        const scale = channelHeight / (ch.vDiv * gridDivY / activeChannels.length * 2);
        const centerY = channelHeight / 2;
        const v1 = (centerY - y1) / scale;
        const v2 = (centerY - y2) / scale;
        const dv = Math.abs(v2 - v1);

        // Delta arrow
        const midX = w - 60;
        ctx.strokeStyle = '#ffffff44';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(midX, y1); ctx.lineTo(midX, y2); ctx.stroke();
        const dirY = y2 > y1 ? 1 : -1;
        ctx.beginPath(); ctx.moveTo(midX - 4, y1 + dirY * 6); ctx.lineTo(midX, y1); ctx.lineTo(midX + 4, y1 + dirY * 6); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(midX - 4, y2 - dirY * 6); ctx.lineTo(midX, y2); ctx.lineTo(midX + 4, y2 - dirY * 6); ctx.stroke();

        const measY = Math.min(y1, y2) + Math.abs(y2 - y1) / 2;
        drawMeasurementBox(ctx, w - 120, measY - 12, [
          `C1 = ${v1.toFixed(1)}${ch.unit}`,
          `C2 = ${v2.toFixed(1)}${ch.unit}`,
          `Δ = ${dv.toFixed(1)}${ch.unit}`,
        ]);
      }
    }
  }, [cursor, timebase, gridDivX, gridDivY, activeChannels]);

  // Freeze: capture current frame
  useEffect(() => {
    if (frozen) {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) frozenFrameRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height);
      }
    } else {
      frozenFrameRef.current = null;
    }
  }, [frozen]);

  // Redraw frozen frame when cursors change
  useEffect(() => {
    if (frozen && frozenFrameRef.current) {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.putImageData(frozenFrameRef.current, 0, 0);
          drawCursors(ctx, canvas.width / window.devicePixelRatio, canvas.height / window.devicePixelRatio);
        }
      }
    }
  }, [frozen, cursor, drawCursors]);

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

  // Mouse handlers for cursor dragging
  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (cursor.mode === 'off') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const isTime = cursor.mode === 'time';
    const pos = isTime
      ? (e.clientX - rect.left) / rect.width
      : (e.clientY - rect.top) / rect.height;

    const dist1 = Math.abs(pos - cursor.c1);
    const dist2 = Math.abs(pos - cursor.c2);
    const threshold = 0.03;

    if (dist1 < threshold || dist2 < threshold) {
      setCursor(prev => ({ ...prev, dragging: dist1 < dist2 ? 'c1' : 'c2' }));
    }
  }, [cursor.mode, cursor.c1, cursor.c2]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!cursor.dragging) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const isTime = cursor.mode === 'time';
    const pos = isTime
      ? Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
      : Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

    setCursor(prev => ({ ...prev, [prev.dragging!]: pos }));
  }, [cursor.dragging, cursor.mode]);

  const handleMouseUp = useCallback(() => {
    setCursor(prev => ({ ...prev, dragging: null }));
  }, []);

  const toggleChannel = (id: string) => {
    setActiveChannels(prev => prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]);
  };

  const cycleCursorMode = () => {
    setCursor(prev => {
      const modes: CursorMode[] = ['off', 'time', 'voltage'];
      const nextIdx = (modes.indexOf(prev.mode) + 1) % modes.length;
      return { ...prev, mode: modes[nextIdx], c1: 0.3, c2: 0.7 };
    });
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Toolbar */}
      <div className="flex items-center gap-1.5 px-2 py-1.5 border-b border-border bg-card flex-wrap">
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
          <button onClick={() => setTimebaseIdx(Math.max(0, timebaseIdx - 1))} className="px-1.5 py-0.5 text-[10px] font-mono bg-secondary rounded hover:bg-secondary/80">◀</button>
          <span className="text-[10px] font-mono text-foreground w-8 text-center">{TIMEBASES[timebaseIdx].label}</span>
          <button onClick={() => setTimebaseIdx(Math.min(TIMEBASES.length - 1, timebaseIdx + 1))} className="px-1.5 py-0.5 text-[10px] font-mono bg-secondary rounded hover:bg-secondary/80">▶</button>
        </div>

        <div className="w-px h-4 bg-border mx-1" />

        {/* Freeze */}
        <button
          onClick={() => setFrozen(!frozen)}
          className={`flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono rounded ${frozen ? 'bg-destructive/20 text-destructive' : 'bg-secondary hover:bg-secondary/80'}`}
        >
          {frozen ? <ToggleRight className="w-3 h-3" /> : <ToggleLeft className="w-3 h-3" />}
          {frozen ? 'HOLD' : 'RUN'}
        </button>

        {/* Cursor mode */}
        <button
          onClick={cycleCursorMode}
          className={`flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono rounded ${
            cursor.mode !== 'off' ? 'bg-accent text-accent-foreground' : 'bg-secondary hover:bg-secondary/80'
          }`}
        >
          <Crosshair className="w-3 h-3" />
          {cursor.mode === 'off' ? 'CURSOR' : cursor.mode === 'time' ? 'Δt' : 'ΔV'}
        </button>

        {/* Comparison toggle */}
        {activeFaultId && (
          <button
            onClick={() => setShowComparison(!showComparison)}
            className={`flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono rounded ${showComparison ? 'bg-primary/20 text-primary' : 'bg-secondary hover:bg-secondary/80'}`}
          >
            <Zap className="w-3 h-3" />
            {showComparison ? 'N/F' : 'FAULT'}
          </button>
        )}

        {/* Cursor measurements readout */}
        {cursor.mode !== 'off' && (
          <>
            <div className="w-px h-4 bg-border mx-1" />
            <CursorReadout cursor={cursor} timebase={timebase} gridDivX={gridDivX} gridDivY={gridDivY} activeChannels={activeChannels} />
          </>
        )}
      </div>

      {/* Canvas */}
      <div className="flex-1 relative" onClick={() => setShowChannelMenu(false)}>
        <canvas
          ref={canvasRef}
          className={`w-full h-full ${cursor.mode !== 'off' ? (cursor.mode === 'time' ? 'cursor-col-resize' : 'cursor-row-resize') : ''}`}
          style={{ imageRendering: 'auto' }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        />
        {/* Channel indicators */}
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

        {activeFaultId && (
          <div className="absolute left-2 bottom-2 text-[9px] font-mono px-2 py-1 rounded bg-destructive/20 text-destructive border border-destructive/30">
            ⚠ Arıza sinyali aktif — karşılaştırma için N/F düğmesini kullanın
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Cursor Readout (toolbar) ───
const CursorReadout = ({ cursor, timebase, gridDivX, gridDivY, activeChannels }: {
  cursor: CursorState; timebase: number; gridDivX: number; gridDivY: number; activeChannels: string[];
}) => {
  if (cursor.mode === 'time') {
    const totalTime = timebase * gridDivX;
    const dt = Math.abs(cursor.c2 - cursor.c1) * totalTime;
    const freqVal = dt > 0 ? 1 / dt : Infinity;
    return (
      <div className="flex items-center gap-2 text-[9px] font-mono">
        <span className="text-[#ff6b6b]">C1: {(cursor.c1 * totalTime * 1000).toFixed(2)}ms</span>
        <span className="text-[#6bcfff]">C2: {(cursor.c2 * totalTime * 1000).toFixed(2)}ms</span>
        <span className="text-foreground font-semibold">Δt={formatTime(dt)}</span>
        <span className="text-foreground font-semibold">f={freqVal > 1e6 ? '∞' : formatFreq(freqVal)}</span>
      </div>
    );
  }

  const ch = CHANNELS.find(c => c.id === activeChannels[0]);
  if (!ch) return null;
  const channelHeight = 1 / Math.max(activeChannels.length, 1);
  const scale = channelHeight / (ch.vDiv * gridDivY / activeChannels.length * 2);
  const centerFrac = channelHeight / 2;
  const v1 = (centerFrac - cursor.c1) / scale;
  const v2 = (centerFrac - cursor.c2) / scale;

  return (
    <div className="flex items-center gap-2 text-[9px] font-mono">
      <span className="text-[#ff6b6b]">C1: {v1.toFixed(1)}{ch.unit}</span>
      <span className="text-[#6bcfff]">C2: {v2.toFixed(1)}{ch.unit}</span>
      <span className="text-foreground font-semibold">Δ={Math.abs(v2 - v1).toFixed(1)}{ch.unit}</span>
    </div>
  );
};

// ─── Drawing helpers ───
function drawCursorHandle(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, label: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x - 10, y, 20, 14, 2);
  ctx.fill();
  ctx.font = 'bold 8px monospace';
  ctx.fillStyle = '#000';
  ctx.textAlign = 'center';
  ctx.fillText(label, x, y + 10);
  ctx.textAlign = 'start';
}

function drawMeasurementBox(ctx: CanvasRenderingContext2D, x: number, y: number, lines: string[]) {
  const lineH = 13;
  const padding = 6;
  const maxW = Math.max(...lines.map(l => ctx.measureText(l).width)) + padding * 2;
  const boxH = lines.length * lineH + padding * 2;

  ctx.fillStyle = 'rgba(0, 20, 0, 0.85)';
  ctx.strokeStyle = '#3a6a3a';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x - maxW / 2, y, maxW, boxH, 4);
  ctx.fill();
  ctx.stroke();

  ctx.font = '10px monospace';
  ctx.fillStyle = '#88ff88';
  ctx.textAlign = 'center';
  lines.forEach((line, i) => {
    ctx.fillText(line, x, y + padding + (i + 1) * lineH);
  });
  ctx.textAlign = 'start';
}

function formatTime(seconds: number): string {
  if (seconds >= 1) return `${seconds.toFixed(2)}s`;
  if (seconds >= 0.001) return `${(seconds * 1000).toFixed(2)}ms`;
  return `${(seconds * 1e6).toFixed(1)}µs`;
}

function formatFreq(hz: number): string {
  if (hz >= 1e6) return `${(hz / 1e6).toFixed(2)}MHz`;
  if (hz >= 1e3) return `${(hz / 1e3).toFixed(2)}kHz`;
  return `${hz.toFixed(1)}Hz`;
}

export default OscilloscopePanel;
