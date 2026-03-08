import Header from '@/components/layout/Header';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Gauge, AlertTriangle, Wrench, Shield, BookOpen, ChevronRight, Box, Zap, Cog } from 'lucide-react';
import heroImage from '@/assets/hero-elevator.jpg';
import { elevatorComponents } from '@/data/elevatorComponents';
import { faultScenarios } from '@/data/faultScenarios';
import { inspectionChecklist } from '@/data/inspectionChecklist';
import { elevatorTypes } from '@/data/elevatorTypes';
import { useI18n } from '@/lib/i18n';

const Index = () => {
  const { t } = useI18n();

  const features = [
    { icon: Gauge, title: t('nav.simulator'), desc: t('page.home.subtitle'), link: '/simulator', color: 'text-primary' },
    { icon: AlertTriangle, title: t('nav.faults'), desc: `${faultScenarios.length} ${t('hero.stats.faults').toLowerCase()}`, link: '/faults', color: 'text-safety-yellow' },
    { icon: Wrench, title: t('nav.panel'), desc: t('page.panel.title'), link: '/panel', color: 'text-safety-blue' },
    { icon: Shield, title: t('nav.inspection'), desc: t('page.inspection.title'), link: '/inspection', color: 'text-safety-green' },
    { icon: BookOpen, title: t('page.learn.title'), desc: t('page.learn.subtitle'), link: '/learn', color: 'text-copper' },
  ];

  const stats = [
    { value: `${elevatorComponents.length}`, label: t('hero.stats.components') },
    { value: `${faultScenarios.length}`, label: t('hero.stats.faults') },
    { value: `${inspectionChecklist.length}`, label: t('hero.stats.inspection') },
    { value: `${elevatorTypes.length}`, label: t('hero.stats.types') },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero */}
      <section className="relative pt-14 overflow-hidden">
        <div className="absolute inset-0 pt-14">
          <img src={heroImage} alt={t('page.home.title')} className="w-full h-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/80 to-background" />
        </div>

        <div className="relative max-w-5xl mx-auto px-4 py-24 md:py-36 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 mb-6">
              <Box className="w-3.5 h-3.5 text-primary" />
              <span className="text-xs font-mono text-primary">{t('page.home.title').toUpperCase()}</span>
            </div>

            <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-5 leading-tight">
              {t('page.home.title')}
            </h1>

            <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
              {t('page.home.subtitle')}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to="/simulator"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 transition-opacity"
              >
                <Gauge className="w-4 h-4" />
                {t('hero.cta')}
              </Link>
              <Link
                to="/learn"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-secondary text-secondary-foreground font-medium text-sm hover:bg-secondary/80 transition-colors border border-border"
              >
                <BookOpen className="w-4 h-4" />
                {t('hero.cta2')}
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-border bg-card/50">
        <div className="max-w-5xl mx-auto px-4 py-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.1 }}
              className="text-center"
            >
              <div className="text-3xl font-bold text-primary">{s.value}</div>
              <div className="text-sm text-muted-foreground">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-4 py-16">
        <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-3">
          {features.map((f, i) => (
            <Link
              key={i}
              to={f.link}
              className="industrial-panel p-4 hover:bg-secondary/20 transition-colors group"
            >
              <f.icon className={`w-7 h-7 ${f.color} mb-3`} />
              <div className="text-sm font-semibold text-foreground mb-1.5">{f.title}</div>
              <div className="text-xs text-muted-foreground leading-relaxed">{f.desc}</div>
              <ChevronRight className="w-3.5 h-3.5 text-muted-foreground mt-2 group-hover:text-primary transition-colors" />
            </Link>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-6 text-center">
        <p className="text-[10px] font-mono text-muted-foreground">
          {t('page.home.title').toUpperCase()} • v1.0
        </p>
      </footer>
    </div>
  );
};

export default Index;
