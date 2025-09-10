import { Injectable } from '@angular/core';
import { Apollo } from 'apollo-angular';
import { gql } from '@apollo/client/core';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { Reservation } from '../interfaces/reservation';

interface GetReservationsResponse {
  getAllReservations: Reservation[];
}

@Injectable({ providedIn: 'root' })
export class ReservationService {
  private GET_RESERVATIONS_QUERY = gql`
    query GetAllReservations {
      getAllReservations {
        id
        guestName
        contactInfo { email phone }
        arrivalTime
        tableSize
        status
        specialRequests
        createdAt
        updatedAt
      }
    }
  `;

  private CREATE_RESERVATION_MUTATION = gql`
    mutation CreateReservation($input: ReservationInput!) {
      createReservation(input: $input) {
        id
        guestName
        contactInfo { email phone }
        arrivalTime
        tableSize
        status
        specialRequests
        createdAt
        updatedAt
      }
    }
  `;

  private UPDATE_RESERVATION_MUTATION = gql`
    mutation UpdateReservation($id: ID!, $input: ReservationInput!) {
      updateReservation(id: $id, input: $input) {
        id
        guestName
        contactInfo { email phone }
        arrivalTime
        tableSize
        status
        specialRequests
        createdAt
        updatedAt
      }
    }
  `;

  constructor(private apollo: Apollo) { }

  getReservations(): Observable<Reservation[]> {
    return this.apollo.query<GetReservationsResponse>({
      query: this.GET_RESERVATIONS_QUERY
    }).pipe(
      map(result => result.data?.getAllReservations || []),
      catchError(err => {
        console.error('完整错误对象:', JSON.stringify(err, null, 2));
        console.error('GraphQL错误:', err.graphQLErrors);
        console.error('网络错误详情:', err.networkError);
        console.error('Error loading reservations:', err);
        return throwError(() => err);
      })
    );
  }

  addReservation(reservation: Omit<Reservation, 'id' | 'createdAt' | 'updatedAt'>): Observable<Reservation> {
    return this.apollo.mutate<{ createReservation: Reservation }>({
      mutation: this.CREATE_RESERVATION_MUTATION,
      variables: { input: reservation }
    }).pipe(
      map(result => result.data?.createReservation!)
    );
  }

  updateReservation(reservation: Reservation): Observable<Reservation> {
    return this.apollo.mutate<{ updateReservation: Reservation }>({
      mutation: this.UPDATE_RESERVATION_MUTATION,
      variables: { id: reservation.id, input: reservation }
    }).pipe(
      map(result => result.data?.updateReservation!)
    );
  }

  deleteReservation(id: string): Observable<Reservation> {
    return this.apollo.mutate<{ cancelReservation: Reservation }>({
      mutation: gql`
        mutation CancelReservation($id: ID!) {
          cancelReservation(id: $id) {
            id
            guestName
            contactInfo {
              email
              phone
            }
            arrivalTime
            tableSize
            status
            specialRequests
            createdAt
            updatedAt
          }
        }
      `,
      variables: { id }
    }).pipe(
      map(result => result.data?.cancelReservation!)
    );
  }
}