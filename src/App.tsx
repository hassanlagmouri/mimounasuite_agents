// src/App.tsx
import React, { useState } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline, Box, CircularProgress } from '@mui/material';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { TutorialProvider, useTutorial } from './contexts/TutorialContext';
import { mimounaTheme } from './theme/theme';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Reservations from './pages/Reservations';
import Profile from './pages/Profile';
import Tutorial from './components/Tutorial';
import WelcomeModal from './components/WelcomeModal';

// Protected Route Component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

// Main App Layout Component (with header)
const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [viewMode, setViewMode] = useState<'calendar' | 'table'>('calendar');
  const [showReservationForm, setShowReservationForm] = useState(false);
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);
  const { hasCompletedTutorial } = useTutorial();

  // Afficher la modal de bienvenue pour les nouveaux utilisateurs
  React.useEffect(() => {
    if (!hasCompletedTutorial) {
      setShowWelcomeModal(true);
    }
  }, [hasCompletedTutorial]);

  const handleViewModeChange = (mode: 'calendar' | 'table') => {
    setViewMode(mode);
  };

  const handleCreateReservation = () => {
    setShowReservationForm(true);
  };

  const handleRefresh = () => {
    // This will be handled by the Dashboard component
    // console.log('Refresh clicked');
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header 
        viewMode={viewMode}
        onViewModeChange={handleViewModeChange}
        onCreateReservation={handleCreateReservation}
        onRefresh={handleRefresh}
      />
      <Box component="main" sx={{ flexGrow: 1, backgroundColor: 'background.default' }}>
        {React.cloneElement(children as React.ReactElement, {
          viewMode,
          onViewModeChange: handleViewModeChange,
          showReservationForm,
          onShowReservationForm: setShowReservationForm,
        })}
      </Box>
      
      {/* Ajoutez ces composants */}
      <Tutorial />
      <WelcomeModal 
        open={showWelcomeModal} 
        onClose={() => setShowWelcomeModal(false)} 
      />
    </Box>
  );
};

// Main App Component
const App: React.FC = () => {
  return (
    <ThemeProvider theme={mimounaTheme}>
      <CssBaseline />
      <TutorialProvider>
        <AuthProvider>
          <Router>
            <Routes>
              {/* Public Login Route - Standalone */}
              <Route path="/login" element={<Login />} />
              
              {/* Protected Routes - Require Authentication */}
              <Route 
                path="/dashboard" 
                element={
                  <ProtectedRoute>
                    <AppLayout>
                      <Dashboard 
                        viewMode="calendar"
                        onViewModeChange={() => {}}
                        showReservationForm={false}
                        onShowReservationForm={() => {}}
                      />
                    </AppLayout>
                  </ProtectedRoute>
                } 
              />
              
              <Route 
                path="/reservations" 
                element={
                  <ProtectedRoute>
                    <AppLayout>
                      <Reservations />
                    </AppLayout>
                  </ProtectedRoute>
                } 
              />
              
              <Route 
                path="/profile" 
                element={
                  <ProtectedRoute>
                    <AppLayout>
                      <Profile />
                    </AppLayout>
                  </ProtectedRoute>
                } 
              />
              
              {/* Default redirect */}
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              
              {/* Catch all - redirect to login */}
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </Router>
        </AuthProvider>
      </TutorialProvider>
    </ThemeProvider>
  );
};

export default App;