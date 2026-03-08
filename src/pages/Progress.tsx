import Header from '@/components/layout/Header';
import { useProgressStore, MODULES } from '@/store/progressStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Award, CheckCircle2, Circle, RotateCcw, Download, Star } from 'lucide-react';
import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '@/lib/i18n';

const categoryLabels: Record<string, string> = {
  simulation: 'Simülasyon',
  education: 'Eğitim',
  reference: 'Referans',
};

const Progress = () => {
  const { t } = useI18n();
  const { completedModules, completedAt, completeModule, uncompleteModule, getProgress, certificateIssued, certificateDate, userName, issueCertificate, resetAll } = useProgressStore();
  const [certName, setCertName] = useState(userName);
  const [showCert, setShowCert] = useState(false);
  const progress = getProgress();
  const allDone = completedModules.length === MODULES.length;
  const certRef = useRef<HTMLDivElement>(null);

  const grouped = {
    simulation: MODULES.filter(m => m.category === 'simulation'),
    education: MODULES.filter(m => m.category === 'education'),
    reference: MODULES.filter(m => m.category === 'reference'),
  };

  const handleIssueCertificate = () => {
    if (certName.trim()) {
      issueCertificate(certName.trim());
      setShowCert(true);
    }
  };

  const formatDate = (ts: number) => new Date(ts).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="pt-14 max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Trophy className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground">{t('page.progress.title')}</h1>
              <p className="text-xs text-muted-foreground">{completedModules.length}/{MODULES.length} {t('page.progress.subtitle')}</p>
            </div>
          </div>
          <button onClick={resetAll} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors">
            <RotateCcw className="w-3 h-3" /> {t('common.reset')}
          </button>
        </div>

        {/* Progress Bar */}
        <div className="industrial-panel p-4 mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono text-muted-foreground">GENEL İLERLEME</span>
            <span className="text-sm font-bold text-primary">{progress}%</span>
          </div>
          <div className="h-3 bg-secondary rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ background: 'linear-gradient(90deg, hsl(var(--safety-green)), hsl(var(--primary)))' }}
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />
          </div>
          {allDone && !certificateIssued && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 p-3 rounded-lg border border-primary/30 bg-primary/5">
              <p className="text-sm font-medium text-primary mb-2">🎉 Tüm modülleri tamamladınız! Sertifikanızı alın:</p>
              <div className="flex gap-2">
                <input
                  value={certName}
                  onChange={e => setCertName(e.target.value)}
                  placeholder="Adınız Soyadınız"
                  className="flex-1 px-3 py-1.5 rounded bg-input border border-border text-sm text-foreground placeholder:text-muted-foreground"
                />
                <button onClick={handleIssueCertificate} className="px-4 py-1.5 rounded bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors">
                  Sertifika Al
                </button>
              </div>
            </motion.div>
          )}
          {certificateIssued && (
            <div className="mt-3 flex items-center gap-2">
              <Award className="w-4 h-4 text-primary" />
              <span className="text-xs text-muted-foreground">Sertifika verildi: {formatDate(certificateDate!)}</span>
              <button onClick={() => setShowCert(true)} className="text-xs text-primary hover:underline ml-auto">Görüntüle</button>
            </div>
          )}
        </div>

        {/* Badges */}
        <div className="mb-6">
          <h2 className="text-xs font-mono font-bold text-muted-foreground mb-3">KAZANILAN ROZETLER</h2>
          <div className="flex flex-wrap gap-2">
            {MODULES.map(m => {
              const done = completedModules.includes(m.id);
              return (
                <motion.div
                  key={m.id}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-all ${
                    done ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border bg-secondary/30 text-muted-foreground opacity-50'
                  }`}
                  whileHover={{ scale: 1.05 }}
                >
                  <span>{m.badgeIcon}</span>
                  <span>{m.badge}</span>
                  {done && <Star className="w-3 h-3 fill-primary text-primary" />}
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Module List by Category */}
        {(['simulation', 'education', 'reference'] as const).map(cat => (
          <div key={cat} className="mb-6">
            <h2 className="text-xs font-mono font-bold text-muted-foreground mb-3">{categoryLabels[cat].toUpperCase()}</h2>
            <div className="grid gap-2">
              {grouped[cat].map(m => {
                const done = completedModules.includes(m.id);
                return (
                  <div key={m.id} className="industrial-panel flex items-center gap-3 px-4 py-3">
                    <button
                      onClick={() => done ? uncompleteModule(m.id) : completeModule(m.id)}
                      className="flex-shrink-0"
                    >
                      {done ? (
                        <CheckCircle2 className="w-5 h-5 text-safety-green" />
                      ) : (
                        <Circle className="w-5 h-5 text-muted-foreground hover:text-foreground transition-colors" />
                      )}
                    </button>
                    <div className="flex-1">
                      <div className={`text-sm font-medium ${done ? 'text-foreground' : 'text-muted-foreground'}`}>{m.title}</div>
                      <div className="text-[11px] text-muted-foreground">{m.description}</div>
                    </div>
                    <span className="text-lg">{m.badgeIcon}</span>
                    {done && completedAt[m.id] && (
                      <span className="text-[10px] font-mono text-muted-foreground">{formatDate(completedAt[m.id])}</span>
                    )}
                    <Link to={m.path} className="text-xs text-primary hover:underline">Git →</Link>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Certificate Modal */}
      <AnimatePresence>
        {showCert && certificateIssued && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
            onClick={() => setShowCert(false)}
          >
            <motion.div
              ref={certRef}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="w-full max-w-2xl bg-gradient-to-br from-[hsl(38,30%,15%)] to-[hsl(220,14%,13%)] rounded-xl border-2 border-primary/40 p-8 md:p-12 text-center relative overflow-hidden"
            >
              {/* Decorative corners */}
              <div className="absolute top-3 left-3 w-8 h-8 border-t-2 border-l-2 border-primary/50 rounded-tl-lg" />
              <div className="absolute top-3 right-3 w-8 h-8 border-t-2 border-r-2 border-primary/50 rounded-tr-lg" />
              <div className="absolute bottom-3 left-3 w-8 h-8 border-b-2 border-l-2 border-primary/50 rounded-bl-lg" />
              <div className="absolute bottom-3 right-3 w-8 h-8 border-b-2 border-r-2 border-primary/50 rounded-br-lg" />

              <Award className="w-12 h-12 text-primary mx-auto mb-4" />
              <div className="text-[10px] font-mono tracking-[0.3em] text-muted-foreground mb-2">BAŞARI SERTİFİKASI</div>
              <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-1">Asansör Dijital İkiz</h2>
              <p className="text-xs text-muted-foreground mb-6">Eğitim Programı Tamamlama Belgesi</p>

              <div className="w-16 h-px bg-primary/40 mx-auto mb-6" />

              <p className="text-sm text-muted-foreground mb-2">Bu belge</p>
              <p className="text-xl font-bold text-primary mb-2">{userName}</p>
              <p className="text-sm text-muted-foreground mb-6">
                adlı katılımcının {MODULES.length} modülden oluşan Asansör Dijital İkiz
                eğitim programını başarıyla tamamladığını belgeler.
              </p>

              <div className="flex justify-center gap-6 mb-6">
                {['🏗️', '🔍', '🎛️', '⚡', '📐', '🛠️'].map((e, i) => (
                  <span key={i} className="text-2xl opacity-60">{e}</span>
                ))}
              </div>

              <div className="text-[10px] font-mono text-muted-foreground">
                Tarih: {formatDate(certificateDate!)} • Sertifika No: ADIZ-{String(certificateDate!).slice(-6)}
              </div>

              <button onClick={() => setShowCert(false)} className="mt-6 px-4 py-2 rounded bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors">
                Kapat
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Progress;
