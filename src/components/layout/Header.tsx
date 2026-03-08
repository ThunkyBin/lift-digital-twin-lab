import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Box, Wrench, AlertTriangle, BookOpen, Gauge, Shield, Cable, Library, Plug, HelpCircle, Menu, X, Zap, Eye, Trophy, FileText } from 'lucide-react';
import { useProgressStore } from '@/store/progressStore';
import { useI18n } from '@/lib/i18n';
import LanguageSelector from '@/components/LanguageSelector';
import GlobalSearch from '@/components/GlobalSearch';

const navGroupsDef = [
  {
    labelKey: 'nav.simulation',
    items: [
      { path: '/', labelKey: 'nav.home', icon: Box },
      { path: '/simulator', labelKey: 'nav.simulator', icon: Gauge },
      { path: '/faults', labelKey: 'nav.faults', icon: AlertTriangle },
      { path: '/panel', labelKey: 'nav.panel', icon: Wrench },
    ],
  },
  {
    labelKey: 'nav.education',
    items: [
      { path: '/builder', labelKey: 'nav.builder', icon: Cable },
      { path: '/motor', labelKey: 'nav.motor', icon: Plug },
      { path: '/electrical', labelKey: 'nav.electrical', icon: Zap },
      { path: '/schematics', labelKey: 'nav.schematics', icon: Eye },
    ],
  },
  {
    labelKey: 'nav.reference',
    items: [
      { path: '/tools', labelKey: 'nav.tools', icon: Wrench },
      { path: '/troubleshoot', labelKey: 'nav.troubleshoot', icon: HelpCircle },
      { path: '/encyclopedia', labelKey: 'nav.encyclopedia', icon: Library },
      { path: '/inspection', labelKey: 'nav.inspection', icon: Shield },
      { path: '/cards', labelKey: 'nav.cards', icon: FileText },
    ],
  },
];

const ProgressBadge = () => {
  const progress = useProgressStore(s => s.getProgress());
  return (
    <Link to="/progress" className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-primary/10 hover:bg-primary/20 transition-colors">
      <Trophy className="w-3.5 h-3.5 text-primary" />
      <div className="w-12 h-1.5 bg-secondary rounded-full overflow-hidden">
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progress}%` }} />
      </div>
      <span className="text-[10px] font-mono text-primary">{progress}%</span>
    </Link>
  );
};

const Header = () => {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { t } = useI18n();

  const allItems = navGroupsDef.flatMap(g => g.items);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="flex items-center justify-between h-14 px-4 max-w-[1800px] mx-auto">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded bg-primary flex items-center justify-center">
            <Box className="w-4.5 h-4.5 text-primary-foreground" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold tracking-tight text-foreground leading-none">ASANSÖR</span>
            <span className="text-[10px] font-mono text-primary tracking-widest">DİJİTAL İKİZ</span>
          </div>
        </Link>

        {/* Desktop nav - grouped */}
        <nav className="hidden xl:flex items-center gap-0.5">
          {navGroupsDef.map((group, gi) => (
            <div key={group.labelKey} className="flex items-center">
              {gi > 0 && <div className="w-px h-5 bg-border mx-1.5" />}
              {group.items.map(({ path, labelKey, icon: Icon }) => {
                const isActive = location.pathname === path;
                return (
                  <Link key={path} to={path} className="relative px-2 py-1.5 text-[11px] font-medium transition-colors">
                    <span className={`flex items-center gap-1 ${isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                      <Icon className="w-3 h-3" />
                      {t(labelKey)}
                    </span>
                    {isActive && (
                      <motion.div layoutId="nav-indicator" className="absolute bottom-0 left-1 right-1 h-0.5 bg-primary rounded-full"
                        transition={{ type: 'spring', stiffness: 500, damping: 35 }} />
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Tablet nav - compact */}
        <nav className="hidden lg:flex xl:hidden items-center gap-0.5">
          {allItems.map(({ path, labelKey, icon: Icon }) => {
            const isActive = location.pathname === path;
            return (
              <Link key={path} to={path} className="relative px-1.5 py-1.5 text-[10px] font-medium transition-colors">
                <span className={`flex items-center gap-0.5 ${isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                  <Icon className="w-3 h-3" />
                  {t(labelKey)}
                </span>
                {isActive && (
                  <motion.div layoutId="nav-indicator-sm" className="absolute bottom-0 left-1 right-1 h-0.5 bg-primary rounded-full"
                    transition={{ type: 'spring', stiffness: 500, damping: 35 }} />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <GlobalSearch />
          <LanguageSelector />
          <ProgressBadge />
          <span className="hidden lg:block text-[10px] font-mono text-muted-foreground">v1.0</span>
          <button onClick={() => setMobileOpen(!mobileOpen)} className="lg:hidden w-8 h-8 flex items-center justify-center">
            {mobileOpen ? <X className="w-5 h-5 text-foreground" /> : <Menu className="w-5 h-5 text-foreground" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-border bg-background px-4 py-3 space-y-3">
          {navGroupsDef.map(group => (
            <div key={group.labelKey}>
              <div className="text-[9px] font-mono font-bold text-muted-foreground mb-1.5 px-1">{t(group.labelKey).toUpperCase()}</div>
              <div className="grid grid-cols-4 gap-1.5">
                {group.items.map(({ path, labelKey, icon: Icon }) => {
                  const isActive = location.pathname === path;
                  return (
                    <Link key={path} to={path} onClick={() => setMobileOpen(false)}
                      className={`flex flex-col items-center gap-1 px-2 py-2 rounded-lg text-center transition-colors ${
                        isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground'
                      }`}>
                      <Icon className="w-4 h-4" />
                      <span className="text-[9px] font-mono leading-tight">{t(labelKey)}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </header>
  );
};

export default Header;
