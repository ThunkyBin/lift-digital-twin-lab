import { useProgressStore } from '@/store/progressStore';
import { CheckCircle2, Circle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { useI18n } from '@/lib/i18n';

interface Props {
  moduleId: string;
}

const ModuleCompleteButton = ({ moduleId }: Props) => {
  const { isCompleted, completeModule } = useProgressStore();
  const { t } = useI18n();
  const done = isCompleted(moduleId);
  const [showToast, setShowToast] = useState(false);

  const handleComplete = () => {
    if (!done) {
      completeModule(moduleId);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2500);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={handleComplete}
        disabled={done}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
          done
            ? 'bg-safety-green/10 text-safety-green cursor-default'
            : 'bg-primary/10 text-primary hover:bg-primary/20 active:scale-95'
        }`}
      >
        {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
        {done ? t('common.completed') : t('common.completeModule')}
      </button>

      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute bottom-full left-0 mb-2 px-3 py-2 rounded-lg bg-safety-green/20 border border-safety-green/30 text-safety-green text-xs font-medium whitespace-nowrap"
          >
            {t('common.badgeEarned')}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ModuleCompleteButton;
