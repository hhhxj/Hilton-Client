import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReservationService, IReservation } from '../../services/reservation';

@Component({
  selector: 'app-reservation-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reservation-list.html',
  styleUrl: './reservation-list.css'
})
export default class ReservationListComponent implements OnInit {
  reservations: IReservation[] = [];
  loading = true;
  error: string | null = null;

  constructor(private reservationService: ReservationService) { }

  ngOnInit(): void {
    this.loadReservations();
  }

  loadReservations(): void {
    this.loading = true;
    this.reservationService.getAllReservations()
      .subscribe({
        next: (data) => {
          this.reservations = data;
          this.error = null;
        },
        error: (err) => {
          this.error = 'Failed to load reservations. Please try again later.';
          console.error('Error loading reservations:', err);
        },
        complete: () => {
          this.loading = false;
        }
      });
  }
}
