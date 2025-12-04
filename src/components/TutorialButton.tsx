// src/components/TutorialButton.tsx
import React from 'react';
import { 
  IconButton, 
  Tooltip, 
  Chip,
  useTheme 
} from '@mui/material';
import { 
  Help as HelpIcon, 
  PlayArrow as PlayIcon 
} from '@mui/icons-material';
import { useTutorial } from '../contexts/TutorialContext';

const TutorialButton: React.FC = () => {
  const { startTutorial, hasCompletedTutorial } = useTutorial();
  const theme = useTheme();

  return (
    <Tooltip title={hasCompletedTutorial ? "Relancer le tutoriel" : "Démarrer le tutoriel"}>
      <Chip
        icon={hasCompletedTutorial ? <PlayIcon /> : <HelpIcon />}
        label={hasCompletedTutorial ? 'Tutoriel' : 'Aide'}
        onClick={startTutorial}
        variant="outlined"
        size="small"
        sx={{
          height: 32,
          borderRadius: 16,
          borderColor: theme.palette.primary.main,
          color: theme.palette.primary.main,
          backgroundColor: 'transparent',
          '&:hover': {
            backgroundColor: theme.palette.primary.light + '20',
            borderColor: theme.palette.primary.dark,
          },
          '& .MuiChip-icon': {
            fontSize: 18,
          },
          '& .MuiChip-label': {
            fontSize: 13,
            fontWeight: 500,
            px: 1,
          },
        }}
      />
    </Tooltip>
  );
};

export default TutorialButton;
