import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, shareReplay } from 'rxjs';
import { catchError, tap, map } from 'rxjs/operators';
import { Reservation } from '../interfaces/reservation';
import { HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ReservationService {
  private apiUrl = '/api/reservations';
  reservations$: Observable<Reservation[]>;

  constructor(private http: HttpClient) {
    this.reservations$ = this.http.get<Reservation[]>(this.apiUrl).pipe(
      map((reservations: Reservation[]) => reservations.map((res: Reservation) => ({
        ...res,
        contactInfo: res.contactInfo || { email: '', phone: '' }
      }))),
      shareReplay(1),
      catchError(this.handleError)
    );
  }

  getReservations(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(this.apiUrl).pipe(
      map((reservations: Reservation[]) => reservations.map((res: Reservation) => ({
        ...res,
        contactInfo: res.contactInfo || { email: '', phone: '' }
      })))
    );
  }

  addReservation(reservation: Omit<Reservation, 'id'>): Observable<Reservation> {
    console.log('[RESERVATION SERVICE] Starting reservation submission');
    console.log('[RESERVATION SERVICE] API URL:', this.apiUrl);
    const httpHeaders = new HttpHeaders({
      'Content-Type': 'application/json'
    });
    console.log('[RESERVATION SERVICE] Headers:', httpHeaders);
    console.log('[RESERVATION SERVICE] Payload:', JSON.stringify(reservation, null, 2));
    return this.http.post<Reservation>(this.apiUrl, reservation, { headers: httpHeaders }).pipe(
      tap({
        next: (response) => {
          console.log('[RESERVATION SERVICE] Success response:', JSON.stringify(response, null, 2));
          // Check for valid reservation response
          if (!response.id) {
            throw new Error(`Backend returned unexpected response format: ${JSON.stringify(response, null, 2)}`);
          }
        },
        error: (err) => {
          console.log('[RESERVATION SERVICE] HTTP Error occurred');
          console.log('[RESERVATION SERVICE] Status:', err.status);
          console.log('[RESERVATION SERVICE] Status Text:', err.statusText);
          console.log('[RESERVATION SERVICE] Error Body:', JSON.stringify(err.error, null, 2));
          console.log('[RESERVATION SERVICE] Complete Error:', JSON.stringify(err, null, 2));
        },
        complete: () => console.log('[RESERVATION SERVICE] Request completed')
      }),
      catchError((error: HttpErrorResponse) => {
        // console.error('Error adding reservation:', error);
        // console.error('Complete error response:', JSON.stringify(error, null, 2));
        return this.handleError(error);
      })
    );
  }

  updateReservation(updatedReservation: Reservation): Observable<Reservation> {
    return this.http.put<Reservation>(`${this.apiUrl}/${updatedReservation.id}`, updatedReservation).pipe(
      catchError(this.handleError)
    );
  }

  deleteReservation(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  getReservationById(id: string): Observable<Reservation> {
    return this.http.get<Reservation>(`${this.apiUrl}/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An unknown error occurred';
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Error: ${error.error.message}`;
    } else {
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
    }
    return throwError(() => new Error(errorMessage));
  }
}