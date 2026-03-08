import { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { soundEngine } from '@/lib/soundEngine';
import { Slider } from '@/components/ui/slider';

const SoundSettings = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(soundEngine.isEnabled);
  const [volume, setVolume] = useState(35); // 0-100

  const handleToggle = () => {
    const next = !soundOn;
    setSoundOn(next);
    soundEngine.setEnabled(next);
    if (next) soundEngine.multimeterClick();
  };

  const handleVolume = (val: number[]) => {
    const v = val[0];
    setVolume(v);
    soundEngine.setVolume(v / 100);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono transition-colors ${
          isOpen
            ? 'bg-accent text-accent-foreground'
            : soundOn
            ? 'bg-secondary text-muted-foreground hover:text-foreground'
            : 'bg-destructive/10 text-destructive hover:bg-destructive/20'
        }`}
      >
        {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
        SES
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -5, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -5, scale: 0.95 }}
            className="absolute right-0 top-full mt-2 z-50 w-[220px] rounded-lg border border-border bg-card shadow-xl p-3"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-mono font-bold text-foreground">SES AYARLARI</span>
              <button
                onClick={handleToggle}
                className={`px-2 py-1 rounded text-[9px] font-mono font-bold transition-colors ${
                  soundOn
                    ? 'bg-primary/10 text-primary'
                    : 'bg-destructive/10 text-destructive'
                }`}
              >
                {soundOn ? 'AÇIK' : 'KAPALI'}
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <VolumeX className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                <Slider
                  value={[volume]}
                  onValueChange={handleVolume}
                  max={100}
                  min={0}
                  step={5}
                  disabled={!soundOn}
                  className="flex-1"
                />
                <Volume2 className="w-3 h-3 text-muted-foreground flex-shrink-0" />
              </div>
              <div className="text-[9px] font-mono text-muted-foreground text-center">
                %{volume}
              </div>
            </div>

            <div className="mt-3 pt-2 border-t border-border">
              <button
                onClick={() => { if (soundOn) soundEngine.multimeterBeep(); }}
                disabled={!soundOn}
                className="w-full py-1.5 rounded bg-secondary text-[9px] font-mono text-muted-foreground hover:text-foreground transition-colors disabled:opacity-30"
              >
                🔊 TEST SESİ
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SoundSettings;
