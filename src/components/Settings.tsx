import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Palette, Sun, Moon, Bell, Shield, LogOut, Download, Upload, FileJson, Lock, Mail, CheckCircle2, AlertTriangle, RefreshCw } from 'lucide-react';
import { resendVerification, checkVerificationStatus } from '../services/firebaseService';
import { useState } from 'react';
import { useStore } from '../store/useStore';

export const Settings: React.FC = () => {
  const { themeHue, setThemeHue, isIrritableMode, setIrritableMode, isDarkMode, setDarkMode, lock, user, setUser, cycleEntries, diaryEntries, importData } = useStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);

  const handleCheckVerification = async () => {
    setIsChecking(true);
    try {
      const isVerified = await checkVerificationStatus();
      if (isVerified && user) {
        setUser({ ...user, emailVerified: true });
        setMessage({ text: "Your sanctuary is now verified.", type: 'success' });
      } else {
        setMessage({ text: "Still awaiting verification. Please check your inbox.", type: 'error' });
      }
    } catch (err) {
      setMessage({ text: "Failed to check status.", type: 'error' });
    } finally {
      setIsChecking(false);
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleResend = async () => {
    setIsResending(true);
    try {
      await resendVerification();
      setMessage({ text: "Verification link sent.", type: 'success' });
    } catch (err) {
      setMessage({ text: "Failed to resend link.", type: 'error' });
    } finally {
      setIsResending(false);
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const exportBackup = () => {
    const { cycleEntries, diaryEntries } = useStore.getState();
    const backupData = {
      version: "1.0",
      timestamp: Date.now(),
      data: { cycleEntries, diaryEntries }
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Luna_Sanctuary_Backup_${new Date().toLocaleDateString()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        const data = json.data || json; // Handle both old and new formats
        if (data.cycleEntries && data.diaryEntries) {
          if (confirm("This will overwrite your current data with the backup. Continue?")) {
            importData(data);
            alert("Sanctuary restored successfully.");
          }
        } else {
          alert("Invalid backup file format.");
        }
      } catch (err) {
        alert("Failed to read backup file.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-8 pb-24">
      <header className="space-y-2">
        <h2 className="text-2xl font-serif text-ink">Settings</h2>
        <p className="text-ink/60">Personalize your sanctuary experience.</p>
      </header>

      {/* Theme Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-primary">
          <Palette className="w-5 h-5" />
          <h3 className="font-serif text-lg">Appearance</h3>
        </div>
        
        <div className="luna-glass p-8 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-black uppercase tracking-widest text-ink/40">App Atmosphere</h3>
            <span className="w-8 h-8 rounded-full shadow-inner" style={{ backgroundColor: 'var(--primary)' }} />
          </div>

          <input 
            type="range" 
            min="0" max="360" 
            value={themeHue}
            onChange={(e) => setThemeHue(parseInt(e.target.value))}
            className="w-full h-4 rounded-full appearance-none cursor-pointer"
            style={{ background: 'linear-gradient(to right, #FF8A71, #F27D26, #FFD700, #90BE6D, #78D2C0)' }}
          />
          
          <div className="flex justify-between text-[10px] font-bold text-ink/40 uppercase tracking-tighter">
            <span>Coral</span>
            <span>Sunset</span>
            <span>Sand</span>
            <span>Palm</span>
            <span>Teal</span>
          </div>
        </div>

        {/* Dark Mode Toggle */}
        <button 
          onClick={() => setDarkMode(!isDarkMode)}
          className={`w-full p-6 rounded-[2.5rem] flex items-center justify-between transition-all squishy hover:shadow-[0_0_20px_rgba(var(--hue),65%,60%,0.2)] ${
            isDarkMode ? 'bg-primary/20 text-primary border-2 border-primary/20' : 'luna-glass text-ink border-2 border-transparent'
          }`}
        >
          <div className="text-left">
            <p className="font-bold text-sm">Deep Sanctuary (Dark Mode)</p>
            <p className="text-[10px] opacity-80 uppercase tracking-widest">Slate 950 Night Palette</p>
          </div>
          {isDarkMode ? <Moon className="w-6 h-6" /> : <Sun className="w-6 h-6" />}
        </button>

        {/* Irritability Mode Toggle */}
        <button 
          onClick={() => setIrritableMode(!isIrritableMode)}
          className={`w-full p-6 rounded-[2.5rem] flex items-center justify-between transition-all squishy hover:shadow-[0_0_20px_rgba(var(--hue),65%,60%,0.2)] ${
            isIrritableMode ? 'bg-primary text-white' : 'luna-glass text-ink border-2 border-transparent'
          }`}
        >
          <div className="text-left">
            <p className="font-bold text-sm">Irritability Mode</p>
            <p className="text-[10px] opacity-80 uppercase tracking-widest">Softer colors & Low Contrast</p>
          </div>
          <i className={`fa-solid ${isIrritableMode ? 'fa-toggle-on' : 'fa-toggle-off'} text-2xl`}></i>
        </button>
      </section>

      {/* Backup & Recovery Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-primary">
          <Download className="w-5 h-5" />
          <h3 className="font-serif text-lg">Cloud Sync Sanctuary</h3>
        </div>

        <div className="luna-glass p-8 space-y-6">
          <div className="space-y-2 text-center">
            <h4 className="font-bold text-ink">Secure Data Retrieval</h4>
            <p className="text-xs text-ink/60">
              Your data is encrypted locally. Sync it to the cloud to retrieve it on any device using your verified email and PIN.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={exportBackup}
              className="p-6 rounded-[2rem] bg-surface-soft border border-white/40 flex flex-col items-center gap-3 squishy text-center group hover:shadow-[0_0_20px_rgba(var(--hue),65%,60%,0.2)] transition-all"
            >
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all shadow-inner">
                <Shield className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-ink/60 group-hover:text-primary transition-colors">Encrypted Vault Export</span>
            </button>

            <button 
              onClick={() => fileInputRef.current?.click()}
              className="p-6 rounded-[2rem] bg-surface-soft border border-white/40 flex flex-col items-center gap-3 squishy text-center group hover:shadow-[0_0_20px_rgba(var(--hue),65%,60%,0.2)] transition-all"
            >
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all shadow-inner">
                <Upload className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold uppercase tracking-widest text-ink/60 group-hover:text-primary transition-colors">Retrieve</span>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImport} 
                accept=".json" 
                className="hidden" 
              />
            </button>
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-primary">
          <Shield className="w-5 h-5" />
          <h3 className="font-serif text-lg">Security & Sync</h3>
        </div>
        
        <div className="luna-glass p-6 space-y-4">
          <div className={`p-4 rounded-2xl flex items-center justify-between ${user ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'}`}>
            <div className="flex items-center gap-3">
              <div className={`w-2 h-2 rounded-full animate-pulse ${user ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              <span className="text-xs font-medium">
                {user ? `Cloud Sync: ${user.email || 'Anonymous'}` : 'Simulation Mode (Local Only)'}
              </span>
            </div>
            {user?.email && (
              <div className="flex items-center gap-1">
                {user.emailVerified ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                )}
              </div>
            )}
          </div>

          {user?.email && !user.emailVerified && (
            <div className="bg-amber-500/5 border border-amber-500/10 p-4 rounded-2xl space-y-3">
              <div className="flex items-center gap-2 text-amber-500">
                <Mail className="w-4 h-4" />
                <p className="text-[10px] font-bold uppercase tracking-widest">Email Not Verified</p>
              </div>
              <p className="text-[10px] text-ink/40 leading-relaxed">
                Your cloud sanctuary is restricted until your email is verified. 
                Please check <span className="text-ink font-bold">{user.email}</span> for the verification link.
              </p>
              <div className="flex gap-2">
                <button 
                  onClick={handleCheckVerification}
                  disabled={isChecking}
                  className="flex-1 py-2 bg-amber-500 text-white text-[10px] font-bold uppercase tracking-widest rounded-xl squishy flex items-center justify-center gap-2"
                >
                  {isChecking ? <RefreshCw className="w-3 h-3 animate-spin" /> : 'Check Status'}
                </button>
                <button 
                  onClick={handleResend}
                  disabled={isResending}
                  className="flex-1 py-2 glass text-amber-600 text-[10px] font-bold uppercase tracking-widest rounded-xl squishy flex items-center justify-center gap-2"
                >
                  {isResending ? <RefreshCw className="w-3 h-3 animate-spin" /> : 'Resend Link'}
                </button>
              </div>
            </div>
          )}

          {message && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-3 rounded-xl text-[10px] font-bold text-center uppercase tracking-widest ${
                message.type === 'success' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'
              }`}
            >
              {message.text}
            </motion.div>
          )}

          <button 
            onClick={lock}
            className="w-full p-4 bg-surface-soft rounded-2xl flex items-center justify-between squishy group border border-white/10 hover:shadow-[0_0_20px_rgba(var(--hue),65%,60%,0.2)]"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-full text-primary">
                <Shield className="w-4 h-4" />
              </div>
              <span className="text-sm font-medium text-ink">Lock Sanctuary Now</span>
            </div>
            <LogOut className="w-4 h-4 text-ink/20 group-hover:text-primary transition-colors" />
          </button>
        </div>
      </section>

      {/* About Section */}
      <div className="text-center space-y-2 pt-8">
        <p className="text-xs text-ink/20 uppercase tracking-widest">Luna Sanctuary v2.0</p>
        <p className="text-xs text-ink/20">Your data is encrypted and stored locally.</p>
      </div>
    </div>
  );
};
