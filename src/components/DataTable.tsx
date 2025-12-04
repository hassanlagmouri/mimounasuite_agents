// src/components/DataTable.tsx
import React, { useState, useMemo } from 'react';
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TableSortLabel,
  IconButton,
  Chip,
  Box,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Card,
  CardContent,
  Grid,
  Divider,
} from '@mui/material';
import {
  Visibility as ViewIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  CalendarToday,
  Person,
  Hotel,
  AttachMoney,
  Email,
  Phone,
  LocationOn,
  Notes,
  Close,
  Info as InfoIcon,
  Person as PersonIcon,
  CreditCard as BillingIcon,
} from '@mui/icons-material';
import { Reservation } from '../types';
import { useAuth } from '../contexts/AuthContext';

interface DataTableProps {
  reservations: Reservation[];
  onEdit?: (reservation: Reservation) => void;
  onDelete?: (reservationId: string) => void;
  loading?: boolean;
}

const DataTable: React.FC<DataTableProps> = ({
  reservations,
  onEdit,
  onDelete,
  loading = false,
}) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [orderBy, setOrderBy] = useState<keyof Reservation>('start');
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const { user } = useAuth();
  const isAdmin = user?.role === 'administrator';
  // Filter reservations to only show owned ones
  const ownedReservations = useMemo(() => {
    if (!reservations) return [];
    if (isAdmin) {
      return reservations;
    } else {
      return reservations.filter(reservation => reservation.is_owned === true);
    }
  }, [reservations]);

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSort = (property: keyof Reservation) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const handleViewDetails = (reservation: Reservation) => {
    setSelectedReservation(reservation);
    setShowDetails(true);
  };

  const handleCloseDetails = () => {
    setShowDetails(false);
    setSelectedReservation(null);
  };

  const sortedReservations = useMemo(() => {
    if (!ownedReservations) return [];
    
    return [...ownedReservations].sort((a, b) => {
      const aValue = a[orderBy];
      const bValue = b[orderBy];
      
      if (aValue === null || aValue === undefined) return 1;
      if (bValue === null || bValue === undefined) return -1;
      
      if (order === 'asc') {
        return aValue < bValue ? -1 : 1;
      } else {
        return aValue > bValue ? -1 : 1;
      }
    });
  }, [ownedReservations, orderBy, order]);

  const paginatedReservations = useMemo(() => {
    const start = page * rowsPerPage;
    return sortedReservations.slice(start, start + rowsPerPage);
  }, [sortedReservations, page, rowsPerPage]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatPrice = (price: string | number | null) => {
    if (price === null) return 'N/A';
    return typeof price === 'string' ? price : `$${price.toFixed(2)}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'booked':
        return 'success';
      case 'pending':
        return 'warning';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  const columns = isAdmin ? [
    { id: 'id', label: 'ID', sortable: true },
    { id: 'title', label: 'Réservation', sortable: true },
    { id: 'start', label: 'Arrivée', sortable: true },
    { id: 'end', label: 'Départ', sortable: true },
    { id: 'agent', label: 'Agent', sortable: true },
    { id: 'client_name', label: 'Client', sortable: true },
    { id: 'total_price', label: 'Total', sortable: true },
    { id: 'status', label: 'Statut', sortable: true },
    { id: 'actions', label: 'Actions', sortable: false },
  ] : [
    { id: 'id', label: 'ID', sortable: true },
    { id: 'title', label: 'Réservation', sortable: true },
    { id: 'start', label: 'Arrivée', sortable: true },
    { id: 'end', label: 'Départ', sortable: true },
    { id: 'client_name', label: 'Client', sortable: true },
    { id: 'total_price', label: 'Total', sortable: true },
    { id: 'status', label: 'Statut', sortable: true },
    { id: 'actions', label: 'Actions', sortable: false },
  ];

  if (loading) {
    return (
      <Paper sx={{ p: 3, textAlign: 'center' }}>
        <Typography>Chargement des réservations...</Typography>
      </Paper>
    );
  }

  // Show message if no owned reservations
  if (ownedReservations.length === 0) {
    return (
      <Paper sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="h6" color="text.secondary" gutterBottom>
          Aucune Réservation
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Vous n'avez pas encore de réservations. Créez une nouvelle réservation pour commencer.
        </Typography>
      </Paper>
    );
  }

  return (
    <>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              {columns.map((column) => (
                <TableCell key={column.id}>
                  {column.sortable ? (
                    <TableSortLabel
                      active={orderBy === column.id}
                      direction={orderBy === column.id ? order : 'asc'}
                      onClick={() => handleSort(column.id as keyof Reservation)}
                    >
                      {column.label}
                    </TableSortLabel>
                  ) : (
                    column.label
                  )}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedReservations.map((reservation) => (
              <TableRow key={reservation.id} hover>
                <TableCell>{reservation.id}</TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CalendarToday fontSize="small" color="action" />
                    <Typography variant="body2" noWrap>
                      {reservation.title}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>{formatDate(reservation.start)}</TableCell>
                <TableCell>{formatDate(reservation.end)}</TableCell>
                {isAdmin && (
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Person fontSize="small" color="action" />
                      <Typography variant="body2" noWrap>
                        {reservation.agent?.display_name || 'N/A'}
                      </Typography>
                    </Box>
                  </TableCell>
                )}
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Person fontSize="small" color="action" />
                    <Typography variant="body2" noWrap>
                      {reservation.client_name || 'N/A'}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    
                    <Typography variant="body2">
                      {formatPrice(reservation.total_price)} EUR
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip
                    label={(reservation as any).status || 'réservé'}
                    color={getStatusColor((reservation as any).status || 'réservé') as any}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <IconButton
                      size="small"
                      onClick={() => handleViewDetails(reservation)}
                      title="Voir les détails"
                    >
                      <ViewIcon fontSize="small" />
                    </IconButton>
                    {onEdit && (
                      <IconButton
                        size="small"
                        onClick={() => onEdit(reservation)}
                        title="Modifier"
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    )}
                    {onDelete && (
                      <IconButton
                        size="small"
                        onClick={() => {
                          if (window.confirm('Êtes-vous sûr de vouloir annuler cette réservation ?')) {
                            onDelete(reservation.id);
                          }
                        }}
                        title="Supprimer"
                        color="error"
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    )}
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        rowsPerPageOptions={[5, 10, 25, 50]}
        component="div"
        count={ownedReservations.length} // Use ownedReservations.length instead of reservations.length
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        labelRowsPerPage="Lignes par page:"
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} sur ${count}`}
      />

      {/* Reservation Details Modal - Same as Dashboard */}
      <Dialog 
        open={showDetails} 
        onClose={handleCloseDetails}
        maxWidth="md" 
        fullWidth
        PaperProps={{
          sx: { minHeight: '70vh' }
        }}
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h5">
              Détails de la Réservation
            </Typography>
            <IconButton onClick={handleCloseDetails} size="small">
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>
        
        <DialogContent dividers>
          {selectedReservation && (
            <Box>
              {/* Booking Information */}
              <Card sx={{ mb: 3 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CalendarToday color="primary" />
                    Information de la Réservation
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Arrivée
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        {new Date(selectedReservation.start).toLocaleDateString('fr-FR', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Départ
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        {new Date(selectedReservation.end).toLocaleDateString('fr-FR', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Prix Total
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        {formatPrice(selectedReservation.total_price)} EUR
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
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Agent
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        {selectedReservation.agent?.display_name || 'N/A'}
                      </Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>

              {/* Client Information */}
              <Card sx={{ mb: 3 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <PersonIcon color="primary" />
                    Information du Client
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

              {/* Billing Information - Only show if billing data exists */}
              {(selectedReservation as any).billing && (
                <Card sx={{ mb: 3 }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <BillingIcon color="primary" />
                      Information de Facturation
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
          <Button onClick={handleCloseDetails} variant='contained'>
            Fermer
          </Button>
          {selectedReservation?.is_owned && onDelete && (
            <Button 
              color="error"
              variant="outlined"
              startIcon={<DeleteIcon />}
              onClick={() => {
                if (window.confirm('Êtes-vous sûr de vouloir annuler cette réservation?')) {
                  onDelete(selectedReservation.id);
                  handleCloseDetails();
                }
              }}
            >
              Annuler la Réservation
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </>
  );
};

export default DataTable;