import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Lock, ArrowRight, AlertCircle, ShieldCheck, RefreshCw, Delete } from 'lucide-react';
import { signUp, signIn, resendVerification, checkVerificationStatus } from '../services/firebaseService';
import { useStore } from '../store/useStore';
import { hashPin, deriveKeyFromPin } from '../services/cryptoService';

interface AuthScreenProps {
  onSuccess: (email: string, recoveryPhrase?: string, emailVerified?: boolean) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onSuccess }) => {
  const [isRegistering, setIsRegistering] = useState(true);
  const [step, setStep] = useState<'auth' | 'verification' | 'set-pin' | 'confirm-pin' | 'recovery'>('auth');
  const [recoveryPhrase, setRecoveryPhrase] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [hasSaved, setHasSaved] = useState(false);
  
  const [firstPin, setFirstPin] = useState('');
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState(false);

  const words = ["moon", "star", "calm", "peace", "soul", "light", "dream", "pure", "soft", "glow", "deep", "blue", "rose", "wind", "rain", "snow", "leaf", "tree", "bird", "song"];
  
  const generatePhrase = () => {
    return Array.from({ length: 12 }, () => words[Math.floor(Math.random() * words.length)]).join(" ");
  };

  const validateRealEmail = (email: string): string | null => {
    // Requires: user @ domain . extension (min 2 chars)
    const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!regex.test(email)) return "Please enter a real email so we can secure your data.";
    
    // Block common disposable domains
    const disposable = ['test.com', 'example.com', 'mailinator.com', 'temp.com', 'tempmail.com', '10minutemail.com'];
    if (disposable.some(d => email.endsWith(d))) return "Please use a permanent email for your safety.";
    
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const error = validateRealEmail(email);
    if (error) {
      setEmailError(error);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 4000);
      if (window.navigator.vibrate) window.navigator.vibrate(50);
      return;
    }

    if (password.length < 6) {
      setEmailError("Your sanctuary key must be at least 6 characters.");
      return;
    }
    
    setIsLoading(true);
    try {
      // Simulation Bypass
      if (!import.meta.env.VITE_FIREBASE_API_KEY) {
        await new Promise(r => setTimeout(r, 1000));
        if (isRegistering) {
          setStep('set-pin');
        } else {
          onSuccess(email, undefined, true);
        }
        return;
      }

      if (isRegistering) {
        await signUp(email, password);
        setStep('set-pin');
      } else {
        const user = await signIn(email, password);
        if (!user.emailVerified) {
          setStep('verification');
        } else {
          onSuccess(email, undefined, true);
        }
      }
    } catch (err: any) {
      console.error("Auth failed", err);
      setEmailError(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckVerification = async () => {
    setIsVerifying(true);
    try {
      // Simulation Bypass
      if (!import.meta.env.VITE_FIREBASE_API_KEY) {
        await new Promise(r => setTimeout(r, 1000));
        onSuccess(email, recoveryPhrase, true);
        return;
      }

      const isVerified = await checkVerificationStatus();
      if (isVerified) {
        onSuccess(email, recoveryPhrase, true);
      } else {
        setEmailError("Your sanctuary is still awaiting verification.");
        setShowToast(true);
        setTimeout(() => setShowToast(false), 4000);
      }
    } catch (err) {
      console.error("Verification check failed", err);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    try {
      await resendVerification();
      setEmailError("A new link has been sent to your sanctuary.");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 4000);
    } catch (err) {
      console.error("Resend failed", err);
    }
  };

  const handleDigit = (digit: string) => {
    if (pin.length < 4) {
      const newPin = pin + digit;
      setPin(newPin);
      if (newPin.length === 4) {
        if (step === 'set-pin') {
          setTimeout(() => {
            setFirstPin(newPin);
            setPin('');
            setStep('confirm-pin');
          }, 300);
        } else if (step === 'confirm-pin') {
          if (newPin === firstPin) {
            const setupPin = async () => {
              const hash = await hashPin(newPin);
              useStore.getState().setPin(hash);
              const key = await deriveKeyFromPin(newPin);
              useStore.getState().unlock(key);
              const phrase = generatePhrase();
              setRecoveryPhrase(phrase);
              setTimeout(() => setStep('recovery'), 300);
            };
            setupPin();
          } else {
            setPinError(true);
            setTimeout(() => { setPin(''); setPinError(false); }, 500);
          }
        }
      }
    }
  };

  const handleDeleteDigit = () => {
    setPin(prev => prev.slice(0, -1));
  };

  if (step === 'set-pin' || step === 'confirm-pin') {
    return (
      <div className="fixed inset-0 bg-base flex flex-col items-center justify-center p-6 z-[110]">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm space-y-12 text-center"
        >
          <div className="space-y-4">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
              <Lock className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-2xl font-bold text-ink">
              {step === 'set-pin' ? 'Set Your PIN' : 'Confirm Your PIN'}
            </h2>
            <p className="text-sm text-ink/60">
              {step === 'set-pin' ? 'Choose a 4-digit code to secure your sanctuary.' : 'Enter your 4-digit code again to confirm.'}
            </p>
          </div>

          <motion.div 
            animate={pinError ? { x: [-10, 10, -10, 10, 0] } : {}}
            transition={{ duration: 0.4 }}
            className="flex justify-center gap-4"
          >
            {[0, 1, 2, 3].map((index) => (
              <div 
                key={index}
                className={`w-4 h-4 rounded-full transition-all duration-300 ${
                  index < pin.length 
                    ? pinError ? 'bg-red-500 scale-110' : 'bg-primary scale-110' 
                    : 'bg-ink/10'
                }`}
              />
            ))}
          </motion.div>

          <div className="grid grid-cols-3 gap-4 max-w-[280px] mx-auto">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <button
                key={num}
                onClick={() => handleDigit(num.toString())}
                className="w-20 h-20 rounded-full bg-surface-soft text-2xl font-medium text-ink flex items-center justify-center active:scale-90 transition-all shadow-sm"
              >
                {num}
              </button>
            ))}
            <div />
            <button
              onClick={() => handleDigit('0')}
              className="w-20 h-20 rounded-full bg-surface-soft text-2xl font-medium text-ink flex items-center justify-center active:scale-90 transition-all shadow-sm"
            >
              0
            </button>
            <button
              onClick={handleDeleteDigit}
              className="w-20 h-20 rounded-full text-ink/40 flex items-center justify-center active:scale-90 transition-all"
            >
              <Delete className="w-8 h-8" />
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (step === 'recovery') {
    const handleDownload = () => {
      const element = document.createElement("a");
      const file = new Blob([`LUNA RECOVERY SEED: ${recoveryPhrase}\nKeep this offline.`], {type: 'text/plain'});
      element.href = URL.createObjectURL(file);
      element.download = "Luna_Recovery_Seed.txt";
      element.click();
      setShowToast(true);
      setEmailError("Seed saved as .txt");
      setTimeout(() => setShowToast(false), 2000);
      setHasSaved(true);
    };

    const handleCopy = () => {
      navigator.clipboard.writeText(recoveryPhrase);
      setShowToast(true);
      setEmailError("Seed copied to clipboard.");
      setTimeout(() => setShowToast(false), 2000);
      setHasSaved(true);
    };

    return (
      <div className="fixed inset-0 bg-base flex items-center justify-center p-6 z-[110]">
        {/* Animated Frost Effect Background */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden bg-base">
          <motion.div 
            animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-primary/10 blur-[100px] rounded-full"
          />
          <motion.div 
            animate={{ scale: [1.1, 1, 1.1], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -bottom-40 -right-40 w-[500px] h-[500px] bg-primary/10 blur-[100px] rounded-full"
          />
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="luna-glass w-full max-w-md p-10 text-center space-y-6 animate-in slide-in-from-bottom-10 shadow-[0_20px_50px_rgba(0,0,0,0.04)] rounded-[2.5rem] relative z-10"
        >
          <h2 className="text-2xl font-bold text-ink">Your Master Key</h2>
          <p className="text-xs text-ink/60 italic">This seed recovers your data if you lose your phone.</p>

          <div className="p-4 bg-surface-soft border border-white/10 rounded-[2rem] font-mono text-[10px] break-all text-ink/80 shadow-inner seed-container">
            {recoveryPhrase}
          </div>

          <div className="flex gap-4">
            <button onClick={handleDownload} className="flex-1 py-4 bg-surface-soft border-2 border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest text-ink/80 shadow-[0_20px_50px_rgba(0,0,0,0.04)] active:scale-95 transition-all">
              Save .txt
            </button>
            <button onClick={handleCopy} className="flex-1 py-4 bg-surface-soft border-2 border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest text-ink/80 shadow-[0_20px_50px_rgba(0,0,0,0.04)] active:scale-95 transition-all">
              Copy
            </button>
          </div>

          <button 
            disabled={!hasSaved}
            onClick={() => window.location.reload()} // Finalizes entry
            className={`w-full py-5 rounded-[2.5rem] font-bold shadow-xl transition-all ${hasSaved ? 'bg-primary text-white active:scale-95' : 'bg-surface-soft text-ink/40'}`}
          >
            Enter My Sanctuary
          </button>
        </motion.div>

        {/* Glassmorphic Toast for Copy/Save */}
        <AnimatePresence>
          {showToast && (
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              className="fixed bottom-10 left-6 right-6 z-[120] flex justify-center"
            >
              <div className="luna-glass px-6 py-4 rounded-[2rem] flex items-center gap-3 shadow-2xl border-white/20">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <p className="text-sm font-medium text-ink">
                  {emailError}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  if (step === 'verification') {
    return (
      <div className="fixed inset-0 bg-base flex items-center justify-center p-6 z-[110]">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="luna-glass w-full max-w-md p-10 space-y-8 relative z-10 text-center"
        >
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
            <Mail className="w-10 h-10 text-primary animate-pulse" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-ink">Verify Your Sanctuary</h2>
            <p className="text-sm text-ink/60">We've sent a peaceful link to <span className="font-bold text-primary">{email}</span>. Please click it to secure your data.</p>
          </div>

          <div className="space-y-4">
            <button 
              onClick={handleCheckVerification}
              disabled={isVerifying}
              className="w-full py-5 bg-primary text-white font-bold text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              {isVerifying ? <RefreshCw className="w-5 h-5 animate-spin" /> : <ShieldCheck className="w-5 h-5" />}
              {isVerifying ? "Checking..." : "I've Verified"}
            </button>
            <p className="text-[10px] text-ink/40 uppercase tracking-widest font-bold">
              Didn't get it? Check your spam or <span onClick={handleResend} className="text-primary cursor-pointer hover:underline">Resend Link</span>
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-base flex items-center justify-center p-6 z-[110]">
      {/* Breathe Animation Blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.2, 0.1]
          }}
          transition={{ 
            duration: 10, // ~6 breaths per minute
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute -top-20 -left-20 w-96 h-96 bg-primary/30 blur-[100px] rounded-full"
        />
        <motion.div 
          animate={{ 
            scale: [1.2, 1, 1.2],
            opacity: [0.1, 0.2, 0.1]
          }}
          transition={{ 
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute -bottom-20 -right-20 w-96 h-96 bg-accent/30 blur-[100px] rounded-full"
        />
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="luna-glass w-full max-w-md p-10 space-y-8 relative z-10"
      >
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-ink">
            {isRegistering ? "Create Peace" : "Welcome Back"}
          </h1>
          <p className="text-sm text-ink/60 italic">Your private sanctuary awaits.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <div className="relative">
              <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-ink/20" />
              <input 
                type="email" 
                placeholder="Your Email" 
                className={`w-full p-5 pl-14 bg-surface-soft border-2 rounded-[2rem] outline-none transition-all text-ink ${
                  emailError 
                    ? 'border-red-300 shadow-[0_0_20px_rgba(239,68,68,0.1)]' 
                    : email && !validateRealEmail(email)
                      ? 'border-primary shadow-[0_0_20px_rgba(var(--hue),65%,60%,0.2)]'
                      : 'border-white/10'
                }`}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setEmailError('');
                }}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="relative">
              <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-ink/20" />
              <input 
                type="password" 
                placeholder="Sanctuary Key (Password)" 
                className={`w-full p-5 pl-14 bg-surface-soft border-2 rounded-[2rem] outline-none transition-all text-ink ${
                  emailError && !emailError.includes('address') ? 'border-red-300' : 'border-white/10'
                }`}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setEmailError('');
                }}
              />
            </div>
            {emailError && <p className="text-[10px] text-red-500 ml-4 font-bold uppercase tracking-wider">{emailError}</p>}
          </div>
          
          <button 
            disabled={isLoading}
            className="w-full py-5 bg-primary text-white font-bold text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center"
          >
            {isLoading ? (
              <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
            ) : (
              isRegistering ? "Begin Journey" : "Enter Sanctuary"
            )}
          </button>
        </form>

        <button 
          onClick={() => setIsRegistering(!isRegistering)}
          className="w-full text-xs font-bold text-ink/40 uppercase tracking-widest hover:text-primary transition-colors"
        >
          {isRegistering ? "Already have an account? Log In" : "Need an account? Sign Up"}
        </button>
      </motion.div>

      {/* Glassmorphic Toast */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-10 left-6 right-6 z-[120] flex justify-center"
          >
            <div className="luna-glass px-6 py-4 rounded-[2rem] flex items-center gap-3 shadow-2xl border-white/20">
              <AlertCircle className="w-5 h-5 text-red-400" />
              <p className="text-sm font-medium text-ink">
                We want to make sure your data is safe. Please double-check your email format.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
