// src/pages/Dashboard.tsx
import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Container,
  Alert,
  CircularProgress,
  Fade,
  Slide,
  Chip,
  Paper,
  useTheme,
  Fab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Divider,
  IconButton,
} from '@mui/material';
import {
  CalendarToday as CalendarIcon,
  Hotel as HotelIcon,
  People as PeopleIcon,
  TrendingUp as TrendingUpIcon,
  Add as AddIcon,
  Close as CloseIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Info as InfoIcon,
  Person as PersonIcon,
  CreditCard as BillingIcon,  // Changed from Billing to CreditCard
} from '@mui/icons-material';
import { DateSelectArg, EventClickArg, DatesSetArg, ViewMountArg } from '@fullcalendar/core';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import CustomCalendar from '../components/CustomCalendar';
import DataTable from '../components/DataTable';
import ReservationForm from '../components/ReservationForm';
import { useAuth } from '../contexts/AuthContext';
import { getReservations, createReservation, deleteReservation } from '../services/api';
import { Reservation } from '../types';

interface DashboardProps {
  viewMode: 'calendar' | 'table';
  onViewModeChange: (mode: 'calendar' | 'table') => void;
  showReservationForm: boolean;
  onShowReservationForm: (show: boolean) => void;
}

const Dashboard: React.FC<DashboardProps> = ({
  viewMode,
  onViewModeChange,
  showReservationForm,
  onShowReservationForm,
}) => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'administrator';
  const theme = useTheme();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedDates, setSelectedDates] = useState<{ start: Date; end: Date } | null>(null);
  const [debugInfo, setDebugInfo] = useState<string>('Initializing...');
  const [currentDateRange, setCurrentDateRange] = useState<{ start: Date; end: Date } | null>(null);
  const [currentView, setCurrentView] = useState<string>('dayGridMonth');
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);
  const [loadingDelete, setLoadingDelete] = useState(false);

  // Load reservations based on visible date range
  const loadReservations = useCallback(async (startDate: Date, endDate: Date, viewType?: string) => {
    try {
      setLoading(true);
      setError('');
      
      const fromDate = startDate.toISOString().split('T')[0];
      const toDate = endDate.toISOString().split('T')[0];
      
      setDebugInfo(`Chargement des réservations du ${fromDate} au ${toDate} (${viewType || 'vue inconnue'})`);
      
      const data = await getReservations(fromDate, toDate);
      setReservations(data.reservations || []);
      // console.log(data.reservations);
      
      setDebugInfo(`Chargé ${data.reservations?.length || 0} réservations pour ${viewType || 'vue actuelle'}`);
    } catch (err: any) {
      setError(err.message || 'Échec du chargement des réservations');
      setDebugInfo(`Erreur: ${err.message}`);
      setReservations([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleDatesSet = useCallback((datesSetArg: DatesSetArg) => {
    const newDateRange = {
      start: datesSetArg.start,
      end: datesSetArg.end
    };
    
    // Only load reservations if the date range has actually changed
    if (!currentDateRange || 
        currentDateRange.start.getTime() !== newDateRange.start.getTime() || 
        currentDateRange.end.getTime() !== newDateRange.end.getTime() ||
        currentView !== datesSetArg.view.type) {
      
      setCurrentDateRange(newDateRange);
      setCurrentView(datesSetArg.view.type);
      loadReservations(datesSetArg.start, datesSetArg.end, datesSetArg.view.type);
    }
  }, [currentDateRange, currentView, loadReservations]);

  const handleViewMount = (viewMountArg: ViewMountArg) => {
    setCurrentView(viewMountArg.view.type);
  };

  const handleDateSelect = (selectInfo: DateSelectArg) => {
    setSelectedDates({
      start: selectInfo.start,
      end: selectInfo.end
    });
    onShowReservationForm(true);
  };

  const handleEventClick = (clickInfo: EventClickArg) => {
    // The event ID should match the reservation ID - compare as strings
    const reservation = reservations.find(r => r.id === clickInfo.event.id);

    // console.log(reservation);
    
    if (reservation) {
        if (isAdmin || reservation.is_owned) {
          setSelectedReservation(reservation);
          setShowDetails(true);
        }
    }
    
  };

  const handleReservationCreated = async (reservationData: any) => {
    try {
      await createReservation(reservationData);
      if (currentDateRange) {
        loadReservations(currentDateRange.start, currentDateRange.end, currentView);
      }
      onShowReservationForm(false);
      setSelectedDates(null);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDeleteReservation = async (id: string) => {
    try {
      setLoadingDelete(true);
      await deleteReservation(id);
      if (currentDateRange) {
        setShowDetails(false);
        loadReservations(currentDateRange.start, currentDateRange.end, currentView);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoadingDelete(false);
    }
  };

  const handleRefresh = () => {
    if (currentDateRange) {
      loadReservations(currentDateRange.start, currentDateRange.end, currentView);
    }
  };

  const formatEvents = () => {
    let formattedEvents: any[] = [];
    if (isAdmin) {
      formattedEvents = reservations.map(reservation => ({
        id: reservation.id,
        title: reservation.agent?.display_name ? reservation.agent.display_name + ' - ' + reservation.title : reservation.title,
        start: reservation.start,
        end: reservation.end,
        backgroundColor: theme.palette.primary.main,
        borderColor: theme.palette.primary.main,
        textColor: '#ffffff',
        is_owned: true
      }));
    } else {
      formattedEvents = reservations.map(reservation => ({
        id: reservation.id,
        title: reservation.is_owned ? reservation.title : 'Reserved',
        start: reservation.start,
        end: reservation.end,
        backgroundColor: reservation.is_owned ? theme.palette.primary.main : '#EF3C3B',
        borderColor: reservation.is_owned ? theme.palette.primary.main : '#EF3C3B',
        textColor: '#ffffff',
        is_owned: reservation.is_owned
      }));
    }
    return formattedEvents;
  };

  // Statistics
  const stats = {
    totalReservations: reservations.length,
    ownedReservations: reservations.filter(r => r.is_owned).length,
    otherReservations: reservations.filter(r => !r.is_owned).length,
  };

  if (!user) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Typography>Please log in to continue</Typography>
      </Box>
    );
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        {/* Welcome Section */}
        {/* <Fade in timeout={800}>
          <Box sx={{ mb: 4 }}>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
              Welcome back, {user?.display_name || user?.username}! 👋
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Manage your reservations and stay organized with our intuitive dashboard.
            </Typography>
          </Box>
        </Fade> */}

        {/* Error Alert */}
        {error && (
          <Fade in>
            <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
              {error}
            </Alert>
          </Fade>
        )}

        {/* Statistics Cards */}
        {/* <Slide direction="up" in timeout={1000}>
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={6} md={3}>
              <Card 
                elevation={2}
                sx={{ 
                  background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                  color: 'white',
                  position: 'relative',
                  overflow: 'hidden',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    transition: 'transform 0.3s ease-in-out',
                  }
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                      <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
                        {stats.totalReservations}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.9 }}>
                        Total des Réservations
                      </Typography>
                    </Box>
                    <CalendarIcon sx={{ fontSize: 48, opacity: 0.2 }} />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <Card 
                elevation={2}
                sx={{ 
                  background: `linear-gradient(135deg, ${theme.palette.secondary.main}, ${theme.palette.secondary.dark})`,
                  color: 'white',
                  position: 'relative',
                  overflow: 'hidden',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    transition: 'transform 0.3s ease-in-out',
                  }
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                      <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
                        {stats.ownedReservations}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.9 }}>
                        Vos Réservations
                      </Typography>
                    </Box>
                    <HotelIcon sx={{ fontSize: 48, opacity: 0.2 }} />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <Card 
                elevation={2}
                sx={{ 
                  background: `linear-gradient(135deg, ${theme.palette.accent.main}, ${theme.palette.accent.dark})`,
                  color: 'white',
                  position: 'relative',
                  overflow: 'hidden',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    transition: 'transform 0.3s ease-in-out',
                  }
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                      <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
                        {stats.otherReservations}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.9 }}>
                        Autres Réservations
                      </Typography>
                    </Box>
                    <PeopleIcon sx={{ fontSize: 48, opacity: 0.2 }} />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <Card 
                elevation={2}
                sx={{ 
                  background: `linear-gradient(135deg, ${theme.palette.primary.dark}, ${theme.palette.secondary.dark})`,
                  color: 'white',
                  position: 'relative',
                  overflow: 'hidden',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    transition: 'transform 0.3s ease-in-out',
                  }
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                      <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
                        {currentView}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.9 }}>
                        Vue Actuelle
                      </Typography>
                    </Box>
                    <TrendingUpIcon sx={{ fontSize: 48, opacity: 0.2 }} />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Slide> */}

        {/* Main Content */}
        <Grid container spacing={3}>
          {/* Calendar or DataTable */}
          <Grid item xs={12}>
            {viewMode === 'calendar' ? (
              <div className="tutorial-calendar">
                <CustomCalendar
                  onDateSelect={handleDateSelect}
                  onEventClick={handleEventClick}
                  onDatesSet={handleDatesSet}
                  onViewMount={handleViewMount}
                  events={formatEvents()}
                  loading={loading}
                />
              </div>
            ) : (
              <DataTable
                reservations={reservations}
                loading={loading}
                onDelete={handleDeleteReservation}
              />
            )}
          </Grid>
        </Grid>

        {/* Floating Action Button */}
        {/* <Fab
          color="primary"
          aria-label="add reservation"
          sx={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            zIndex: 1000,
          }}
          onClick={() => onShowReservationForm(true)}
        >
          <AddIcon />
        </Fab> */}

        {/* Reservation Form Modal */}
        <ReservationForm
          open={showReservationForm}
          onClose={() => {
            onShowReservationForm(false);
            setSelectedDates(null);
          }}
          onSave={handleReservationCreated}
          selectedStartDate={selectedDates?.start}
          selectedEndDate={selectedDates?.end}
        />

        {/* Reservation Details Dialog */}
        <Dialog 
          open={showDetails} 
          onClose={() => setShowDetails(false)} 
          maxWidth="md" 
          fullWidth
          TransitionComponent={Fade}
        >
          <DialogTitle sx={{ pb: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                {
                    selectedReservation && (
                        <>
                            <Typography variant="h5" sx={{ fontWeight: 600 }}>
                                {selectedReservation.title}
                            </Typography>
                            {
                                isAdmin ? (
                                    <Chip
                                        label={selectedReservation.agent?.display_name || ''}
                                        color={'primary'}
                                        size="small"
                                    />
                                ) : (
                                    <Chip
                                        label={selectedReservation.is_owned ? "Votre réservation" : 'Réservation d\'un autre agent'}
                                        color={selectedReservation.is_owned ? 'primary' : 'error'}
                                        size="small"
                                    />
                                
                            )}
                            <Chip 
                                label={(selectedReservation as any).status || 'Réservé'}
                                color={(selectedReservation as any).status === 'booked' ? 'success' : 'warning'}
                                size="small"
                                variant="outlined"
                            />
                        </>
                    )
                }
                  
                </Box>
              <IconButton onClick={() => setShowDetails(false)} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>
          <DialogContent>
            {selectedReservation && (
              <Box>
                
                <Divider sx={{ mb: 3 }} />
                
                {/* Booking Information */}
                <Card sx={{ mb: 3 }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CalendarIcon color="primary" />
                      Informations de Réservation
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Arrivée
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>
                          {new Date(selectedReservation.start).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Départ
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>
                          {new Date(selectedReservation.end).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Chambre
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>
                          {selectedReservation.title}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Prix Total
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500, color: theme.palette.primary.main, fontSize: '1.1rem' }}>
                          {selectedReservation.total_price} EUR
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Invités
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>
                          {selectedReservation.adults} adultes, {selectedReservation.children} enfants
                        </Typography>
                      </Grid>
                      {isAdmin && ( 
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            Agent
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 500 }}>
                            {selectedReservation.agent?.display_name || 'N/A'}
                          </Typography>
                        </Grid>
                      )}
                      {/* <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Rooms
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>
                          {selectedReservation.room_number}
                        </Typography>
                      </Grid> */}
                    </Grid>
                  </CardContent>
                </Card>

                {/* Client Information */}
                <Card sx={{ mb: 3 }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <PersonIcon color="primary" />
                      Informations du Client
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Nom
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>
                          {selectedReservation.client_name}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Email
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>
                          {selectedReservation.client_email}
                        </Typography>
                      </Grid>
                      {selectedReservation.notes && (
                        <Grid item xs={12}>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            Notes
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 500 }}>
                            {selectedReservation.notes}
                          </Typography>
                        </Grid>
                      )}
                    </Grid>
                  </CardContent>
                </Card>

                {/* Billing Information */}
                {(selectedReservation as any).billing && (
                  <Card sx={{ mb: 3 }}>
                    <CardContent>
                      <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <BillingIcon color="primary" />
                        Informations de Facturation
                      </Typography>
                      <Grid container spacing={2}>
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            Nom de Facturation
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 500 }}>
                            {(selectedReservation as any).billing.full_name}
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            Email de Facturation
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 500 }}>
                            {(selectedReservation as any).billing.email}
                          </Typography>
                        </Grid>
                        {(selectedReservation as any).billing.phone && (
                          <Grid item xs={6}>
                            <Typography variant="body2" color="text.secondary" gutterBottom>
                              Téléphone
                            </Typography>
                            <Typography variant="body1" sx={{ fontWeight: 500 }}>
                              {(selectedReservation as any).billing.phone}
                            </Typography>
                          </Grid>
                        )}
                        <Grid item xs={12}>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            Adresse
                          </Typography>
                          <Typography 
                            variant="body1" 
                            sx={{ 
                              fontWeight: 500,
                              whiteSpace: 'pre-line'
                            }}
                            dangerouslySetInnerHTML={{ 
                              __html: (selectedReservation as any).billing.address.replace(/<br\s*\/?>/gi, '\n')
                            }}
                          />
                        </Grid>
                      </Grid>
                    </CardContent>
                  </Card>
                )}

                {/* Additional Details */}
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <InfoIcon color="primary" />
                      Détails Supplémentaires
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          ID de Réservation
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500, fontFamily: 'monospace' }}>
                          #{selectedReservation.id}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          ID de Commande
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500, fontFamily: 'monospace' }}>
                          #{selectedReservation.order_id}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          ID de Chambre
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500, fontFamily: 'monospace' }}>
                          {(selectedReservation as any).room_id || 'N/A'}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          ID d'Agent
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500, fontFamily: 'monospace' }}>
                          {selectedReservation.agent_id || 'N/A'}
                        </Typography>
                      </Grid>
                      {(selectedReservation as any).extra_services && (
                        <Grid item xs={12}>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            Services Supplémentaires
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 500 }}>
                            {(selectedReservation as any).extra_services}
                          </Typography>
                        </Grid>
                      )}
                    </Grid>
                  </CardContent>
                </Card>
              </Box>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setShowDetails(false)} variant='contained'>
              Fermer
            </Button>
            {(selectedReservation?.is_owned || isAdmin) && (
              <Button 
                color="error"
                variant="outlined"
                disabled={loadingDelete}
                startIcon={loadingDelete ? <CircularProgress size={20} color="inherit" /> : <DeleteIcon />}
                onClick={() => {
                  if (window.confirm('Êtes-vous sûr de vouloir annuler cette réservation ?')) {
                    handleDeleteReservation(selectedReservation?.id || '');
                    // setShowDetails(false);
                  }
                }}
              >
                Annuler la Réservation
              </Button>
            )}
          </DialogActions>
        </Dialog>
      </Container>
    </LocalizationProvider>
  );
};

export default Dashboard;