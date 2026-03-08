import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, Unlock, Plus, Trash2, Calendar, ShieldCheck, Eye, EyeOff, Type, Heart, Smile, Palette } from 'lucide-react';
import { format } from 'date-fns';
import { useStore } from '../store/useStore';
import { encryptData, decryptData } from '../services/cryptoService';
import { DiaryEntry } from '../types';
import { saveEncryptedEntry, deleteEncryptedEntry, getEncryptedEntries } from '../services/firebaseService';
import data from '@emoji-mart/data';
import Picker from '@emoji-mart/react';

export const VaultDiary: React.FC = () => {
  const { vaultKey, isLocked, lock, diaryEntries, addDiaryEntry, removeDiaryEntry, user, updateDiaryEntry } = useStore();
  const [showAdd, setShowAdd] = useState(false);
  const [editingColorId, setEditingColorId] = useState<string | null>(null);
  const [newContent, setNewContent] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newFont, setNewFont] = useState<DiaryEntry['fontFamily']>('Inter');
  const [newSize, setNewSize] = useState<DiaryEntry['fontSize']>('medium');
  const [newEmoji, setNewEmoji] = useState('✨');
  const [newColor, setNewColor] = useState('#F27D26');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [decryptedContents, setDecryptedContents] = useState<Record<string, string>>({});
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const syncFromFirebase = async () => {
      if (!user || !vaultKey) return;
      setIsSyncing(true);
      try {
        const cloudEntries = await getEncryptedEntries(user.uid);
        // In a real app, we'd merge carefully. For now, we'll just log
        console.log("Synced from cloud:", cloudEntries.length, "entries");
      } catch (e) {
        console.error("Sync failed", e);
      } finally {
        setIsSyncing(false);
      }
    };

    if (!isLocked) {
      syncFromFirebase();
    }
  }, [isLocked, user, vaultKey]);

  const handleAdd = async () => {
    if (!newContent.trim() || !vaultKey || !user) return;

    const encrypted = await encryptData(newContent, vaultKey);
    const entry: DiaryEntry = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      title: newTitle || 'Untitled Entry',
      content: encrypted,
      fontFamily: newFont,
      fontSize: newSize,
      emoji: newEmoji,
      accentColor: newColor,
      isEncrypted: true
    };

    addDiaryEntry(entry);
    
    // Push to Firebase
    try {
      await saveEncryptedEntry(user.uid, entry.id, entry);
    } catch (e) {
      console.error("Failed to save to cloud", e);
    }

    setNewContent('');
    setNewTitle('');
    setShowAdd(false);
  };

  const handleDelete = async (id: string) => {
    removeDiaryEntry(id);
    if (user) {
      try {
        await deleteEncryptedEntry(user.uid, id);
      } catch (e) {
        console.error("Failed to delete from cloud", e);
      }
    }
  };

  const toggleDecrypt = async (entry: DiaryEntry) => {
    if (!vaultKey) return;

    if (decryptedContents[entry.id]) {
      const next = { ...decryptedContents };
      delete next[entry.id];
      setDecryptedContents(next);
    } else {
      try {
        const decrypted = await decryptData(entry.content, vaultKey);
        setDecryptedContents(prev => ({ ...prev, [entry.id]: decrypted }));
      } catch (e) {
        console.error('Decryption failed', e);
      }
    }
  };

  const fonts: DiaryEntry['fontFamily'][] = ['Playfair Display', 'Inter', 'Outfit', 'Fira Code'];
  const sizes: DiaryEntry['fontSize'][] = ['small', 'medium', 'large', 'extra-large'];
  const colors = [
    '#FF8A71', // Tropical Coral
    '#F27D26', // Sunset Orange
    '#FFB347', // Mango
    '#FFD700', // Golden Sand
    '#78D2C0', // Tropical Teal
    '#48CAE4', // Sky Blue
    '#90BE6D', // Palm Green
    '#F94144', // Hibiscus Red
    '#F8961E', // Papaya
    '#F9C74F', // Pineapple
    '#43AA8B', // Jungle Green
    '#577590'  // Deep Ocean
  ];

  const handleUpdateColor = async (id: string, color: string) => {
    updateDiaryEntry(id, { accentColor: color });
    setEditingColorId(null);
    
    if (user) {
      const entry = diaryEntries.find(e => e.id === id);
      if (entry) {
        try {
          await saveEncryptedEntry(user.uid, id, { ...entry, accentColor: color });
        } catch (e) {
          console.error("Failed to update color in cloud", e);
        }
      }
    }
  };

  const getFontSizeClass = (size: DiaryEntry['fontSize']) => {
    switch (size) {
      case 'small': return 'text-sm';
      case 'medium': return 'text-base';
      case 'large': return 'text-lg';
      case 'extra-large': return 'text-xl';
      default: return 'text-base';
    }
  };

  const getFontFamilyClass = (font: DiaryEntry['fontFamily']) => {
    switch (font) {
      case 'Playfair Display': return 'font-serif';
      case 'Inter': return 'font-sans';
      case 'Outfit': return 'font-outfit';
      case 'Fira Code': return 'font-mono';
      default: return 'font-sans';
    }
  };

  return (
    <div className="space-y-6 pt-4 pb-24">
      <header className="flex justify-between items-center">
        <div className="space-y-1">
          <h2 className="text-2xl font-serif text-ink flex items-center gap-2">
            The Vault <ShieldCheck className="w-5 h-5 text-primary" />
            {isSyncing && (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="w-3 h-3 border-2 border-primary/20 border-t-primary rounded-full"
              />
            )}
          </h2>
          <p className="text-sm text-ink/60">Your private thoughts, end-to-end encrypted.</p>
        </div>
        <button 
          onClick={() => setShowAdd(true)}
          className="p-3 bg-primary text-white rounded-full squishy shadow-lg shadow-primary/20"
        >
          <Plus className="w-6 h-6" />
        </button>
      </header>

      <div className="relative min-h-[400px]">
        <div className="space-y-4">
          {diaryEntries.length === 0 ? (
            <div className="text-center py-20 glass rounded-3xl border-dashed">
              <Lock className="w-12 h-12 text-ink/10 mx-auto mb-4" />
              <p className="text-ink/40">Your vault is empty. Write your first entry.</p>
            </div>
          ) : (
            diaryEntries.map((entry) => (
              <motion.div 
                layout
                key={entry.id}
                className="glass p-5 rounded-3xl space-y-4 border-l-4 transition-all duration-300"
                style={{ 
                  borderLeftColor: entry.accentColor,
                  boxShadow: `0 10px 30px -10px ${entry.accentColor}15`
                }}
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-2xl transition-colors duration-300" style={{ backgroundColor: `${entry.accentColor}15` }}>
                      <span className="text-2xl">{entry.emoji}</span>
                    </div>
                    <div>
                      <h4 className="font-serif font-medium transition-colors duration-300" style={{ color: entry.accentColor }}>{entry.title}</h4>
                      <div className="flex items-center gap-2 text-xs text-ink/40">
                        <Calendar className="w-3 h-3" />
                        {format(entry.timestamp, 'MMM d, h:mm a')}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button 
                      onClick={() => setEditingColorId(editingColorId === entry.id ? null : entry.id)}
                      className="p-2 text-ink/20 hover:text-primary transition-colors"
                      title="Change Accent Color"
                    >
                      <Palette className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => toggleDecrypt(entry)}
                      className="p-2 text-primary hover:bg-primary/5 rounded-lg transition-colors"
                    >
                      {decryptedContents[entry.id] ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                    <button 
                      onClick={() => handleDelete(entry.id)}
                      className="p-2 text-ink/20 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <AnimatePresence>
                  {editingColorId === entry.id && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="flex flex-wrap gap-2 p-3 bg-surface-soft rounded-2xl border border-white/10">
                        {colors.map(color => (
                          <button
                            key={color}
                            onClick={() => handleUpdateColor(entry.id, color)}
                            className={`w-6 h-6 rounded-full transition-transform hover:scale-125 ${entry.accentColor === color ? 'ring-2 ring-primary ring-offset-1 scale-110' : ''}`}
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="relative">
                  {decryptedContents[entry.id] ? (
                    <motion.p 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className={`text-ink leading-relaxed ${getFontSizeClass(entry.fontSize)} ${getFontFamilyClass(entry.fontFamily)}`}
                    >
                      {decryptedContents[entry.id]}
                    </motion.p>
                  ) : (
                    <div className="space-y-2 py-2">
                      <div className="h-4 bg-ink/5 rounded-full w-full blur-[2px]" />
                      <div className="h-4 bg-ink/5 rounded-full w-3/4 blur-[2px]" />
                    </div>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Lock Overlay */}
        <AnimatePresence>
          {isLocked && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-30 glass backdrop-blur-xl rounded-3xl flex flex-col items-center justify-center text-center p-8"
            >
              <motion.button
                onClick={() => lock()} // This will trigger the PIN screen if we handle it in App.tsx
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="p-8 bg-surface-soft rounded-full shadow-2xl mb-6 group"
              >
                <Heart className="w-16 h-16 text-primary fill-primary/20 group-hover:fill-primary transition-colors" />
              </motion.button>
              <h3 className="text-2xl font-serif text-ink mb-2">Vault Locked</h3>
              <p className="text-ink/60 max-w-xs">Tap the heart to unlock your private sanctuary with your PIN.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Add Modal */}
      <AnimatePresence>
        {showAdd && (
          <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="w-full max-w-lg bg-base rounded-t-[3rem] sm:rounded-[3rem] p-6 space-y-6 shadow-2xl overflow-y-auto max-h-[90vh]"
            >
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-serif text-ink">New Vault Entry</h3>
                <button onClick={() => setShowAdd(false)} className="text-ink/40">Cancel</button>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                    className="text-3xl p-3 glass rounded-2xl squishy"
                  >
                    {newEmoji}
                  </button>
                  <input 
                    type="text"
                    value={newTitle}
                    onChange={e => setNewTitle(e.target.value)}
                    placeholder="Entry Title"
                    className="flex-1 p-4 glass rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 text-ink font-serif"
                  />
                </div>

                {showEmojiPicker && (
                  <div className="absolute z-[60] bottom-full mb-4 left-0 right-0 flex justify-center">
                    <div className="glass rounded-3xl overflow-hidden shadow-2xl">
                      <Picker 
                        data={data} 
                        onEmojiSelect={(emoji: any) => {
                          setNewEmoji(emoji.native);
                          setShowEmojiPicker(false);
                        }}
                        theme="light"
                        set="native"
                      />
                    </div>
                  </div>
                )}

                {/* Typography Selector */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-black uppercase tracking-widest text-ink/40">Typography</label>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => {
                          setNewSize(prev => prev === 'small' ? 'medium' : prev === 'medium' ? 'large' : prev === 'large' ? 'extra-large' : 'small');
                          navigator.vibrate?.([10]);
                        }}
                        className="p-2 glass rounded-lg text-primary squishy"
                      >
                        <Type className="w-4 h-4" />
                      </button>
                      <span className="text-xs font-bold text-primary uppercase">{newSize}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                    {fonts.map(font => (
                      <button
                        key={font}
                        onClick={() => {
                          setNewFont(font);
                          navigator.vibrate?.([10]);
                        }}
                        className={`px-4 py-2 rounded-full whitespace-nowrap text-xs transition-all ${
                          newFont === font ? 'bg-primary text-white' : 'glass text-ink/60'
                        }`}
                        style={{ fontFamily: font }}
                      >
                        {font}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Color Selector */}
                <div className="space-y-3">
                  <label className="text-xs font-black uppercase tracking-widest text-ink/40">Entry Accent</label>
                  <div className="flex gap-2 justify-between overflow-x-auto pb-2 no-scrollbar">
                    {colors.map(color => (
                      <button
                        key={color}
                        onClick={() => {
                          setNewColor(color);
                          navigator.vibrate?.([10]);
                        }}
                        className={`w-10 h-10 rounded-full transition-all relative flex-shrink-0 ${
                          newColor === color ? 'scale-110 shadow-lg' : 'opacity-40 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: color }}
                      >
                        {newColor === color && (
                          <motion.div 
                            layoutId="color-active"
                            className="absolute -inset-1.5 border-2 border-primary rounded-full"
                          />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <textarea 
                  autoFocus
                  value={newContent}
                  onChange={e => setNewContent(e.target.value)}
                  placeholder="Release your thoughts here..."
                  className={`w-full h-64 p-6 glass rounded-[2rem] focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none text-ink leading-relaxed ${getFontFamilyClass(newFont)} ${getFontSizeClass(newSize)}`}
                  style={{ fontSize: newSize === 'small' ? '14px' : newSize === 'medium' ? '18px' : newSize === 'large' ? '22px' : '26px' }}
                />

                <div className="flex items-center gap-2 text-xs text-ink/40 bg-ink/5 p-3 rounded-xl">
                  <Unlock className="w-4 h-4" />
                  <span>This entry will be encrypted with your PIN.</span>
                </div>

                <button 
                  onClick={() => {
                    handleAdd();
                    navigator.vibrate?.([15]);
                  }}
                  disabled={!newContent.trim()}
                  className="w-full py-4 bg-primary text-white rounded-2xl font-medium squishy shadow-lg shadow-primary/20 disabled:opacity-50"
                >
                  Seal in Vault
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
