export enum ReservationStatus {
  REQUESTED = 'requested',
  CONFIRMED = 'confirmed',
  PENDING = 'pending',
  CANCELLED = 'cancelled'
}

export interface Reservation {
  id?: string;
  guestName: string;
  tableSize: number;
  arrivalTime: Date;
  contactInfo: {
    email: string;
    phone: string;
  };
  status: ReservationStatus;
  specialRequests?: string;
  createdAt?: Date;
  updatedAt?: Date;
}