import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Moon, WifiOff } from 'lucide-react';
import { authenticateAnonymously, subscribeToAuthChanges } from '../services/firebaseService';
import { useStore } from '../store/useStore';
import { AuthScreen } from './AuthScreen';

interface FirebaseGuardProps {
  children: React.ReactNode;
}

export const FirebaseGuard: React.FC<FirebaseGuardProps> = ({ children }) => {
  const [isAligning, setIsAligning] = useState(true);
  const [showAuth, setShowAuth] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { setUser, user } = useStore();

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    const initFirebase = async () => {
      try {
        if (!import.meta.env.VITE_FIREBASE_API_KEY) {
          console.warn("Firebase config missing. Running in simulation mode.");
          await new Promise(r => setTimeout(r, 1500));
          setIsAligning(false);
          setShowAuth(true);
          return;
        }

        // Subscribe to real auth changes
        unsubscribe = subscribeToAuthChanges((firebaseUser) => {
          if (firebaseUser) {
            setUser({ 
              uid: firebaseUser.uid, 
              email: firebaseUser.email || undefined,
              emailVerified: firebaseUser.emailVerified
            });
            
            if (firebaseUser.emailVerified) {
              setShowAuth(false);
            } else {
              setShowAuth(true);
            }
          } else {
            setUser(null);
            setShowAuth(true);
          }
          setIsAligning(false);
        });
      } catch (err: any) {
        console.error("Firebase alignment failed:", err);
        setError("Luna is resting. Please check your connection.");
        setIsAligning(false);
      }
    };

    initFirebase();
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const handleAuthSuccess = (email: string, recoveryPhrase?: string, emailVerified?: boolean) => {
    setShowAuth(false);
    setUser({ 
      uid: user?.uid || 'simulated-uid', 
      email, 
      emailVerified: emailVerified ?? false, 
      recoveryPhrase 
    } as any);
  };

  if (error) {
    return (
      <div className="fixed inset-0 bg-base flex flex-col items-center justify-center p-8 text-center">
        <div className="glass p-8 rounded-[2.5rem] space-y-6 max-w-xs">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
            <WifiOff className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-2xl font-serif text-ink">Connection Lost</h2>
          <p className="text-ink/60 text-sm">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="w-full py-4 bg-primary text-white rounded-2xl font-medium squishy"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      {isAligning ? (
        <motion.div
          key="aligning"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-base flex flex-col items-center justify-center z-[100]"
        >
          <div className="relative">
            <div className="absolute inset-0 ambiance-blob scale-150 opacity-50" />
            <motion.div
              animate={{ 
                rotate: 360,
                scale: [1, 1.1, 1]
              }}
              transition={{ 
                rotate: { duration: 10, repeat: Infinity, ease: "linear" },
                scale: { duration: 2, repeat: Infinity, ease: "easeInOut" }
              }}
              className="relative glass p-8 rounded-full"
            >
              <Moon className="w-16 h-16 text-primary" />
            </motion.div>
          </div>
          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-8 text-ink/40 font-serif text-lg tracking-widest uppercase"
          >
            Aligning...
          </motion.p>
        </motion.div>
      ) : showAuth ? (
        <AuthScreen key="auth" onSuccess={handleAuthSuccess} />
      ) : (
        <motion.div
          key="content"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="h-full"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
