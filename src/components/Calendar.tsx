import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Chip,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import { Delete, Info } from '@mui/icons-material';
import { getReservations, deleteReservation } from '../services/api';
import { Reservation } from '../types';

interface CalendarProps {
  onReservationCreated?: (reservation: any) => void;
  selectedStartDate?: Date;
  selectedEndDate?: Date;
}

const Calendar: React.FC<CalendarProps> = ({
  onReservationCreated,
  selectedStartDate,
  selectedEndDate
}) => {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    loadReservations();
  }, []);

  const loadReservations = async () => {
    try {
      setLoading(true);
      const data = await getReservations();
      setReservations(data.reservations || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this reservation?')) {
      try {
        await deleteReservation(id);
        await loadReservations();
      } catch (err: any) {
        setError(err.message);
      }
    }
  };

  const handleReservationClick = (reservation: Reservation) => {
    setSelectedReservation(reservation);
    setShowDetails(true);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={2}>
        {reservations.map((reservation) => (
          <Grid item xs={12} md={6} lg={4} key={reservation.id}>
            <Card 
              sx={{ 
                cursor: 'pointer',
                backgroundColor: reservation.is_owned ? '#e8f5e8' : '#fff3e0',
                border: reservation.is_owned ? '2px solid #4caf50' : '2px solid #ff9800'
              }}
              onClick={() => handleReservationClick(reservation)}
            >
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Typography variant="h6" component="div">
                    {reservation.title}
                  </Typography>
                  <Chip 
                    label={reservation.is_owned ? 'Owned' : 'Other'} 
                    color={reservation.is_owned ? 'success' : 'warning'}
                    size="small"
                  />
                </Box>
                
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  {reservation.start} - {reservation.end}
                </Typography>
                
                {reservation.client_name && (
                  <Typography variant="body2" gutterBottom>
                    Client: {reservation.client_name}
                  </Typography>
                )}
                
                {reservation.client_email && (
                  <Typography variant="body2" gutterBottom>
                    Email: {reservation.client_email}
                  </Typography>
                )}
                
                {reservation.adults && (
                  <Typography variant="body2" gutterBottom>
                    Guests: {reservation.adults} adults, {reservation.children || 0} children
                  </Typography>
                )}

                {reservation.is_owned && (
                  <Box mt={2}>
                    <Button
                      variant="outlined"
                      color="error"
                      size="small"
                      startIcon={<Delete />}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(reservation.id);
                      }}
                    >
                      Delete
                    </Button>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Reservation Details Dialog */}
      <Dialog open={showDetails} onClose={() => setShowDetails(false)} maxWidth="md" fullWidth>
        <DialogTitle>Reservation Details</DialogTitle>
        <DialogContent>
          {selectedReservation && (
            <Box>
              <Typography variant="h6" gutterBottom>
                {selectedReservation.title}
              </Typography>
              
              <Typography variant="body1" gutterBottom>
                <strong>Check-in:</strong> {selectedReservation.start}
              </Typography>
              
              <Typography variant="body1" gutterBottom>
                <strong>Check-out:</strong> {selectedReservation.end}
              </Typography>
              
              {selectedReservation.client_name && (
                <Typography variant="body1" gutterBottom>
                  <strong>Client:</strong> {selectedReservation.client_name}
                </Typography>
              )}
              
              {selectedReservation.client_email && (
                <Typography variant="body1" gutterBottom>
                  <strong>Email:</strong> {selectedReservation.client_email}
                </Typography>
              )}
              
              {selectedReservation.adults && (
                <Typography variant="body1" gutterBottom>
                  <strong>Adults:</strong> {selectedReservation.adults || 'N/A'}
                </Typography>
              )}
              
              {selectedReservation.children && (
                <Typography variant="body1" gutterBottom>
                  <strong>Children:</strong> {selectedReservation.children || 'N/A'}
                </Typography>
              )}
              
              {selectedReservation.room_number && (
                <Typography variant="body1" gutterBottom>
                  <strong>Rooms:</strong> {selectedReservation.room_number || 'N/A'}
                </Typography>
              )}
              
              {selectedReservation.notes && (
                <Typography variant="body1" gutterBottom>
                  <strong>Notes:</strong> {selectedReservation.notes}
                </Typography>
              )}
              
              <Typography variant="body1" gutterBottom>
                <strong>Status:</strong> {selectedReservation.is_owned ? 'Owned by you' : 'Owned by another agent'}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowDetails(false)}>Close</Button>
          {selectedReservation?.is_owned && (
            <Button 
              color="error" 
              onClick={() => {
                handleDelete(selectedReservation.id);
                setShowDetails(false);
              }}
            >
              Delete
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Calendar;