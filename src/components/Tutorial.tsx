// src/components/Tutorial.tsx
import React, { useCallback } from 'react';
import Joyride, { CallBackProps, STATUS, Step } from 'react-joyride';
import { useTutorial } from '../contexts/TutorialContext';

const Tutorial: React.FC = () => {
  const { isTutorialActive, stopTutorial, skipTutorial, setTutorialCompleted } = useTutorial();

  const steps: Step[] = [
    {
      target: '.tutorial-logo',
      content: (
        <div style={{ padding: '8px 0' }}>
          <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: 600, color: '#1976d2' }}>
            Bienvenue dans Mimouna Reservations
          </h3>
          <p style={{ margin: 0, fontSize: '14px', color: '#666', lineHeight: 1.5 }}>
            Ce tutoriel vous guidera à travers les principales fonctionnalités de l'application.
          </p>
        </div>
      ),
      placement: 'bottom',
      disableBeacon: true,
    },
    {
      target: '.tutorial-view-switch',
      content: (
        <div style={{ padding: '8px 0' }}>
          <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: 600, color: '#1976d2' }}>
            Changer de vue
          </h3>
          <p style={{ margin: 0, fontSize: '14px', color: '#666', lineHeight: 1.5 }}>
            Utilisez ces boutons pour basculer entre la vue calendrier et la vue tableau de vos réservations.
          </p>
        </div>
      ),
      placement: 'bottom',
    },
    {
      target: '.tutorial-create-reservation',
      content: (
        <div style={{ padding: '8px 0' }}>
          <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: 600, color: '#1976d2' }}>
            Créer une réservation
          </h3>
          <p style={{ margin: 0, fontSize: '14px', color: '#666', lineHeight: 1.5 }}>
            Cliquez sur ce bouton pour créer une nouvelle réservation. Vous pourrez sélectionner les dates directement sur le calendrier.
          </p>
        </div>
      ),
      placement: 'bottom',
    },
    {
      target: '.tutorial-calendar',
      content: (
        <div style={{ padding: '8px 0' }}>
          <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: 600, color: '#1976d2' }}>
            Calendrier interactif
          </h3>
          <p style={{ margin: 0, fontSize: '14px', color: '#666', lineHeight: 1.5 }}>
            Le calendrier affiche toutes vos réservations. Cliquez sur une date pour créer une réservation, ou cliquez sur une réservation existante pour voir les détails.
          </p>
        </div>
      ),
      placement: 'top',
    },
    {
      target: '.tutorial-user-menu',
      content: (
        <div style={{ padding: '8px 0' }}>
          <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: 600, color: '#1976d2' }}>
            Menu utilisateur
          </h3>
          <p style={{ margin: 0, fontSize: '14px', color: '#666', lineHeight: 1.5 }}>
            Accédez à votre profil et aux paramètres de votre compte depuis ce menu.
          </p>
        </div>
      ),
      placement: 'bottom',
    },
  ];

  const handleJoyrideCallback = useCallback((data: CallBackProps) => {
    const { status } = data;
    
    if (status === STATUS.FINISHED || status === STATUS.SKIPPED) {
      stopTutorial();
      if (status === STATUS.FINISHED) {
        setTutorialCompleted(true);
      }
    }
  }, [stopTutorial, setTutorialCompleted]);

  if (!isTutorialActive) {
    return null;
  }

  return (
    <Joyride
      steps={steps}
      run={isTutorialActive}
      continuous
      showProgress
      showSkipButton
      callback={handleJoyrideCallback}
      styles={{
        options: {
          primaryColor: '#1976d2',
          textColor: '#333',
          backgroundColor: '#fff',
          overlayColor: 'rgba(0, 0, 0, 0.5)',
          arrowColor: '#fff',
          width: 320,
        },
        tooltip: {
          borderRadius: 12,
          fontSize: 14,
          padding: 20,
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
          border: '1px solid #e0e0e0',
        },
        tooltipContainer: {
          textAlign: 'left',
        },
        tooltipTitle: {
          fontSize: 18,
          fontWeight: 600,
          color: '#1976d2',
          marginBottom: 8,
        },
        tooltipContent: {
          fontSize: 14,
          color: '#666',
          lineHeight: 1.5,
        },
        buttonNext: {
          backgroundColor: '#1976d2',
          borderRadius: 8,
          fontSize: 14,
          fontWeight: 500,
          padding: '8px 16px',
          textTransform: 'none',
          boxShadow: 'none',
        },
        buttonBack: {
          color: '#1976d2',
          marginRight: 12,
          fontSize: 14,
          fontWeight: 500,
          textTransform: 'none',
        },
        buttonSkip: {
          color: '#666',
          fontSize: 14,
          fontWeight: 500,
          textTransform: 'none',
        },
        spotlight: {
          borderRadius: 8,
        },
      }}
      locale={{
        back: 'Retour',
        close: 'Fermer',
        last: 'Terminer',
        next: 'Suivant',
        skip: 'Passer',
      }}
    />
  );
};

export default Tutorial;
