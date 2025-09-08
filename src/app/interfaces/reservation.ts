export interface Reservation {
  id: string;
  name: string;
  date: string;
  time: string;
  guests: number;
  contact: string;
  status: 'confirmed' | 'pending' | 'cancelled';
}