// src/contexts/TutorialContext.tsx
import React, { createContext, useContext, useState, useCallback } from 'react';

interface TutorialContextType {
  isTutorialActive: boolean;
  startTutorial: () => void;
  stopTutorial: () => void;
  skipTutorial: () => void;
  hasCompletedTutorial: boolean;
  setTutorialCompleted: (completed: boolean) => void;
}

const TutorialContext = createContext<TutorialContextType | undefined>(undefined);

export const useTutorial = () => {
  const context = useContext(TutorialContext);
  if (!context) {
    throw new Error('useTutorial doit être utilisé dans un TutorialProvider');
  }
  return context;
};

interface TutorialProviderProps {
  children: React.ReactNode;
}

export const TutorialProvider: React.FC<TutorialProviderProps> = ({ children }) => {
  const [isTutorialActive, setIsTutorialActive] = useState(false);
  const [hasCompletedTutorial, setHasCompletedTutorial] = useState(() => {
    return localStorage.getItem('tutorial-completed') === 'true';
  });

  const startTutorial = useCallback(() => {
    setIsTutorialActive(true);
  }, []);

  const stopTutorial = useCallback(() => {
    setIsTutorialActive(false);
  }, []);

  const skipTutorial = useCallback(() => {
    setIsTutorialActive(false);
    setHasCompletedTutorial(true);
    localStorage.setItem('tutorial-completed', 'true');
  }, []);

  const setTutorialCompleted = useCallback((completed: boolean) => {
    setHasCompletedTutorial(completed);
    if (completed) {
      localStorage.setItem('tutorial-completed', 'true');
    } else {
      localStorage.removeItem('tutorial-completed');
    }
  }, []);

  const value: TutorialContextType = {
    isTutorialActive,
    startTutorial,
    stopTutorial,
    skipTutorial,
    hasCompletedTutorial,
    setTutorialCompleted,
  };

  return (
    <TutorialContext.Provider value={value}>
      {children}
    </TutorialContext.Provider>
  );
};
