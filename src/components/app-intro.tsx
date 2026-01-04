'use client';

import { useState, useEffect } from 'react';
import { SplashScreen } from './splash-screen';
import { Onboarding } from './onboarding';

interface AppIntroProps {
  children: React.ReactNode;
}

export function AppIntro({ children }: AppIntroProps) {
  const [showSplash, setShowSplash] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);

  useEffect(() => {
    // Vérifier si l'utilisateur a déjà vu l'onboarding
    const seen = localStorage.getItem('hasSeenOnboarding');
    setHasSeenOnboarding(seen === 'true');
  }, []);

  const handleSplashComplete = () => {
    setShowSplash(false);
    if (!hasSeenOnboarding) {
      setShowOnboarding(true);
    }
  };

  const handleOnboardingComplete = () => {
    setShowOnboarding(false);
    localStorage.setItem('hasSeenOnboarding', 'true');
    setHasSeenOnboarding(true);
  };

  if (showSplash) {
    return <SplashScreen onComplete={handleSplashComplete} />;
  }

  if (showOnboarding && !hasSeenOnboarding) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  return <>{children}</>;
}
