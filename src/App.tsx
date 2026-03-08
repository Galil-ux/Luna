import React, { useEffect } from 'react';
import { useStore } from './store/useStore';
import { LockScreen } from './components/LockScreen';
import { Layout } from './components/Layout';
import { Home } from './components/Home';
import { CycleTracker } from './components/CycleTracker';
import { CompassAI } from './components/CompassAI';
import { VaultDiary } from './components/VaultDiary';
import { Settings } from './components/Settings';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FirebaseGuard } from './components/FirebaseGuard';

export default function App() {
  const { isLocked, currentView, themeHue, isIrritableMode, isDarkMode } = useStore();

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--hue', themeHue.toString());
    
    // Dynamic contrast: Make the app feel "Airy"
    if (themeHue > 30 && themeHue < 70) { // Orange/Yellow range
      // Adjust saturation to keep it "Cozy" not "Boring Beige"
      root.style.setProperty('--primary', `hsl(${themeHue}, 85%, 65%)`);
    } else {
      root.style.setProperty('--primary', `hsl(${themeHue}, 65%, 60%)`);
    }
    
    // Update Background and Font Weight based on Mood
    if (isDarkMode) {
      root.style.setProperty('--bg-pure', '#0F172A'); // Slate 950
      root.style.setProperty('--bg-subtle', '#1E293B');
      root.style.setProperty('--glass', 'rgba(15, 23, 42, 0.6)');
      root.style.setProperty('--glass-bg', 'rgba(30, 41, 59, 0.4)');
      root.style.setProperty('--glass-border', 'rgba(255, 255, 255, 0.1)');
      root.style.setProperty('--ink', '#F8FAFC'); // Slate 50
    } else {
      root.style.setProperty('--bg-pure', '#FFFFFF');
      root.style.setProperty('--bg-subtle', '#F8FAFF');
      root.style.setProperty('--glass', 'rgba(255, 255, 255, 0.4)');
      root.style.setProperty('--glass-bg', 'rgba(255, 255, 255, 0.3)');
      root.style.setProperty('--glass-border', 'rgba(255, 255, 255, 0.7)');
      root.style.setProperty('--ink', '#1E293B');
    }

    root.style.setProperty('--font-main', "'Outfit', sans-serif");
    document.body.style.letterSpacing = "normal";
  }, [themeHue, isDarkMode, isIrritableMode]);

  return (
    <FirebaseGuard>
      {isLocked ? (
        <LockScreen />
      ) : (
        <Layout>
          {(() => {
            switch (currentView) {
              case 'home':
                return <Home />;
              case 'tracker':
                return <CycleTracker />;
              case 'compass':
                return (
                  <ErrorBoundary>
                    <CompassAI />
                  </ErrorBoundary>
                );
              case 'vault':
                return <VaultDiary />;
              case 'settings':
                return <Settings />;
              default:
                return <Home />;
            }
          })()}
        </Layout>
      )}
    </FirebaseGuard>
  );
}
