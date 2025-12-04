export interface User {
  id: number;
  username: string;
  email: string;
  role: string;
  display_name?: string; // Add this optional property
}

export interface Reservation {
  id: string;
  start: string;
  end: string;
  reserved: boolean;
  title: string;
  agent_id: number | null;
  is_owned: boolean;
  order_id: string | null;
  client_name: string | null;
  total_price: number | null;
  client_email: string | null; // Changed from client_contact to client_email
  adults: number | null; // Changed from adult_number to adults
  children: number | null; // Keep children as is
  room_number: number | null;
  price_plan: string | null;
  notes: string | null;
  status?: string; // Add status property
  room_id?: number; // Add room_id property
  extra_services?: string; // Add extra_services property
  agent?: {
    id: number;
    display_name: string;
  };
  billing?: { // Add billing property
    full_name: string;
    email: string;
    phone?: string;
    address: string;
  };
  room_title?: string; // Add room_title property
}

export interface Room {
  id: number;
  title: string;
  description: string;
  price: number;
  capacity: number;
  amenities: string[];
  images: string[];
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface CreateReservationRequest {
  room_id: number;
  check_in: string;
  check_out: string;
  adults: number; // Changed from adult_number to adults
  children: number;
  client_name: string;
  client_email: string; // Changed from client_contact to client_email
  notes?: string;
}