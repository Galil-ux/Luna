import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Heart, Delete } from 'lucide-react';
import { useStore } from '../store/useStore';
import { deriveKeyFromPin, hashPin } from '../services/cryptoService';

export const LockScreen: React.FC = () => {
  const { hasPin, pinHash, setPin, unlock } = useStore();
  const [pin, setPinInput] = useState('');
  const [error, setError] = useState(false);
  const [isSetting, setIsSetting] = useState(!hasPin);
  const [firstPin, setFirstPin] = useState('');

  const handleNumber = (num: string) => {
    if (pin.length < 4) {
      const newPin = pin + num;
      setPinInput(newPin);
      setError(false);
      
      if (newPin.length === 4) {
        handleComplete(newPin);
      }
    }
  };

  const handleComplete = async (finalPin: string) => {
    try {
      if (isSetting) {
        if (!firstPin) {
          setFirstPin(finalPin);
          setPinInput('');
        } else {
          if (finalPin === firstPin) {
            const hash = await hashPin(finalPin);
            setPin(hash);
            const key = await deriveKeyFromPin(finalPin);
            unlock(key);
          } else {
            setError(true);
            setPinInput('');
            setFirstPin('');
            navigator.vibrate?.([50, 50, 50]);
          }
        }
      } else {
        const hash = await hashPin(finalPin);
        if (hash === pinHash) {
          const key = await deriveKeyFromPin(finalPin);
          unlock(key);
        } else {
          setError(true);
          setPinInput('');
          navigator.vibrate?.([50, 50, 50]);
        }
      }
    } catch (e) {
      console.error('Auth error', e);
      setError(true);
    }
  };

  const handleDelete = () => {
    setPinInput(pin.slice(0, -1));
  };

  return (
    <div className="fixed inset-0 bg-base flex flex-col items-center justify-center p-8 z-50 overflow-hidden">
      {/* Background Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/20 blur-[120px] rounded-full animate-float" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-accent/20 blur-[120px] rounded-full animate-float" style={{ animationDelay: '-2s' }} />

      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-xs w-full space-y-12 text-center relative z-10"
      >
        <div className="space-y-4">
          <motion.div 
            animate={error ? { x: [0, -10, 10, -10, 10, 0] } : {}}
            className="w-24 h-24 bg-surface-soft backdrop-blur-xl rounded-[2.5rem] shadow-soft flex items-center justify-center mx-auto mb-6 border border-white/10"
          >
            <Heart className={`w-12 h-12 ${error ? 'text-red-400' : 'text-primary'} transition-colors fill-current opacity-80`} />
          </motion.div>
          <h2 className="text-3xl font-serif text-ink tracking-tight">
            {isSetting ? (firstPin ? 'Confirm PIN' : 'Set Your PIN') : 'Welcome Back'}
          </h2>
          <p className="text-ink/60 text-sm font-medium">
            {isSetting ? 'Create a 4-digit PIN to secure your sanctuary.' : 'Enter your PIN to unlock the sanctuary.'}
          </p>
        </div>

        {/* PIN Dots */}
        <div className="flex justify-center gap-6">
          {[0, 1, 2, 3].map((i) => (
            <motion.div
              key={i}
              animate={pin.length > i ? { scale: [1, 1.2, 1] } : {}}
              className={`w-4 h-4 rounded-full border-2 transition-all duration-300 ${
                pin.length > i ? 'bg-primary border-primary' : 'border-ink/10'
              }`}
            />
          ))}
        </div>

        {/* Number Pad */}
        <div className="grid grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button
              key={num}
              onClick={() => {
                handleNumber(num.toString());
                navigator.vibrate?.([5]);
              }}
              className="w-16 h-16 rounded-full glass-soft flex items-center justify-center text-2xl font-medium text-ink squishy active:scale-90"
            >
              {num}
            </button>
          ))}
          <div />
          <button
            onClick={() => {
              handleNumber('0');
              navigator.vibrate?.([5]);
            }}
            className="w-16 h-16 rounded-full glass-soft flex items-center justify-center text-2xl font-medium text-ink squishy active:scale-90"
          >
            0
          </button>
          <button
            onClick={() => {
              handleDelete();
              navigator.vibrate?.([5]);
            }}
            className="w-16 h-16 rounded-full flex items-center justify-center text-ink/20 squishy active:scale-90 hover:text-red-400 transition-colors"
          >
            <Delete className="w-8 h-8" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};
