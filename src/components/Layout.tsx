import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Home, Calendar, MessageCircle, Shield, Settings, Moon } from 'lucide-react';
import { useStore } from '../store/useStore';
import { View } from '../types';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { currentView, setView, lock, isIrritableMode } = useStore();

  const navItems: { id: View; icon: any; label: string }[] = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'tracker', icon: Calendar, label: 'Tracker' },
    { id: 'compass', icon: MessageCircle, label: 'Compass' },
    { id: 'vault', icon: Shield, label: 'Vault' },
    { id: 'settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="min-h-screen bg-base relative flex flex-col">
      {/* Background Blobs */}
      <div className="fixed top-[-10%] left-[-10%] w-[60%] h-[60%] ambiance-blob opacity-30" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-accent/20 blur-3xl rounded-full opacity-20" />
      
      {/* Header */}
      <header className="relative z-40 px-6 py-4 flex justify-between items-center bg-base/80 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <div className="p-2 glass rounded-xl">
            <Moon className="w-6 h-6 text-primary" />
          </div>
          <h1 className="text-2xl font-serif text-ink tracking-tight">Luna</h1>
        </div>
        <button 
          onClick={lock}
          className="p-3 glass rounded-full squishy text-ink/40 hover:text-primary transition-colors"
        >
          <Shield className="w-5 h-5" />
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 relative z-10 px-6 pt-6 max-w-2xl mx-auto w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 pb-[env(safe-area-inset-bottom)] px-6 mb-6">
        <div className="max-w-md mx-auto glass rounded-3xl p-2 flex justify-around items-center shadow-2xl shadow-primary/10">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setView(item.id);
                  navigator.vibrate?.([10]);
                }}
                className={`relative p-4 rounded-2xl squishy transition-all duration-300 ${
                  isActive ? 'text-primary' : 'text-ink/40 hover:text-ink/60'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="nav-active"
                    className="absolute inset-0 bg-primary/10 rounded-2xl"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <Icon className="w-6 h-6 relative z-10" />
                <span className="sr-only">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
