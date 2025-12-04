// Update the ReservationForm.tsx to be a modal component:

import React, { useState, useCallback, useEffect } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  TextField,
  Typography,
  Stepper,
  Step,
  StepLabel,
  Alert,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  CircularProgress, // Add this import
} from '@mui/material';
import {
  DatePicker,
  LocalizationProvider,
} from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import {
  CalendarToday,
  Person,
  ChildCare,
  Hotel,
  CreditCard,
  CheckCircle,
  Warning,
  Info,
  EventAvailable,
  EventBusy,
  Close,
} from '@mui/icons-material';
import { calculatePrice } from '../services/api';
import { format } from 'date-fns';

interface ReservationFormProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
  selectedStartDate?: Date;
  selectedEndDate?: Date;
}

interface FormData {
  check_in: Date | null;
  check_out: Date | null;
  adults: number;
  children: number;
  rooms: number;
  client_name: string;
  client_email: string;
  client_phone: string;
  notes: string;
  billing_first_name: string;
  billing_last_name: string;
  billing_email: string;
  billing_address: string;
  billing_city: string;
  billing_state: string;
  billing_postcode: string;
  billing_country: string;
  billing_phone: string;
}

interface PriceData {
  success: boolean;
  room_id: number;
  room_title: string;
  check_in: string;
  check_out: string;
  nights: number;
  adults: number;
  children: number;
  rooms: number;
  total_price: number;
  formatted_price: string;
  available: boolean;
  unavailable_dates?: string;
  available_dates?: string[];
  message?: string;
}

const ReservationForm: React.FC<ReservationFormProps> = ({
  open,
  onClose,
  onSave,
  selectedStartDate,
  selectedEndDate,
}) => {
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false); // Add this new state
  const [priceData, setPriceData] = useState<PriceData | null>(null);
  const [selectedRoom, setSelectedRoom] = useState({ id: 1972, title: 'Villa Mimouna' });

  const [formData, setFormData] = useState<FormData>({
    check_in: selectedStartDate || null,
    check_out: selectedEndDate || null,
    adults: 1,
    children: 0,
    rooms: 1,
    client_name: '',
    client_email: '',
    client_phone: '',
    notes: '',
    billing_first_name: '',
    billing_last_name: '',
    billing_email: '',
    billing_address: '',
    billing_city: '',
    billing_state: '',
    billing_postcode: '',
    billing_country: 'Morocco',
    billing_phone: '',
  });

  const [dateStrings, setDateStrings] = useState({
    check_in: selectedStartDate ? selectedStartDate.toISOString().split('T')[0] : '',
    check_out: selectedEndDate ? selectedEndDate.toISOString().split('T')[0] : '',
  });

  // Reset form when modal opens/closes
  useEffect(() => {
    if (open) {
      setFormData(prev => ({
        ...prev,
        check_in: selectedStartDate || null,
        check_out: selectedEndDate || null,
      }));
      
      // Use proper date formatting for dateStrings
      const formatDate = (date: Date | undefined) => {
        if (!date) return '';
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      };
      
      setDateStrings({
        check_in: formatDate(selectedStartDate),
        check_out: formatDate(selectedEndDate),
      });
      setActiveStep(0);
    } else {
      setPriceData(null);
    }
  }, [open, selectedStartDate, selectedEndDate]);

  // Calculate price when relevant data changes
  const calculateReservationPrice = useCallback(async () => {
    if (!dateStrings.check_in || !dateStrings.check_out || !selectedRoom) {
      setPriceData(null);
      return;
    }

    // console.log('Sending dates to API:', {
    //   check_in: dateStrings.check_in,
    //   check_out: dateStrings.check_out,
    //   formData_check_in: formData.check_in,
    //   formData_check_out: formData.check_out
    // });

    setLoading(true);
    try {
      const response = await calculatePrice(
        selectedRoom.id,
        dateStrings.check_in,
        dateStrings.check_out,
        formData.adults,
        formData.children,
        formData.rooms
      );
      setPriceData(response);
    } catch (error) {
      console.error('Error calculating price:', error);
      setPriceData(null);
    } finally {
      setLoading(false);
    }
  }, [dateStrings.check_in, dateStrings.check_out, formData.adults, formData.children, formData.rooms, selectedRoom]);

  // Trigger price calculation when relevant data changes
  useEffect(() => {
    if (open) {
      calculateReservationPrice();
    }
  }, [calculateReservationPrice, open]);

  // Alternative fix using date-fns:

  const handleDateChange = (field: 'check_in' | 'check_out') => (date: Date | null) => {
    setFormData(prev => ({ ...prev, [field]: date }));
    
    if (date) {
      // Use the same formatDate function
      const formatDate = (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      };
      
      const dateString = formatDate(date);
      
      // console.log('Date conversion:', {
      //   original: date,
      //   dateString: dateString
      // });
      
      setDateStrings(prev => ({ ...prev, [field]: dateString }));
      
      // If check_in is selected and check_out is not set, or if check_out is before check_in, reset check_out
      if (field === 'check_in') {
        if (!formData.check_out || date >= formData.check_out) {
          setFormData(prev => ({ ...prev, check_out: null }));
          setDateStrings(prev => ({ ...prev, check_out: '' }));
        }
      }
    } else {
      setDateStrings(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleInputChange = (field: keyof FormData) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [field]: event.target.value }));
  };

  const handleNumberChange = (field: keyof FormData) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [field]: parseInt(event.target.value) || 0 }));
  };

  const handleNext = () => {
    setActiveStep(prev => prev + 1);
  };

  const handleBack = () => {
    setActiveStep(prev => prev - 1);
  };

  const handleSave = async () => {
    if (!formData.check_in || !formData.check_out) {
      return;
    }

    setCreating(true); // Start loading

    try {
      const reservationData = {
        ...formData,
        check_in: dateStrings.check_in,
        check_out: dateStrings.check_out,
        room_id: selectedRoom.id,
        total_price: priceData?.total_price || 0,
      };

      await onSave(reservationData);
      
      // Reset form and close modal on success
      setActiveStep(0);
      setPriceData(null);
      onClose();
    } catch (error) {
      console.error('Error creating reservation:', error);
      // You might want to show an error message here
    } finally {
      setCreating(false); // Stop loading
    }
  };

  const handleClose = () => {
    setActiveStep(0);
    setPriceData(null);
    onClose();
  };

  const canProceedToNext = () => {
    switch (activeStep) {
      case 0: // Booking Details
        return formData.check_in && formData.check_out && priceData?.available;
      case 1: // Client Information
        return formData.client_name && formData.client_email;
      case 2: // Billing Information
        return formData.billing_first_name && formData.billing_last_name && 
               formData.billing_email && formData.billing_address && 
               formData.billing_city && formData.billing_country;
      case 3: // Review & Confirm - should always be true if we reached this step
        return true;
      default:
        return false;
    }
  };

  const getMinDate = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  };

  const getMinCheckoutDate = () => {
    if (!formData.check_in) {
      return getMinDate();
    }
    const nextDay = new Date(formData.check_in);
    nextDay.setDate(nextDay.getDate() + 1);
    return nextDay;
  };

  const renderPriceCard = () => {
    if (loading) {
      return (
        <Paper sx={{ p: 2, mb: 2, textAlign: 'center', mt: 2 }}>
          <Typography>Calcul du prix...</Typography>
        </Paper>
      );
    }

    if (!priceData) {
      return null;
    }

    return (
      <Paper sx={{ p: 2, mb: 2, mt: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          {priceData.available ? (
            <CheckCircle color="success" sx={{ mr: 1 }} />
          ) : (
            <Warning color="error" sx={{ mr: 1 }} />
          )}
          <Typography variant="h6">
            {priceData.available ? 'Disponible' : 'Non Disponible'}
          </Typography>
        </Box>
        
        <Typography variant="h4" color="primary" gutterBottom>
          {priceData.formatted_price}
        </Typography>
        
        <Typography variant="body2" color="text.secondary" gutterBottom>
          {priceData.nights} nuit{priceData.nights !== 1 ? 's' : ''}
        </Typography>
        
        {!priceData.available && priceData.unavailable_dates && (
          <Alert severity="error" sx={{ mt: 2 }}>
            <Typography variant="body2">
              <strong>Dates non disponibles:</strong> {priceData.unavailable_dates}
            </Typography>
            {priceData.available_dates && priceData.available_dates.length > 0 && (
              <Box sx={{ mt: 1 }}>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  <strong>Dates disponibles dans cette période:</strong>
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {priceData.available_dates.map((date, index) => (
                    <Chip
                      key={index}
                      label={new Date(date).toLocaleDateString()}
                      size="small"
                      color="success"
                      variant="outlined"
                    />
                  ))}
                </Box>
              </Box>
            )}
          </Alert>
        )}
      </Paper>
    );
  };

  const steps = [
    'Informations de Réservation',
    'Détails du Client',
    'Informations de Facturation',
    'Révision et Confirmation'
  ];

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Dialog 
        open={open} 
        onClose={handleClose}
        maxWidth="lg"
        fullWidth
        // PaperProps={{
        //   sx: { minHeight: '80vh' }
        // }}
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h5">
              Nouvelle Réservation
            </Typography>
            <IconButton onClick={handleClose} size="small">
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>
        
        <DialogContent dividers>
          <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {/* Step 0: Booking Details */}
          {activeStep === 0 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                Sélectionner les dates et les détails de la chambre
              </Typography>
              
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <DatePicker
                    label="Date d'arrivée"
                    value={formData.check_in}
                    onChange={handleDateChange('check_in')}
                    minDate={getMinDate()}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        required: true,
                        helperText: formData.check_in ? `Sélectionnée: ${formData.check_in.toLocaleDateString()}` : 'Sélectionnez votre date d\'arrivée'
                      }
                    }}
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <DatePicker
                    label="Date de départ"
                    value={formData.check_out}
                    onChange={handleDateChange('check_out')}
                    minDate={getMinCheckoutDate()}
                    disabled={!formData.check_in}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        required: true,
                        helperText: formData.check_out ? `Sélectionnée: ${formData.check_out.toLocaleDateString()}` : 'Sélectionnez votre date de départ'
                      }
                    }}
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Adultes"
                    type="number"
                    value={formData.adults}
                    onChange={handleNumberChange('adults')}
                    fullWidth
                    required
                    inputProps={{ min: 1, max: 10 }}
                    InputProps={{
                      startAdornment: <Person sx={{ mr: 1, color: 'text.secondary' }} />
                    }}
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Enfants"
                    type="number"
                    value={formData.children}
                    onChange={handleNumberChange('children')}
                    fullWidth
                    inputProps={{ min: 0, max: 10 }}
                    InputProps={{
                      startAdornment: <ChildCare sx={{ mr: 1, color: 'text.secondary' }} />
                    }}
                  />
                </Grid>
                
                {/* <Grid item xs={12} sm={4}>
                  <TextField
                    label="Chambres"
                    type="number"
                    value={formData.rooms}
                    onChange={handleNumberChange('rooms')}
                    fullWidth
                    required
                    inputProps={{ min: 1, max: 5 }}
                    InputProps={{
                      startAdornment: <Hotel sx={{ mr: 1, color: 'text.secondary' }} />
                    }}
                  />
                </Grid> */}
              </Grid>
              
              {renderPriceCard()}
            </Box>
          )}

          {/* Step 1: Client Information */}
          {activeStep === 1 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                Informations du Client
              </Typography>
              
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Nom"
                    value={formData.client_name}
                    onChange={handleInputChange('client_name')}
                    fullWidth
                    required
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Email"
                    type="email"
                    value={formData.client_email}
                    onChange={handleInputChange('client_email')}
                    fullWidth
                    required
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Téléphone"
                    value={formData.client_phone}
                    onChange={handleInputChange('client_phone')}
                    fullWidth
                  />
                </Grid>
                
                <Grid item xs={12}>
                  <TextField
                    label="Notes de réservation"
                    multiline
                    rows={3}
                    value={formData.notes}
                    onChange={handleInputChange('notes')}
                    fullWidth
                    placeholder="Notes spéciales ou demandes..." // Ajoutez cette ligne
                  />
                </Grid>
              </Grid>
            </Box>
          )}

          {/* Step 2: Billing Information */}
          {activeStep === 2 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                Informations de Facturation
              </Typography>
              
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Nom complet"
                    value={formData.billing_first_name}
                    onChange={handleInputChange('billing_first_name')}
                    fullWidth
                    required
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Nom de famille"
                    value={formData.billing_last_name}
                    onChange={handleInputChange('billing_last_name')}
                    fullWidth
                    required
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Email de facturation"
                    type="email"
                    value={formData.billing_email}
                    onChange={handleInputChange('billing_email')}
                    fullWidth
                    required
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Téléphone"
                    value={formData.billing_phone}
                    onChange={handleInputChange('billing_phone')}
                    fullWidth
                  />
                </Grid>
                
                <Grid item xs={12}>
                  <TextField
                    label="Adresse"
                    value={formData.billing_address}
                    onChange={handleInputChange('billing_address')}
                    fullWidth
                    required
                    placeholder="Adresse complète..."
                  />
                </Grid>
                
                <Grid item xs={12} sm={4}>
                  <TextField
                    label="Ville"
                    value={formData.billing_city}
                    onChange={handleInputChange('billing_city')}
                    fullWidth
                    required
                  />
                </Grid>
                
                <Grid item xs={12} sm={4}>
                  <TextField
                    label="Code postal"
                    value={formData.billing_postcode}
                    onChange={handleInputChange('billing_postcode')}
                    fullWidth
                  />
                </Grid>
                
                <Grid item xs={12} sm={4}>
                  <TextField
                    label="Pays"
                    value={formData.billing_country}
                    onChange={(e) => setFormData(prev => ({ ...prev, billing_country: e.target.value }))}
                    fullWidth
                    required
                  />
                </Grid>
              </Grid>
            </Box>
          )}

          {/* Step 3: Review & Confirm */}
          {activeStep === 3 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                Révision de votre Réservation
              </Typography>
              
              <Paper sx={{ p: 2, mb: 3 }}>
                <Typography variant="subtitle1" gutterBottom>
                  <strong>Détails de la Réservation</strong>
                </Typography>
                <List dense>
                  <ListItem>
                    <ListItemIcon><CalendarToday /></ListItemIcon>
                    <ListItemText 
                      primary="Arrivée" 
                      secondary={formData.check_in?.toLocaleDateString()} 
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon><CalendarToday /></ListItemIcon>
                    <ListItemText 
                      primary="Départ" 
                      secondary={formData.check_out?.toLocaleDateString()} 
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon><Person /></ListItemIcon>
                    <ListItemText 
                      primary="Invités" 
                      secondary={`${formData.adults} adult${formData.adults !== 1 ? 's' : ''}${formData.children > 0 ? `, ${formData.children} child${formData.children !== 1 ? 'ren' : ''}` : ''}`} 
                    />
                  </ListItem>
                  {/* <ListItem>
                    <ListItemIcon><Hotel /></ListItemIcon>
                    <ListItemText 
                      primary="Chambres" 
                      secondary={`${formData.rooms} room${formData.rooms !== 1 ? 's' : ''}`} 
                    />
                  </ListItem> */}
                </List>
              </Paper>

              <Paper sx={{ p: 2, mb: 3 }}>
                <Typography variant="subtitle1" gutterBottom>
                  <strong>Informations du Client</strong>
                </Typography>
                <List dense>
                  <ListItem>
                    <ListItemText primary="Nom" secondary={formData.client_name} />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="Email" secondary={formData.client_email} /> // Ajoutez cette ligne
                  </ListItem>
                  {formData.client_phone && (
                    <ListItem>
                      <ListItemText primary="Téléphone" secondary={formData.client_phone} />
                    </ListItem>
                  )}
                  {formData.notes && (
                    <ListItem>
                      <ListItemText primary="Notes" secondary={formData.notes} />
                    </ListItem>
                  )}
                </List>
              </Paper>

              <Paper sx={{ p: 2, mb: 3 }}>
                <Typography variant="subtitle1" gutterBottom>
                  <strong>Informations de Facturation</strong>
                </Typography>
                <List dense>
                  <ListItem>
                    <ListItemText 
                      primary="Nom" 
                      secondary={`${formData.billing_first_name} ${formData.billing_last_name}`} 
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="Email" secondary={formData.billing_email} /> // Ajoutez cette ligne
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="Adresse" secondary={formData.billing_address} />
                  </ListItem>
                  <ListItem>
                    <ListItemText 
                      primary="Lieu" 
                      secondary={`${formData.billing_city}${formData.billing_state ? `, ${formData.billing_state}` : ''} ${formData.billing_postcode} ${formData.billing_country}`} 
                    />
                  </ListItem>
                </List>
              </Paper>

              {priceData && (
                <Paper sx={{ p: 2, mb: 3, bgcolor: 'primary.50' }}>
                  <Typography variant="subtitle1" gutterBottom>
                    <strong>Récapitulatif des Prix</strong>
                  </Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="h6">
                      {priceData.nights} nuit{priceData.nights !== 1 ? 's' : ''}
                    </Typography>
                    <Typography variant="h5" color="primary">
                      {priceData.formatted_price}
                    </Typography>
                  </Box>
                </Paper>
              )}
            </Box>
          )}
        </DialogContent>
        
        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={handleClose}
            variant="outlined"
            disabled={creating}
          >
            Annuler
          </Button>
          
          {activeStep > 0 && (
            <Button
              onClick={handleBack}
              variant="outlined"
              disabled={creating}
            >
              Précédent
            </Button>
          )}
          
          {activeStep < steps.length - 1 ? (
            <Button
              onClick={handleNext}
              variant="contained"
              disabled={!canProceedToNext()}
            >
              Suivant
            </Button>
          ) : (
            <Button
              onClick={handleSave}
              variant="contained"
              disabled={!canProceedToNext() || creating}
              startIcon={creating ? <CircularProgress size={20} /> : <CheckCircle />}
            >
              {creating ? 'Création de la Réservation...' : 'Créer la Réservation'}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </LocalizationProvider>
  );
};

export default ReservationForm;