export interface CycleEntry {
  id: string;
  date: string; // ISO format
  type: 'period_start' | 'period_end';
  symptoms: string[];
  mood: string;
}

export interface DiaryEntry {
  id: string;
  timestamp: number;
  title: string;
  content: string; // Encrypted
  // New Enhancements
  fontFamily: 'Playfair Display' | 'Inter' | 'Outfit' | 'Fira Code';
  fontSize: 'small' | 'medium' | 'large' | 'extra-large';
  emoji: string; // The "Mood" icon for the entry
  accentColor: string; // Individual entry color-coding
  isEncrypted: boolean;
}

export interface UserState {
  cycleEntries: CycleEntry[];
  isLocked: boolean;
  hasPin: boolean;
  pinHash?: string;
  themeHue: number;
  isIrritableMode: boolean;
  isDarkMode: boolean;
  diaryEntries: DiaryEntry[];
}

export type View = 'home' | 'tracker' | 'compass' | 'vault' | 'settings';
