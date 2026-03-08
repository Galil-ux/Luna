import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Sparkles, User, Heart, Wind } from 'lucide-react';
import { getCompassResponse } from '../services/geminiService';
import { useStore } from '../store/useStore';

interface Message {
  role: 'user' | 'model';
  text: string;
}

export const CompassAI: React.FC = () => {
  const { isIrritableMode, cycleEntries } = useStore();
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: 'Hello, dear. I am Compass. I am here to sit with you, listen, and offer a bit of warmth. How are you feeling in your body and heart today?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streamingText]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      // Artificial "Thoughtful Pause"
      await new Promise(r => setTimeout(r, 500));

      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      // Generate cycle context
      const lastEntry = cycleEntries[0];
      let cycleContext = '';
      if (lastEntry) {
        cycleContext = `The user's last log was on ${lastEntry.date}. Mood: ${lastEntry.mood}. Symptoms: ${lastEntry.symptoms.join(', ')}.`;
        if (lastEntry.mood === 'High Irritability' || lastEntry.symptoms.includes('🌸 Cramps')) {
          cycleContext += " They might be feeling physically heavy or emotionally sensitive today.";
        }
      }

      const response = await getCompassResponse(userMessage, history, isIrritableMode, cycleContext);
      
      // Safety Check
      const crisisKeywords = ['hurt myself', 'suicide', 'end it all', 'kill myself', 'self-harm'];
      const isCrisis = crisisKeywords.some(k => userMessage.toLowerCase().includes(k));

      if (isCrisis) {
        setMessages(prev => [...prev, { 
          role: 'model', 
          text: "I hear that you're in a lot of pain right now. Please know that you're not alone, and there are people who want to support you. You can reach out to the National Suicide Prevention Lifeline at 988 or text HOME to 741741 to connect with the Crisis Text Line. Your life has immense value, and I'm here to sit with you, but these resources can offer the specialized help you deserve." 
        }]);
        setIsLoading(false);
        return;
      }

      // Simulate streaming
      let current = '';
      const words = response.split(' ');
      for (let i = 0; i < words.length; i++) {
        current += (i === 0 ? '' : ' ') + words[i];
        setStreamingText(current);
        await new Promise(r => setTimeout(r, 30 + Math.random() * 40));
      }

      setMessages(prev => [...prev, { role: 'model', text: response }]);
      setStreamingText('');
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', text: "I'm taking a quiet moment. Let's try again in a few seconds." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen max-w-2xl mx-auto">
      <header className="flex items-center gap-3 mb-6">
        <div className="p-3 glass rounded-2xl">
          <Heart className="w-6 h-6 text-primary animate-pulse" />
        </div>
        <div>
          <h2 className="text-xl font-serif text-ink">Compass</h2>
          <p className="text-xs text-ink/40 uppercase tracking-widest">A calm presence</p>
        </div>
        {isIrritableMode && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="ml-auto flex items-center gap-2 px-3 py-1.5 bg-blue-500/10 text-blue-400 rounded-full text-xs font-medium"
          >
            <Wind className="w-3 h-3" />
            Breathing Mode Active
          </motion.div>
        )}
      </header>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto space-y-6 pr-2 scrollbar-hide"
      >
        {messages.map((m, i) => (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            key={i}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[85%] p-5 rounded-[2rem] ${
              m.role === 'user' 
                ? 'bg-primary text-white rounded-tr-none shadow-lg shadow-primary/10' 
                : 'glass text-ink rounded-tl-none'
            }`}>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{m.text}</p>
            </div>
          </motion.div>
        ))}
        
        {streamingText && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
          >
            <div className="max-w-[85%] p-5 glass text-ink rounded-[2rem] rounded-tl-none">
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{streamingText}</p>
            </div>
          </motion.div>
        )}

        {isLoading && !streamingText && (
          <div className="flex justify-start">
            <div className="relative">
              <motion.div 
                animate={{ 
                  scale: [1, 1.2, 1],
                  opacity: [0.3, 0.6, 0.3]
                }}
                transition={{ 
                  duration: 3, 
                  repeat: Infinity, 
                  ease: "easeInOut" 
                }}
                className="w-16 h-16 bg-accent/20 rounded-full blur-xl"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex gap-1">
                  <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 bg-accent/40 rounded-full" />
                  <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 bg-accent/40 rounded-full" />
                  <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 bg-accent/40 rounded-full" />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <form 
        onSubmit={handleSend}
        className="mt-6 relative"
      >
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Share what's on your mind..."
          className="w-full p-6 pr-16 glass rounded-[2rem] focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="absolute right-3 top-3 bottom-3 px-5 bg-primary text-white rounded-2xl squishy disabled:opacity-50 disabled:scale-100 shadow-lg shadow-primary/20"
        >
          <Send className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
};
