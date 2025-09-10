export enum ReservationStatus {
  REQUESTED = 'requested',
  CONFIRMED = 'confirmed',
  PENDING = 'pending',
  CANCELLED = 'cancelled'
}

export interface Reservation {
  id: string;
  guestName: string;
  contactInfo: {
    email: string;
    phone: string;
  };
  arrivalTime: string;
  tableSize: number;
  status: ReservationStatus;
  specialRequests?: string;
  createdAt: string;
  updatedAt: string;
}