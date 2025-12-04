// src/components/Header.tsx
import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Avatar,
  Menu,
  MenuItem,
  IconButton,
  Badge,
  useTheme,
  Switch,
  FormControlLabel,
  Divider,
  Tooltip,
  Fade,
} from '@mui/material';
import {
  Logout as LogoutIcon,
  AccountCircle as AccountIcon,
  Notifications as NotificationsIcon,
  Add as AddIcon,
  Refresh as RefreshIcon,
  CalendarToday as CalendarIcon,
  TableChart as TableIcon,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import TutorialButton from './TutorialButton';

interface HeaderProps {
  viewMode: 'calendar' | 'table';
  onViewModeChange: (mode: 'calendar' | 'table') => void;
  onCreateReservation: () => void;
  onRefresh: () => void;
}

const Header: React.FC<HeaderProps> = ({
  viewMode,
  onViewModeChange,
  onCreateReservation,
  onRefresh,
}) => {
  const { user, logout } = useAuth();
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const navigate = useNavigate();

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleProfileClick = () => {
    navigate('/profile');
    handleClose();
  };

  const handleLogout = () => {
    logout();
    // The AuthContext will clear the user state, which will trigger the redirect
    // No need to manually navigate here as the ProtectedRoute will handle it
  };

  return (
    <AppBar 
      position="sticky" 
      elevation={1}
      sx={{
        backgroundColor: 'background.paper',
        color: 'text.primary',
        borderBottom: `1px solid ${theme.palette.divider}`,
      }}
    >
      <Toolbar sx={{ minHeight: 64 }}>
        {/* Logo */}
        <Box 
          className="tutorial-logo"
          sx={{ display: 'flex', alignItems: 'center', mr: 4, cursor: 'pointer' }} 
          onClick={() => navigate('/dashboard')}
        >
          <img src="/logosuite.png" alt="Mimouna Suite" width={160} />
        </Box>

        {/* Spacer */}
        <Box sx={{ flexGrow: 1 }} />

        {/* View Mode Switch */}
        <Box className="tutorial-view-switch" sx={{ display: 'flex', alignItems: 'center', mr: 3 }}>
          <Tooltip title="Vue Calendrier">
            <IconButton
              onClick={() => onViewModeChange('calendar')}
              color={viewMode === 'calendar' ? 'primary' : 'default'}
              sx={{ mr: 1 }}
            >
              <CalendarIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Vue Tableau">
            <IconButton
              onClick={() => onViewModeChange('table')}
              color={viewMode === 'table' ? 'primary' : 'default'}
              sx={{ ml: 1 }}
            >
              <TableIcon />
            </IconButton>
          </Tooltip>
        </Box>

        {/* Quick Actions */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mr: 2 }}>
          <TutorialButton />
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={onCreateReservation}
            size="medium"
            className="tutorial-create-reservation"
            sx={{ 
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 500,
              px: 3,
              py: 1,
            }}
          >
            Nouvelle Réservation
          </Button>
        </Box>

        <Divider orientation="vertical" flexItem sx={{ mr: 2 }} />

        {/* User Menu */}
        <Box className="tutorial-user-menu" sx={{ display: 'flex', alignItems: 'center' }}>
          <Typography
            variant="body2"
            sx={{ 
              mr: 2, 
              color: 'text.secondary',
              display: { xs: 'none', sm: 'block' }
            }}
          >
            Bienvenue, {user?.display_name || user?.username} !
          </Typography>
          <Tooltip title="Paramètres du compte">
            <IconButton
              size="large"
              aria-label="account of current user"
              aria-controls="menu-appbar"
              aria-haspopup="true"
              onClick={handleMenu}
              color="inherit"
            >
              <Avatar
                sx={{
                  bgcolor: 'primary.main',
                  width: 36,
                  height: 36,
                }}
              >
                {(user?.display_name || user?.username || 'U').charAt(0).toUpperCase()}
              </Avatar>
            </IconButton>
          </Tooltip>
          <Menu
            id="menu-appbar"
            anchorEl={anchorEl}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'right',
            }}
            keepMounted
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            open={Boolean(anchorEl)}
            onClose={handleClose}
            TransitionComponent={Fade}
            PaperProps={{
              sx: {
                mt: 1,
                minWidth: 200,
                borderRadius: 2,
                boxShadow: 3,
                '& .MuiMenuItem-root': {
                  px: 2,
                  py: 1.5,
                },
              },
            }}
          >
            <MenuItem onClick={handleProfileClick}>
              <AccountIcon sx={{ mr: 2 }} />
              Profil
            </MenuItem>
            <Divider />
            <MenuItem onClick={handleLogout}>
              <LogoutIcon sx={{ mr: 2 }} />
              Déconnexion
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Header;
