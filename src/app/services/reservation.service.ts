import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Reservation } from '../interfaces/reservation';

@Injectable({
  providedIn: 'root'
})
export class ReservationService {
  private readonly reservationsSubject = new BehaviorSubject<Reservation[]>([]);
  reservations$ = this.reservationsSubject.asObservable();
  private currentId = 1;

  constructor() {}

  getReservations(): Reservation[] {
    return this.reservationsSubject.value;
  }

  addReservation(reservation: Omit<Reservation, 'id'>): Reservation {
    const newReservation = { ...reservation, id: this.currentId.toString() };
    this.currentId++;
    const updatedReservations = [...this.reservationsSubject.value, newReservation];
    this.reservationsSubject.next(updatedReservations);
    return newReservation;
  }

  updateReservation(updatedReservation: Reservation): void {
    const reservations = this.reservationsSubject.value;
    const index = reservations.findIndex(r => r.id === updatedReservation.id);
    if (index !== -1) {
      reservations[index] = updatedReservation;
      this.reservationsSubject.next([...reservations]);
    }
  }

  deleteReservation(id: string): void {
    const updatedReservations = this.reservationsSubject.value.filter(r => r.id !== id);
    this.reservationsSubject.next(updatedReservations);
  }

  getReservationById(id: string): Reservation | undefined {
    return this.reservationsSubject.value.find(r => r.id === id);
  }
}