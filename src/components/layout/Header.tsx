import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Box, Wrench, AlertTriangle, BookOpen, Gauge, Shield, Cable, Library, Plug, HelpCircle, Menu, X } from 'lucide-react';

const navItems = [
  { path: '/', label: 'Ana Sayfa', icon: Box },
  { path: '/simulator', label: 'Simülatör', icon: Gauge },
  { path: '/faults', label: 'Arıza Lab', icon: AlertTriangle },
  { path: '/panel', label: 'Pano Lab', icon: Wrench },
  { path: '/builder', label: 'Pano Kur', icon: Cable },
  { path: '/motor', label: 'Motor', icon: Plug },
  { path: '/tools', label: 'Aletler', icon: Wrench },
  { path: '/troubleshoot', label: 'Sorun Gider', icon: HelpCircle },
  { path: '/encyclopedia', label: 'Ansiklopedi', icon: Library },
  { path: '/inspection', label: 'Denetim', icon: Shield },
  { path: '/learn', label: 'Öğrenme', icon: BookOpen },
];

const Header = () => {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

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

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-0.5">
          {navItems.map(({ path, label, icon: Icon }) => {
            const isActive = location.pathname === path;
            return (
              <Link
                key={path}
                to={path}
                className="relative px-2.5 py-1.5 text-[11px] font-medium transition-colors"
              >
                <span className={`flex items-center gap-1 ${isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                  <Icon className="w-3 h-3" />
                  {label}
                </span>
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute bottom-0 left-2 right-2 h-0.5 bg-primary rounded-full"
                    transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Mobile menu button */}
        <button onClick={() => setMobileOpen(!mobileOpen)} className="lg:hidden w-8 h-8 flex items-center justify-center">
          {mobileOpen ? <X className="w-5 h-5 text-foreground" /> : <Menu className="w-5 h-5 text-foreground" />}
        </button>

        <div className="hidden lg:flex items-center gap-2">
          <span className="text-[10px] font-mono text-muted-foreground">v1.0 MVP</span>
        </div>
      </div>

      {/* Mobile dropdown */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-border bg-background px-4 py-3 grid grid-cols-3 gap-2">
          {navItems.map(({ path, label, icon: Icon }) => {
            const isActive = location.pathname === path;
            return (
              <Link
                key={path}
                to={path}
                onClick={() => setMobileOpen(false)}
                className={`flex flex-col items-center gap-1 px-2 py-2 rounded-lg text-center transition-colors ${
                  isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[10px] font-mono">{label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
};

export default Header;
