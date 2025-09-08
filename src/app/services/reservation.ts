import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface IReservation {
  id: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  partySize: number;
  status: 'pending' | 'confirmed' | 'cancelled';
  specialRequests?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ReservationService {
  private apiUrl = '/api/reservations';

  constructor(private http: HttpClient) { }

  getAllReservations(): Observable<IReservation[]> {
    return this.http.get<IReservation[]>(this.apiUrl);
  }

  getReservationById(id: string): Observable<IReservation> {
    return this.http.get<IReservation>(`${this.apiUrl}/${id}`);
  }

  createReservation(reservation: Omit<IReservation, 'id'>): Observable<IReservation> {
    return this.http.post<IReservation>(this.apiUrl, reservation);
  }

  updateReservation(id: string, reservation: Partial<IReservation>): Observable<IReservation> {
    return this.http.patch<IReservation>(`${this.apiUrl}/${id}`, reservation);
  }

  cancelReservation(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getReservationsByDate(date: string): Observable<IReservation[]> {
    return this.http.get<IReservation[]>(`${this.apiUrl}/date/${date}`);
  }
}
