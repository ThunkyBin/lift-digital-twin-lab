import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Box, Wrench, AlertTriangle, BookOpen, Gauge, Shield, Cable, Library, Plug } from 'lucide-react';

const navItems = [
  { path: '/', label: 'Ana Sayfa', icon: Box },
  { path: '/simulator', label: 'Simülatör', icon: Gauge },
  { path: '/faults', label: 'Arıza Lab', icon: AlertTriangle },
  { path: '/panel', label: 'Pano Lab', icon: Wrench },
  { path: '/builder', label: 'Pano Kur', icon: Cable },
  { path: '/motor', label: 'Motor Bağlantı', icon: Plug },
  { path: '/encyclopedia', label: 'Ansiklopedi', icon: Library },
  { path: '/inspection', label: 'Denetim', icon: Shield },
  { path: '/learn', label: 'Öğrenme', icon: BookOpen },
];

const Header = () => {
  const location = useLocation();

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

        <nav className="hidden md:flex items-center gap-1">
          {navItems.map(({ path, label, icon: Icon }) => {
            const isActive = location.pathname === path;
            return (
              <Link
                key={path}
                to={path}
                className="relative px-3 py-1.5 text-xs font-medium transition-colors"
              >
                <span className={`flex items-center gap-1.5 ${isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                  <Icon className="w-3.5 h-3.5" />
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

        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-muted-foreground">v1.0 MVP</span>
        </div>
      </div>
    </header>
  );
};

export default Header;
