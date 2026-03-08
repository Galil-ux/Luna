import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, Plus, Trash2, Info, Sparkles, X, ChevronDown } from 'lucide-react';
import { format, differenceInDays, addDays, parseISO } from 'date-fns';
import { useStore } from '../store/useStore';
import { CycleEntry } from '../types';

export const CycleTracker: React.FC = () => {
  const { cycleEntries, addCycleEntry, removeCycleEntry, setIrritableMode } = useStore();
  const [showAdd, setShowAdd] = useState(false);
  const [newEntry, setNewEntry] = useState<Partial<CycleEntry>>({
    date: format(new Date(), 'yyyy-MM-dd'),
    type: 'period_start',
    symptoms: [],
    mood: 'Neutral'
  });

  const predictions = useMemo(() => {
    const starts = cycleEntries
      .filter(e => e.type === 'period_start')
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    if (starts.length < 1) {
      return {
        averageCycle: 28,
        nextPeriod: null,
        isEstimated: true,
        phase: 'unknown',
        daysToNext: 0
      };
    }

    const lastStart = parseISO(starts[starts.length - 1].date);
    const today = new Date();
    const daysSinceStart = differenceInDays(today, lastStart);

    let averageCycle = 28;
    if (starts.length >= 2) {
      let totalDays = 0;
      for (let i = 1; i < starts.length; i++) {
        totalDays += differenceInDays(parseISO(starts[i].date), parseISO(starts[i-1].date));
      }
      averageCycle = Math.round(totalDays / (starts.length - 1));
    }

    const nextPeriod = addDays(lastStart, averageCycle);
    const daysToNext = differenceInDays(nextPeriod, today);

    // Phase Logic (Simplified)
    let phase = 'Follicular';
    if (daysSinceStart < 5) phase = 'Menstrual';
    else if (daysSinceStart >= 12 && daysSinceStart <= 16) phase = 'Ovulatory';
    else if (daysSinceStart > 16) phase = 'Luteal';

    return {
      averageCycle,
      nextPeriod,
      isEstimated: starts.length < 2,
      phase,
      daysToNext
    };
  }, [cycleEntries]);

  const weatherReport = useMemo(() => {
    switch (predictions.phase) {
      case 'Menstrual':
        return {
          title: 'Gentle Rain',
          description: 'Your body is shedding and renewing. Energy might be low. Prioritize rest and warmth.',
          icon: '🌧️'
        };
      case 'Follicular':
        return {
          title: 'Rising Sun',
          description: 'Estrogen is climbing. You might feel a surge of creativity and social energy.',
          icon: '☀️'
        };
      case 'Ovulatory':
        return {
          title: 'High Noon',
          description: 'Peak energy and confidence. A great time for big projects or social gatherings.',
          icon: '✨'
        };
      case 'Luteal':
        return {
          title: 'Autumn Breeze',
          description: 'Progesterone is dominant. You might feel more introspective or sensitive. Be kind to yourself.',
          icon: '🍂'
        };
      default:
        return {
          title: 'Clear Skies',
          description: 'Log your first period to see your hormonal weather report.',
          icon: '☁️'
        };
    }
  }, [predictions.phase]);

  const handleAdd = () => {
    if (!newEntry.date) return;
    
    const entry: CycleEntry = {
      id: crypto.randomUUID(),
      date: newEntry.date,
      type: newEntry.type as any,
      symptoms: newEntry.symptoms || [],
      mood: newEntry.mood || 'Neutral'
    };

    // Irritability Mode Detection
    if (entry.mood === 'High Irritability' || entry.symptoms.includes('⚡ Irritability')) {
      setIrritableMode(true);
    } else {
      setIrritableMode(false);
    }

    addCycleEntry(entry);
    setShowAdd(false);
    navigator.vibrate?.([15]);
  };

  const symptomsList = ['🌸 Cramps', '☁️ Bloating', '⚡ Irritability', '🍫 Cravings', '😴 Fatigue', '🧠 Brain Fog'];
  const moods = ['Neutral', 'Happy', 'Calm', 'Anxious', 'High Irritability', 'Sad'];

  return (
    <div className="space-y-6 pb-24">
      <header className="space-y-2">
        <h2 className="text-2xl font-serif text-ink">Your Rhythm</h2>
        <p className="text-ink/60">Understanding your body's natural flow.</p>
      </header>

      {/* Prediction Card */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass p-6 rounded-3xl space-y-4 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Sparkles className="w-24 h-24 text-primary" />
        </div>
        
        <div className="flex justify-between items-start">
          <div>
            <p className="text-sm font-medium text-primary uppercase tracking-wider">Next Cycle</p>
            <h3 className="text-4xl font-serif text-ink mt-1">
              {predictions.nextPeriod ? format(predictions.nextPeriod, 'MMM d') : '—'}
            </h3>
          </div>
          <div className="text-right">
            <p className="text-sm text-ink/60">Avg. Cycle</p>
            <p className="text-lg font-medium text-ink">{predictions.averageCycle} days</p>
          </div>
        </div>

        {predictions.isEstimated && (
          <div className="flex items-center gap-2 text-xs bg-primary/10 text-primary p-2 rounded-xl">
            <Info className="w-4 h-4" />
            <span>Getting to know your rhythm. This is an estimate.</span>
          </div>
        )}
      </motion.div>

      {/* Hormonal Weather Report */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="luna-card p-6 rounded-[2.5rem] flex items-center gap-6"
      >
        <div className="text-4xl">{weatherReport.icon}</div>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h4 className="font-serif text-lg text-ink">{weatherReport.title}</h4>
            <span className="text-[10px] font-black uppercase tracking-widest text-primary bg-primary/10 px-2 py-0.5 rounded-full">
              {predictions.phase}
            </span>
          </div>
          <p className="text-sm text-ink/60 leading-relaxed">{weatherReport.description}</p>
        </div>
      </motion.div>

      {/* Quick Add */}
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-serif text-ink">History</h3>
        <button 
          onClick={() => setShowAdd(true)}
          className="p-2 bg-primary text-white rounded-full squishy shadow-lg shadow-primary/20"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>

      {/* Entries List */}
      <div className="space-y-4">
        {cycleEntries.length === 0 ? (
          <div className="text-center py-12 glass rounded-3xl border-dashed">
            <Calendar className="w-12 h-12 text-ink/20 mx-auto mb-4" />
            <p className="text-ink/40">No entries yet. Start tracking your flow.</p>
          </div>
        ) : (
          cycleEntries.map((entry) => (
            <motion.div 
              layout
              key={entry.id}
              className="glass p-4 rounded-2xl flex justify-between items-center"
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                  entry.type === 'period_start' ? 'bg-red-500/10 text-red-500' : 'bg-blue-500/10 text-blue-500'
                }`}>
                  <Calendar className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-medium text-ink">{format(parseISO(entry.date), 'MMMM d, yyyy')}</p>
                  <p className="text-sm text-ink/60">
                    {entry.type === 'period_start' ? 'Period Started' : 'Period Ended'} • {entry.mood}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => removeCycleEntry(entry.id)}
                className="p-2 text-ink/20 hover:text-red-400 transition-colors"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </motion.div>
          ))
        )}
      </div>

      {/* Bottom Sheet Modal */}
      <AnimatePresence>
        {showAdd && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAdd(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60]"
            />
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="bottom-sheet p-8 space-y-8 z-[70] max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-center">
                <div className="w-12 h-1.5 bg-ink/10 rounded-full mb-4" />
              </div>
              
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-serif text-ink">Log Your Flow</h3>
                <button onClick={() => setShowAdd(false)} className="p-2 glass rounded-full">
                  <X className="w-5 h-5 text-ink/40" />
                </button>
              </div>

              <div className="space-y-6">
                <div className="space-y-3">
                  <label className="text-xs font-medium text-ink/40 uppercase tracking-widest">Date</label>
                  <input 
                    type="date" 
                    value={newEntry.date}
                    onChange={e => setNewEntry(prev => ({ ...prev, date: e.target.value }))}
                    className="w-full p-5 glass rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 text-ink"
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-xs font-medium text-ink/40 uppercase tracking-widest">Cycle Event</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button 
                      onClick={() => setNewEntry(prev => ({ ...prev, type: 'period_start' }))}
                      className={`p-4 rounded-2xl text-sm font-medium transition-all squishy ${
                        newEntry.type === 'period_start' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'glass text-ink/60'
                      }`}
                    >
                      Period Started
                    </button>
                    <button 
                      onClick={() => setNewEntry(prev => ({ ...prev, type: 'period_end' }))}
                      className={`p-4 rounded-2xl text-sm font-medium transition-all squishy ${
                        newEntry.type === 'period_end' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'glass text-ink/60'
                      }`}
                    >
                      Period Ended
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-xs font-medium text-ink/40 uppercase tracking-widest">Mood</label>
                  <div className="flex flex-wrap gap-2">
                    {moods.map(m => (
                      <button 
                        key={m}
                        onClick={() => {
                          setNewEntry(prev => ({ ...prev, mood: m }));
                          navigator.vibrate?.([5]);
                        }}
                        className={`px-4 py-3 rounded-2xl text-sm font-medium transition-all squishy ${
                          newEntry.mood === m ? 'bg-primary/20 text-primary border-primary/20' : 'glass text-ink/60'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-xs font-medium text-ink/40 uppercase tracking-widest">Symptoms</label>
                  <div className="flex flex-wrap gap-2">
                    {symptomsList.map(s => (
                      <button 
                        key={s}
                        onClick={() => {
                          const symptoms = newEntry.symptoms || [];
                          setNewEntry(prev => ({
                            ...prev,
                            symptoms: symptoms.includes(s) ? symptoms.filter(x => x !== s) : [...symptoms, s]
                          }));
                          navigator.vibrate?.([5]);
                        }}
                        className={`px-4 py-3 rounded-2xl text-sm font-medium transition-all squishy ${
                          newEntry.symptoms?.includes(s) ? 'bg-primary/20 text-primary border-primary/20' : 'glass text-ink/60'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button 
                onClick={handleAdd}
                className="w-full py-5 bg-primary text-white rounded-[2rem] font-medium squishy shadow-xl shadow-primary/20 text-lg"
              >
                Save to Sanctuary
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
