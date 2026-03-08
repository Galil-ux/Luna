import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, Calendar, MessageCircle, Shield, Heart, ArrowRight } from 'lucide-react';
import { useStore } from '../store/useStore';
import { format } from 'date-fns';

export const Home: React.FC = () => {
  const { setView, cycleEntries } = useStore();

  const lastPeriod = cycleEntries.find(e => e.type === 'period_start');

  return (
    <div className="space-y-8 pb-24">
      <header className="space-y-2">
        <h2 className="text-3xl font-serif text-ink">Good morning, dear.</h2>
        <p className="text-ink/60">How are you feeling today?</p>
      </header>

      {/* Status Card */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass p-8 rounded-[2.5rem] relative overflow-hidden group border-white/60"
        style={{ background: 'var(--status-card-bg)' }}
      >
        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
          <Heart className="w-32 h-32 text-primary" />
        </div>
        
        <div className="space-y-6 relative z-10">
          <div className="space-y-1">
            <p className="text-sm font-medium text-primary uppercase tracking-widest">Current Phase</p>
            <h3 className="text-4xl font-serif text-ink">Follicular</h3>
          </div>

          <div className="flex gap-4">
            <div className="flex-1 p-4 bg-primary/5 rounded-3xl">
              <p className="text-xs text-ink/40 uppercase font-medium">Last Period</p>
              <p className="text-lg font-serif text-ink">
                {lastPeriod ? format(new Date(lastPeriod.date), 'MMM d') : '—'}
              </p>
            </div>
            <div className="flex-1 p-4 bg-primary/5 rounded-3xl">
              <p className="text-xs text-ink/40 uppercase font-medium">Energy</p>
              <p className="text-lg font-serif text-ink">Rising</p>
            </div>
          </div>

          <button 
            onClick={() => setView('tracker')}
            className="w-full py-4 bg-primary text-white rounded-2xl font-medium squishy flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
          >
            Log Symptoms
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </motion.div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-4">
        <button 
          onClick={() => setView('compass')}
          className="glass p-6 rounded-[2rem] text-left space-y-4 squishy group"
        >
          <div className="p-3 bg-primary/10 rounded-2xl w-fit group-hover:bg-primary/20 transition-colors">
            <MessageCircle className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h4 className="font-serif text-lg text-ink">Compass AI</h4>
            <p className="text-xs text-ink/60">Talk to your calm presence.</p>
          </div>
        </button>

        <button 
          onClick={() => setView('vault')}
          className="glass p-6 rounded-[2rem] text-left space-y-4 squishy group"
        >
          <div className="p-3 bg-primary/10 rounded-2xl w-fit group-hover:bg-primary/20 transition-colors">
            <Shield className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h4 className="font-serif text-lg text-ink">The Vault</h4>
            <p className="text-xs text-ink/60">Secure, private journaling.</p>
          </div>
        </button>
      </div>

      {/* Daily Quote */}
      <div className="text-center py-8 px-4">
        <p className="text-lg font-serif italic text-ink/40 leading-relaxed">
          "Your body is a sanctuary. Listen to its whispers before they become shouts."
        </p>
      </div>
    </div>
  );
};
