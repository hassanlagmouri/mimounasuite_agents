import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  IconButton,
  Divider,
  useTheme,
} from '@mui/material';
import {
  Close as CloseIcon,
  CalendarToday as CalendarIcon,
  Add as AddIcon,
  Visibility as ViewIcon,
  Person as PersonIcon,
  CheckCircle as CheckIcon,
} from '@mui/icons-material';
import { useTutorial } from '../contexts/TutorialContext';

interface WelcomeModalProps {
  open: boolean;
  onClose: () => void;
}

const WelcomeModal: React.FC<WelcomeModalProps> = ({ open, onClose }) => {
  const { startTutorial } = useTutorial();
  const theme = useTheme();

  const handleStartTutorial = () => {
    onClose();
    startTutorial();
  };

  const features = [
    {
      icon: <CalendarIcon sx={{ fontSize: 32, color: 'primary.main' }} />,
      title: 'Gestion du calendrier',
      description: 'Visualisez et gérez vos réservations sur un calendrier interactif',
    },
    {
      icon: <AddIcon sx={{ fontSize: 32, color: 'secondary.main' }} />,
      title: 'Création de réservations',
      description: 'Créez facilement de nouvelles réservations en quelques clics',
    },
    {
      icon: <ViewIcon sx={{ fontSize: 32, color: 'success.main' }} />,
      title: 'Vues multiples',
      description: 'Basculez entre vue calendrier et vue tableau selon vos besoins',
    },
    {
      icon: <PersonIcon sx={{ fontSize: 32, color: 'warning.main' }} />,
      title: 'Gestion des clients',
      description: 'Suivez les informations de vos clients et leurs réservations',
    },
  ];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          boxShadow: '0 24px 48px rgba(0, 0, 0, 0.12)',
        },
      }}
    >
      <DialogTitle sx={{ pb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, color: 'primary.main', mb: 1 }}>
              Bienvenue dans Mimouna Reservations
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Votre plateforme de gestion de réservations est prête !
            </Typography>
          </Box>
          <IconButton 
            onClick={onClose} 
            size="small"
            sx={{ 
              color: 'text.secondary',
              '&:hover': { backgroundColor: 'action.hover' }
            }}
          >
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      
      <DialogContent sx={{ pt: 1 }}>
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {features.map((feature, index) => (
            <Grid item xs={12} sm={6} key={index}>
              <Card 
                elevation={0}
                sx={{ 
                  height: '100%',
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 2,
                  transition: 'all 0.2s ease-in-out',
                  '&:hover': {
                    borderColor: 'primary.main',
                    boxShadow: '0 4px 12px rgba(25, 118, 210, 0.1)',
                  },
                }}
              >
                <CardContent sx={{ p: 3, textAlign: 'center' }}>
                  <Box sx={{ mb: 2 }}>
                    {feature.icon}
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, fontSize: '1rem' }}>
                    {feature.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Box 
          sx={{ 
            backgroundColor: 'primary.50', 
            borderRadius: 2, 
            p: 3, 
            textAlign: 'center',
            border: '1px solid',
            borderColor: 'primary.200',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 1 }}>
            <CheckIcon sx={{ color: 'primary.main', mr: 1, fontSize: 20 }} />
            <Typography variant="h6" sx={{ fontWeight: 600, color: 'primary.main' }}>
              Prêt à commencer ?
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary">
            Suivez notre tutoriel interactif pour découvrir toutes les fonctionnalités en 2 minutes !
          </Typography>
        </Box>
      </DialogContent>

      <Divider />
      
      <DialogActions sx={{ p: 3, gap: 2 }}>
        <Button
          onClick={onClose}
          variant="outlined"
          sx={{ 
            borderRadius: 2, 
            textTransform: 'none', 
            fontWeight: 500,
            px: 3,
          }}
        >
          Explorer seul
        </Button>
        <Button
          onClick={handleStartTutorial}
          variant="contained"
          sx={{ 
            borderRadius: 2, 
            textTransform: 'none', 
            fontWeight: 500, 
            px: 4,
            boxShadow: 'none',
            '&:hover': {
              boxShadow: '0 4px 12px rgba(25, 118, 210, 0.3)',
            },
          }}
        >
          Démarrer le tutoriel
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default WelcomeModal;