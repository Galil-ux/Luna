import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, Unlock, Delete, Heart } from 'lucide-react';
import { useStore } from '../store/useStore';
import { deriveKeyFromPin, hashPin } from '../services/cryptoService';

export const PinEntry: React.FC = () => {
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
  };

  const handleDelete = () => {
    setPinInput(pin.slice(0, -1));
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] glass backdrop-blur-2xl flex flex-col items-center justify-center p-8"
    >
      <div className="max-w-xs w-full space-y-12 text-center">
        <div className="space-y-4">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Heart className={`w-10 h-10 ${error ? 'text-red-400' : 'text-primary'} transition-colors`} />
          </div>
          <h2 className="text-2xl font-serif text-ink">
            {isSetting ? (firstPin ? 'Confirm PIN' : 'Set Your PIN') : 'Welcome Back'}
          </h2>
          <p className="text-ink/60 text-sm">
            {isSetting ? 'Create a 4-digit PIN to secure your sanctuary.' : 'Enter your PIN to unlock the vault.'}
          </p>
        </div>

        {/* PIN Dots */}
        <div className="flex justify-center gap-4">
          {[0, 1, 2, 3].map((i) => (
            <motion.div
              key={i}
              animate={error ? { x: [0, -10, 10, -10, 10, 0] } : {}}
              className={`w-4 h-4 rounded-full border-2 transition-all duration-300 ${
                pin.length > i ? 'bg-primary border-primary scale-125' : 'border-ink/10'
              }`}
            />
          ))}
        </div>

        {/* Number Pad */}
        <div className="grid grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button
              key={num}
              onClick={() => handleNumber(num.toString())}
              className="w-16 h-16 rounded-full glass flex items-center justify-center text-xl font-medium text-ink squishy hover:bg-primary/10"
            >
              {num}
            </button>
          ))}
          <div />
          <button
            onClick={() => handleNumber('0')}
            className="w-16 h-16 rounded-full glass flex items-center justify-center text-xl font-medium text-ink squishy hover:bg-primary/10"
          >
            0
          </button>
          <button
            onClick={handleDelete}
            className="w-16 h-16 rounded-full flex items-center justify-center text-ink/40 squishy hover:text-red-400"
          >
            <Delete className="w-6 h-6" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};
